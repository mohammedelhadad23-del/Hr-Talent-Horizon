/* طبقة السحابة: Firebase Auth + Firestore (مزامنة لحظية) + الصلاحيات */
import {initializeApp,deleteApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,createUserWithEmailAndPassword} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,getDoc,getDocs,setDoc,updateDoc,writeBatch,onSnapshot,query,where,serverTimestamp,Timestamp,deleteDoc,getDocFromServer,getDocsFromServer,getCountFromServer,runTransaction} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const KEYS=['emp','rec','att','lv','perf','trn','leg','ben','jobs','dept','shifts','pols','ins','dec','apay'];
const SKEYS=['chair','cfg','dshift','pdef','rest','welcome','pyi','offerTpl','lvpol','ast','ann','hol','decLH'];
const MODS=[['dash','لوحة التحكم'],['emp','شؤون العاملين'],['rec','التوظيف'],['att','الحضور والانصراف'],['payroll','المرتبات'],['lv','الإجازات'],['perf','تقييم الأداء'],['trn','التدريب'],['dept','الهيكل التنظيمي'],['ben','التأمينات والمزايا'],['leg','الشؤون القانونية']];
const MODOF={dash:'dash',emp:'emp',efile:'emp',empadd:'emp',docs:'emp',edit:'emp',exit:'emp',xdocs:'emp',rec:'rec',att:'att',payroll:'payroll',pol:'payroll',lv:'lv',perf:'perf',trn:'trn',dept:'dept',ben:'ben',leg:'leg',rep:'emp',ast:'emp',ann:'emp',hol:'lv',memo:'leg',tpl:'payroll'};
const ROLEN={admin:'مدير النظام',recruiter:'موظف توظيف',payroll:'موظف مرتبات',attendance:'موظف حضور وإجازات',personnel:'موظف شؤون عاملين',hr:'موارد بشرية (كل الأقسام)',accountant:'محاسب',manager:'مدير مباشر',viewer:'مشاهدة فقط',custom:'مخصص',employee:'موظف (تسجيل حضور ذاتي فقط)'};
const all=v=>Object.fromEntries(MODS.map(m=>[m[0],v]));
const PRE={hr:all('full'),viewer:all('view'),
 accountant:{...all('view'),payroll:'full',ben:'edit'},
 manager:{...all('none'),dash:'view',emp:'view',att:'view',lv:'view',perf:'edit',trn:'view',dept:'view'},
 recruiter:{...all('none'),rec:'full'},
 payroll:{...all('none'),payroll:'full'},
 attendance:{...all('none'),att:'full',lv:'full'},
 personnel:{...all('none'),emp:'full',ben:'full',leg:'edit'}};
const COLMOD={emp:'emp',rec:'rec',jobs:'rec',att:'att',shifts:'att',lv:'lv',perf:'perf',trn:'trn',dept:'dept',leg:'leg',ben:'ben',ins:'ben',pols:'payroll',dec:'leg',apay:'payroll'};
// موديول كل مفتاح إعدادات ممكن يشيل ملف مرفق (لازم يطابق modOfSet في قواعد Firestore)
const MODOF_SET={decLH:'leg',offerTpl:'rec'};
// وضع الرجوع: القرارات جوه الإعدادات (زي 2.11.5) بدل مجموعة hr_dec
const DECLEG=()=>{try{const D=APPX().D();return !!(D&&D.cfg&&D.cfg.decLegacy)}catch(e){return false}};
const modName=m=>(MODS.find(x=>x[0]===m)||[0,m])[1];
const CH=700000;

const payLvl=()=>((ME&&ME.perms&&ME.perms.payroll)||'none');
const canEditPay=()=>!!ME&&(ME.role==='admin'||ME.ed===true||payLvl()==='edit'||payLvl()==='full');
const canDelPay=()=>!!ME&&(ME.role==='admin'||payLvl()==='full');
let app,auth,db,ME=null,SNAP={},USERS=[],unsubs=[],ready=false,seeding=false,inflight=0,timer=null,pushing=false,again=false,sec=null,rt=null,rdErr='',rdTimer=null;
const APPX=()=>window.APP;
const byO=(a,b)=>(a._o??1e9)-(b._o??1e9)||String(a.id).localeCompare(String(b.id));
const cj=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
const level=m=>ME&&ME.role==='admin'?'full':((ME&&ME.perms&&ME.perms[m])||'none');
const defShifts=()=>[{id:'s1',name:'صباحي',start:'08:00',end:'17:00',grace:10,brk:60},{id:'s2',name:'مسائي',start:'16:00',end:'00:00',grace:10,brk:0},{id:'s3',name:'ليلي',start:'00:00',end:'08:00',grace:10,brk:0}];
const defPol=()=>({id:'p1',name:'اللائحة الأساسية',div:30,otx:1.5,otBasis:'الأساسي',absx:1,udDeduct:true,udx:1,insPct:11,insMin:2700,insMax:16700,taxOn:true,exempt:20000,brk:[[40000,0],[55000,.1],[70000,.15],[200000,.2],[400000,.225],[1200000,.25],[1e12,.275]],freeMin:0,lateX:1,penCap:0,round:0});
function emptyD(){const D={};KEYS.forEach(k=>D[k]=[]);D.dshift={};D.cfg={lateDed:true};D.pdef='';D.chair={title:'رئيس مجلس الإدارة',name:''};D.pyi={};return D}
function ensureDefaults(D){KEYS.forEach(k=>{if(!Array.isArray(D[k]))D[k]=[]});if(!D.shifts.length)D.shifts=defShifts();if(!D.pols.length){D.pols=[defPol()];D.pdef='p1'}if(!D.pdef)D.pdef=D.pols[0].id;D.dshift=D.dshift||{};D.cfg=D.cfg||{lateDed:true};D.chair=D.chair||{title:'رئيس مجلس الإدارة',name:''};D.pyi=D.pyi||{};return D}
function localD(){let D=null;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}return ensureDefaults(D||emptyD())}

if(window.FB_ON)boot();

/* ---------- بدء التشغيل والدخول ---------- */
function boot(){
 injectCss();
 try{app=initializeApp(FIREBASE_CONFIG);auth=getAuth(app);db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}
 catch(e){ov('<div class="lg"><h2>خطأ في إعدادات Firebase</h2><p class="lm">راجع ملف firebase-config.js</p></div>');return}
 onAuthStateChanged(auth,u=>{if(!u){teardown();ME=null;window.ME=null;setMeState('noauth');showLogin()}else onUser(u)});
 addEventListener('online',setStatus);addEventListener('offline',setStatus);
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();window._ip=e;if(ME&&ready)nav()});
}
function injectCss(){const s=document.createElement('style');s.textContent=`
#fbov{position:fixed;inset:0;background:var(--bg);z-index:99;display:none;align-items:center;justify-content:center;padding:16px}
.lg{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:26px;width:min(420px,100%);box-shadow:0 8px 30px #0002}
.lg h2{margin:0 0 16px;text-align:center}.lg form{display:flex;flex-direction:column;gap:12px;align-items:stretch}.lg input,.lg select{max-width:none;width:100%}
.lm{color:var(--mut);font-size:13px;min-height:18px}.lg a{color:var(--acc);font-size:13px}
#fbtoast{position:fixed;bottom:16px;inset-inline-start:16px;background:var(--acc);color:#fff;padding:10px 16px;border-radius:10px;z-index:60;cursor:pointer;display:none;box-shadow:0 4px 16px #0004}
body.ro #main input[type=file],body.ro #main label.btn{display:none!important}
body.nodel #main [onclick^="del("],body.nodel #main [onclick*="Del("],body.nodel #main [onclick*="delete "],body.nodel #main [onclick*="D.jobs=D.jobs.filter"],body.nodel #main [onclick*="orgReset"]{display:none!important}
.nx{margin-top:16px;padding:10px;border-top:1px solid #ffffff22;font-size:12px;color:#c9d6e6;line-height:1.8}
.pg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
@media(max-width:760px){.nx{display:flex;gap:10px;align-items:center;margin:0;padding:0 8px;border:0;white-space:nowrap}}`;document.head.appendChild(s)}
function ov(h){let o=document.getElementById('fbov');if(!o){o=document.createElement('div');o.id='fbov';document.body.appendChild(o)}o.innerHTML=h;o.style.display='flex'}
const hideOv=()=>{const o=document.getElementById('fbov');if(o)o.style.display='none'};
const authErr=e=>({'auth/invalid-credential':'البريد أو كلمة المرور غير صحيحة','auth/wrong-password':'كلمة المرور غير صحيحة','auth/user-not-found':'الحساب غير موجود','auth/invalid-email':'البريد غير صالح','auth/too-many-requests':'محاولات كتير، حاول بعد شوية','auth/network-request-failed':'مفيش اتصال بالإنترنت','auth/email-already-in-use':'البريد مستخدم من قبل','auth/weak-password':'كلمة المرور ضعيفة (٦ حروف على الأقل)'}[e&&e.code]||('خطأ: '+(e&&e.message||e)));
function showLogin(msg){ov(`<div class="lg"><h2>HR Talent Horizon</h2><form id="lf"><label>البريد الإلكتروني<input id="le" type="email" autocomplete="username" required></label><label>كلمة المرور<input id="lp" type="password" autocomplete="current-password" required></label><button class="btn">تسجيل الدخول</button></form><p class="lm" id="lmsg">${msg||''}</p><a href="#" id="lfg">نسيت كلمة المرور؟</a></div>`);
 $('#lf').onsubmit=async e=>{e.preventDefault();$('#lmsg').textContent='جارٍ الدخول...';try{await signInWithEmailAndPassword(auth,$('#le').value.trim(),$('#lp').value)}catch(er){$('#lmsg').textContent=authErr(er)}};
 $('#lfg').onclick=async e=>{e.preventDefault();const m=$('#le').value.trim();if(!m){$('#lmsg').textContent='اكتب بريدك أولاً';return}try{await sendPasswordResetEmail(auth,m);$('#lmsg').textContent='تم إرسال رابط تغيير كلمة المرور على بريدك'}catch(er){$('#lmsg').textContent=authErr(er)}}}
function showBlocked(msg){ov(`<div class="lg"><h2>تنبيه</h2><p>${esc(msg)}</p><button class="btn" id="lo">تسجيل الخروج</button></div>`);$('#lo').onclick=()=>signOut(auth)}
function showBootstrap(u){ov(`<div class="lg"><h2>إعداد النظام لأول مرة</h2><p class="lm">أنت أول مستخدم، فهتتحول لـ <b>مدير النظام</b> وتقدر تضيف باقي الحسابات.</p><form id="bf"><label>اسمك<input id="bn" required></label><label><input type="radio" name="bm" value="empty" checked style="width:auto"> ابدأ بقاعدة بيانات فاضية</label><label><input type="radio" name="bm" value="local" style="width:auto"> ارفع البيانات الموجودة على هذا الجهاز للسحابة</label><button class="btn">تأكيد</button></form><p class="lm" id="bmsg"></p></div>`);
 $('#bf').onsubmit=async e=>{e.preventDefault();$('#bmsg').textContent='جارٍ الإعداد...';try{const b=writeBatch(db);b.set(doc(db,'users',u.uid),{email:u.email,name:$('#bn').value.trim(),role:'admin',active:true,rd:true,ed:true,perms:{},created:serverTimestamp()});b.set(doc(db,'meta','init'),{by:u.uid,at:serverTimestamp()});await b.commit();window._seed=document.querySelector('input[name=bm]:checked').value;onUser(u)}catch(er){$('#bmsg').textContent='فشل الإعداد: '+(er.message||er)}}}
async function onUser(u){ov('<div class="lg"><p style="text-align:center">جارٍ التحميل...</p></div>');setMeState('loading');
 const slow=setTimeout(()=>{if(window.ME_STATE&&window.ME_STATE.status==='loading')setMeState('slow')},8000);
 try{const ps=await getDoc(doc(db,'users',u.uid));
  if(!ps.exists()){setMeState('missing');const mi=await getDoc(doc(db,'meta','init'));if(!mi.exists()){showBootstrap(u);return}showBlocked('حسابك لسه ما اتفعّلش. كلّم مدير النظام.');return}
  const p=ps.data();if(p.active===false){setMeState('inactive');showBlocked('تم إيقاف حسابك. كلّم مدير النظام.');return}
  ME={uid:u.uid,email:u.email,...p};window.ME=ME;try{window.dispatchEvent(new Event('me-ready'))}catch(e){}if(p.role==='employee'){teardown();setMeState('ready');showSelf();return}startSync();setMeState('ready')}
 catch(e){setMeState((e&&e.code)==='permission-denied'?'denied':'error',(e&&(e.code||e.message))||'read-failed');showBlocked('تعذر الاتصال بقاعدة البيانات: '+(e.message||e))}
 finally{clearTimeout(slow)}}
window.fbLogout=()=>signOut(auth);

/* عدّاد الاستخدام (من هذا الجهاز) */
const uR=(s,one)=>{try{if(s.metadata&&s.metadata.fromCache)return;window.hrUse&&hrUse.r(one?1:Math.max(1,s.docChanges?s.docChanges().length:s.size||1))}catch(e){}};
const uW=n=>{try{window.hrUse&&hrUse.w(n)}catch(e){}},uD=n=>{try{window.hrUse&&hrUse.d(n)}catch(e){}};
window.hrStoreBytes=()=>{try{const te=new TextEncoder();let b=0,n=0;KEYS.forEach(k=>Object.values(SNAP[k]||{}).forEach(j=>{b+=te.encode(j).length+60;n++}));b+=te.encode(SNAP.__s||'').length;
 const seen=new Set(),walk=o=>{if(!o||typeof o!=='object')return;if(o.fid&&o.size&&!seen.has(o.fid)){seen.add(o.fid);b+=+o.size;return}Object.values(o).forEach(walk)};walk(APPX().D());return b}catch(e){return 0}};
/* ---------- المزامنة ---------- */
function teardown(){unsubs.forEach(f=>{try{f()}catch(e){}});unsubs=[];ready=false}
/* حالة بيانات الحساب: عشان الأقسام تقول السبب الحقيقي بدل ما تخمّن. مفيش null لـ window.ME هنا — كان بيتمسح بعد ما يتحمّل فورًا */
function setMeState(status,code){try{const u=auth&&auth.currentUser;window.ME_STATE={status:status,code:code||'',uid:(ME&&ME.uid)||(u&&u.uid)||'',email:(ME&&ME.email)||(u&&u.email)||'',at:Date.now()};window.dispatchEvent(new Event('me-state'))}catch(e){}}
window.reloadProfile=function(){try{const u=auth&&auth.currentUser;if(!u){setMeState('noauth');showLogin();return}onUser(u)}catch(e){}};
function startSync(){teardown();SNAP={};KEYS.forEach(k=>SNAP[k]={});SNAP.__s='';APPX().setD(emptyD());rdErr='';
 let pend=KEYS.length+1;const done=()=>{if(--pend===0)ready0()};
 const rerr=er=>{const c=(er&&(er.code||er.message))||'read-failed';if(!rdErr)rdErr=c};
 const SOFT={apay:'_apayOk'};
 KEYS.forEach(k=>{let got=false;unsubs.push(onSnapshot(collection(db,'hr_'+k),s=>{uR(s);if(SOFT[k])window[SOFT[k]]=true;const ch=applyCol(k,s);if(!got){got=true;done()}else if(ch)refreshSoon()},er=>{console.warn(k,er.code);
  if(SOFT[k]){window[SOFT[k]]=false;if(!got){got=true;done()}return}
  rerr(er);if(!got){got=true;done()}}))});
 let g=false;unsubs.push(onSnapshot(doc(db,'settings','main'),s=>{uR(s,1);const ch=applySet(s);if(!g){g=true;done()}else if(ch)refreshSoon()},er=>{rerr(er);if(!g){g=true;done()}}));
 clearTimeout(rdTimer);rdTimer=setTimeout(()=>{if(!ready&&!rdErr)showLoadFail('slow')},45000);
 if(ME.role==='admin')unsubs.push(onSnapshot(collection(db,'users'),s=>{uR(s);USERS=s.docs.map(d=>({uid:d.id,...d.data()}));if(ready&&cur==='settings'&&!document.querySelector('#uf,#main input:focus'))render()},er=>console.warn('users',er.code)));
}
function applyCol(k,snap){if(k==='dec'&&DECLEG())return false;const D=APPX().D();let ch=false;
 snap.docChanges().forEach(c=>{const id=c.doc.id,pend=c.doc.metadata.hasPendingWrites;
  if(c.type==='removed'){if(D[k].some(x=>x.id===id)){D[k]=D[k].filter(x=>x.id!==id);ch=true}delete SNAP[k][id];return}
  let v;try{v=JSON.parse(c.doc.data().j)}catch(e){return}v.id=id;const js=cj(v),i=D[k].findIndex(x=>x.id===id);
  if(pend&&i>=0)return;
  if(i<0){D[k].push(v);ch=true}else if(cj(D[k][i])!==js){D[k][i]=v;ch=true}
  SNAP[k][id]=js});
 if(ch)D[k].sort(byO);return ch}
function applySet(s){if(!s.exists())return false;const j=s.data().j;if(!j||j===SNAP.__s)return false;let st;try{st=JSON.parse(j)}catch(e){return false}const legacy=DECLEG();const leg=Array.isArray(st.dec)&&st.dec.length?st.dec:null;if(st.dec&&!legacy)delete st.dec;const D=APPX().D();Object.assign(D,st);SNAP.__s=j;if(leg&&!legacy){const seen=new Set((D.dec||[]).map(x=>x.id));leg.forEach(m=>{if(m&&m.id&&!seen.has(m.id)){D.dec.push(m);seen.add(m.id)}});setTimeout(()=>{try{const lv=level('leg');if(ME&&(ME.role==='admin'||lv==='edit'||lv==='full'))push()}catch(e){}},800)}return true}
/* الشاشة دي بتظهر بدل ما نعرض تطبيق فاضي أو نكتب بيانات افتراضية فوق اللي على السحابة */
function showLoadFail(code){clearTimeout(rdTimer);const why=({'permission-denied':'السيرفر رفض القراءة (صلاحيات الحساب)','unauthenticated':'الجلسة انتهت، سجّل دخول تاني','unavailable':'مفيش اتصال بالسيرفر','deadline-exceeded':'السيرفر اتأخر في الرد','slow':'التحميل واخد وقت أطول من المعتاد'})[code]||('السبب: '+(code||'غير معروف'));
 ov(`<div class="lg"><h2>البيانات ماجاتش من السحابة</h2><p>${esc(why)}</p><p class="lm">مفيش أي بيانات اتعرضت ومفيش أي حاجة اتكتبت في السحابة، عشان ما تشوفش شاشة فاضية تفتكر إن السجلات ضاعت، وما نكتبش بيانات افتراضية فوق بياناتك الحقيقية.</p><button class="btn" id="lfr">حاول تاني</button></div>`);
 const b=document.getElementById('lfr');if(b)b.onclick=()=>location.reload()}
async function ready0(){const D=APPX().D();
 if(rdErr){showLoadFail(rdErr);return}
 const empty=!D.shifts.length&&!D.emp.length&&!D.pols.length&&!D.dept.length;
 if(empty&&ME.role==='admin'&&!rdErr){const mode=window._seed||'empty';window._seed=null;const B=mode==='local'?localD():ensureDefaults(emptyD());APPX().setD(ensureDefaults(B));seeding=true;await push();seeding=false}
 else ensureDefaults(APPX().D());
 clearTimeout(rdTimer);ready=true;hideOv();if(!canView('dash')){const f=['emp','rec','att','payroll','lv','perf','trn','dept','ben','leg'].find(k=>canView(k));if(f)cur=f}startApp();setStatus()}
let bn=null;
function refreshSoon(){clearTimeout(rt);rt=setTimeout(()=>{if(!ready)return;const busy=document.querySelector('#gf,#of,#hf,#ef,#uf,#main input:focus,#main textarea:focus,#main select:focus');if(busy){toast(true);return}toast(false);nav();render()},500)}
function toast(on){let t=document.getElementById('fbtoast');if(!t){t=document.createElement('div');t.id='fbtoast';t.textContent='🔄 فيه تحديثات جديدة من مستخدم آخر — اضغط للتحديث';t.onclick=()=>{toast(false);nav();render()};document.body.appendChild(t)}t.style.display=on?'block':'none'}

/* ---------- الحفظ (فرق التغييرات ثم كتابة) ---------- */
function canEditCur(){const m=MODOF[cur];const lv=m?level(m):(ME&&ME.ed?'full':'none');return lv==='edit'||lv==='full'}
function changes(){const D=APPX().D(),keys=new Set(),dels=new Set();let set=false;
 for(const k of KEYS){if(k==='dec'&&DECLEG())continue;const seen=new Set();for(const r of D[k]){if(!r.id)r.id=uid();seen.add(r.id);if(SNAP[k][r.id]===undefined||cj(r)!==SNAP[k][r.id])keys.add(k)}
  Object.keys(SNAP[k]).forEach(id=>{if(!seen.has(id)){dels.add(k);keys.add(k)}})}
 const st={};SKEYS.forEach(s=>{if(D[s]!==undefined)st[s]=D[s]});if(DECLEG())st.dec=D.dec;if(SNAP.__s&&cj(st)!==SNAP.__s)set=true;
 return{keys,dels,set}}
window.fbSave=()=>{if(!ME)return;window._saveErr=null;const c=changes(),deny=[];
 c.keys.forEach(k=>{const l=level(COLMOD[k]);if(l!=='edit'&&l!=='full')deny.push('التعديل في '+modName(COLMOD[k]))});
 c.dels.forEach(k=>{if(level(COLMOD[k])!=='full')deny.push('الحذف من '+modName(COLMOD[k]))});
 if(deny.length){alert('ليس لديك صلاحية: '+[...new Set(deny)].join('، '));revert();render();return}
 clearTimeout(timer);timer=setTimeout(()=>{timer=null;push()},250);setStatus()};
function revert(){const D=APPX().D();KEYS.forEach(k=>{D[k]=Object.values(SNAP[k]).map(j=>JSON.parse(j)).sort(byO)});if(SNAP.__s)Object.assign(D,JSON.parse(SNAP.__s))}
function fail(er){window._saveErr=(er&&(er.code||er.message))||'unknown';console.error(er);alert('تعذر الحفظ في السحابة'+(er&&er.code==='permission-denied'?': ليس لديك صلاحية كافية':'')+'. هيتم تحديث البيانات من السيرفر.');startSync()}
function commit(b){inflight++;setStatus();b.commit().then(()=>{},fail).finally(()=>{inflight--;setStatus()})}
function commitP(b){inflight++;setStatus();return b.commit().then(()=>{inflight--;setStatus()},e=>{inflight--;setStatus();fail(e);throw e})}
async function ext(o,mod,rec,col){if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){const v=o[k];if(v&&typeof v==='object'){const rc=(col==='settings'||!(typeof v.id==='string'&&v.id))?rec:v.id;if(typeof v.data==='string'&&v.data.startsWith('data:'))upFile(v,mod,rc,col);else await ext(v,mod,rc,col)}}}
async function extSet(st){for(const k of Object.keys(st)){const v=st[k];if(v&&typeof v==='object')await ext({[k]:v},MODOF_SET[k]||'none',k,'settings')}}
const PEND=[];
function upFile(v,mod,rec,col){const s=v.data,fid=uid()+uid(),n=Math.ceil(s.length/CH);
 v.fid=fid;v.size=s.length;delete v.data;FC.set(fid,s);
 PEND.push({fid,n,s,mod:mod||'none',rec:rec||'',col:col||'settings'})}
/* أجزاء الملفات بتتكتب بعد ما السجل نفسه يتكتب — القواعد بتشترط وجود السجل قبل الجزء */
async function flushFiles(){const list=PEND.splice(0);let done=0;
 for(const p of list){const b=writeBatch(db);for(let i=0;i<p.n;i++)b.set(doc(db,'files',p.fid+'_'+i),{fid:p.fid,i,n:p.n,d:p.s.slice(i*CH,(i+1)*CH),mod:p.mod,rec:p.rec,col:p.col});
  try{await commitP(b);done+=p.n}catch(e){PEND.push(p);throw e}}
 return done}
const maySet=()=>!!ME&&(ME.role==='admin'||ME.ed);
async function push(){if(!ME)return;if(pushing){again=true;return}pushing=true;
 try{const D=APPX().D(),ops=[];
  for(const k of KEYS){if(k==='dec'&&DECLEG())continue;const arr=D[k];let mx=-1;arr.forEach(r=>{if(!r.id)r.id=uid();if(typeof r._o==='number'&&r._o>mx)mx=r._o});arr.forEach(r=>{if(typeof r._o!=='number')r._o=++mx});
   const srt=[...arr].sort(byO);if(arr.some((r,i)=>r!==srt[i]))arr.forEach((r,i)=>r._o=i);
   const seen=new Set();
   for(const r of arr){await ext(r,COLMOD[k],r.id,'hr_'+k);const js=cj(r);seen.add(r.id);if(SNAP[k][r.id]!==js)ops.push({k,id:r.id,js})}
   Object.keys(SNAP[k]).forEach(id=>{if(!seen.has(id))ops.push({k,id,del:1})})}
  const st={};SKEYS.forEach(s=>{if(D[s]!==undefined)st[s]=D[s]});if(DECLEG())st.dec=D.dec;if(window._apayOk===false&&D.attPol)st.attPol=D.attPol;await extSet(st);const sj=cj(st);let setOp=null;
  if(SNAP.__s!==sj){if(sj.length>900000)alert('تحذير: الإعدادات كبيرة جدًا ولن تُحفظ');else if(maySet())setOp={js:sj}}
  for(let i=0;i<ops.length;i+=400){const b=writeBatch(db);ops.slice(i,i+400).forEach(o=>{const ref=doc(db,o.k==='settings'?'settings':'hr_'+o.k,o.id);o.del?b.delete(ref):b.set(ref,{j:o.js})});await commitP(b);uW(ops.slice(i,i+400).filter(o=>!o.del).length);uD(ops.slice(i,i+400).filter(o=>o.del).length)}
  if(setOp){const b=writeBatch(db);b.set(doc(db,'settings','main'),{j:setOp.js});await commitP(b);uW(1);SNAP.__s=setOp.js}
  const fn=await flushFiles();if(fn)uW(fn)
  ops.forEach(o=>{if(o.del)delete SNAP[o.k][o.id];else SNAP[o.k][o.id]=o.js})}
 catch(e){fail(e)}
 pushing=false;if(again){again=false;push()}}

/* ---------- الملفات (مقسمة على أجزاء) ---------- */
window.fbFile=async f=>{if(!f||!f.fid)return null;if(FC.has(f.fid))return FC.get(f.fid);
 const one={metadata:{fromCache:false},size:1};
 let f0=null;
 try{f0=await getDoc(doc(db,'files',f.fid+'_0'))}catch(e){
  if(e&&e.code==='permission-denied'){alert('مش قادر أفتح المرفق ده: يا إما اتحذف من السحابة، يا إما مش عندك صلاحية على القسم اللي المرفق تابع له.');return null}
  throw e}
 uR(one,true);
 if(!f0.exists()){alert('المرفق مش موجود على السحابة (يمكن اتحذف أو لسه بيتزامن).');return null}
 const n=Math.max(1,+f0.data().n||1),parts=[f0.data().d||''];
 for(let i=1;i<n;i++){const d=await getDoc(doc(db,'files',f.fid+'_'+i));uR(one,true);
  if(!d.exists()){alert('الملف لسه بيتزامن، جرّب بعد لحظات');return null}
  parts.push(d.data().d||'')}
 const u=parts.join('');FC.set(f.fid,u);return u};

window.fbDelFile=async f=>{if(!f||!f.fid)return{ok:true,skipped:true};
 const one={metadata:{fromCache:false},size:1};
 try{
  let f0=null;
  try{f0=await getDoc(doc(db,'files',f.fid+'_0'))}catch(e){
   if(e&&e.code==='permission-denied')return{ok:false,error:'permission-denied',unverified:true}
   return{ok:false,error:(e&&(e.code||e.message))||'unknown'}}
  uR(one,true);
  if(!f0.exists()){FC.delete(f.fid);return{ok:true,missing:true}}
  const n=Math.max(1,+f0.data().n||1),b=writeBatch(db);
  for(let i=0;i<n;i++)b.delete(doc(db,'files',f.fid+'_'+i));
  await commitP(b);FC.delete(f.fid);return{ok:true,deleted:n}
 }catch(e){return{ok:false,error:(e&&(e.code||e.message))||'unknown'}}};

/* حذف أجزاء كذا ملف في دفعة واحدة: يا كله يا مفيش حاجة */
window.fbDelFiles=async list=>{const arr=(list||[]).filter(f=>f&&f.fid);if(!arr.length)return{ok:true,deleted:0};
 const one={metadata:{fromCache:false},size:1};const plan=[];
 try{
  for(const f of arr){const f0=await getDoc(doc(db,'files',f.fid+'_0'));uR(one,true);
   if(!f0.exists())return{ok:false,error:'missing',fid:f.fid}
   plan.push({fid:f.fid,n:Math.max(1,+f0.data().n||1)})}
  const b=writeBatch(db);let n=0;
  plan.forEach(p=>{for(let i=0;i<p.n;i++){b.delete(doc(db,'files',p.fid+'_'+i));n++}});
  await commitP(b);plan.forEach(p=>FC.delete(p.fid));return{ok:true,deleted:n}
 }catch(e){return{ok:false,error:(e&&(e.code||e.message))||'unknown'}}};
window.fbLevel=m=>{try{return level(m)}catch(e){return'none'}};
// حفظ الدورة كوحدة واحدة، من غير تعديل البيانات المحلية قبل تأكيد السيرفر.
window.fbCommitApay=async(upserts,removals,prior)=>{
 if(!ME||!ready||window._apayOk!==true)return{ok:false,reason:'not-ready'};
 const lv=level('payroll');if(!['edit','full'].includes(lv)||(removals.length&&lv!=='full'))return{ok:false,reason:'permission-denied'};
 if(inflight||pushing||timer)return{ok:false,reason:'busy'};
 const baseline=SNAP,owner=ME,docs=[...upserts.map(r=>({id:r.id,row:r})),...removals.map(id=>({id}))];
 const expected=new Map(prior.map(r=>[r.id,cj(r)]));
 if(docs.some(d=>baseline.apay[d.id]!==expected.get(d.id)))return{ok:false,reason:'stale-cycle'};
 if(docs.length>400)return{ok:false,reason:'too-large'};
 const order=Math.max(-1,...(APPX().D().apay||[]).map(r=>Number.isFinite(r._o)?r._o:-1));
 let next=order;
 for(const d of docs){d.ref=doc(db,'hr_apay',d.id);d.before=baseline.apay[d.id];if(d.row)d.row={...d.row,_o:d.row._o??++next}}
 inflight++;setStatus();
 try{
  await runTransaction(db,async tx=>{
   const current=await Promise.all(docs.map(d=>tx.get(d.ref)));
   if(ME!==owner||SNAP!==baseline)throw new Error('stale-cycle');
   for(let i=0;i<docs.length;i++){const d=docs[i],snap=current[i];
    const before=d.before,actual=snap.exists()?cj({...JSON.parse(snap.data().j),id:d.id}):undefined;
    if(actual!==before)throw new Error('stale-cycle');
   }
   for(const d of docs)d.row?tx.set(d.ref,{j:cj(d.row)}):tx.delete(d.ref);
  });
  uW(upserts.length);uD(removals.length);
  if(ME===owner&&SNAP===baseline){
   const D=APPX().D();
   const pending=docs.filter(d=>SNAP.apay[d.id]===d.before),ids=new Set(pending.map(d=>d.id));
   D.apay=D.apay.filter(r=>!ids.has(r.id)).concat(pending.flatMap(d=>d.row?[d.row]:[])).sort(byO);
   for(const d of pending){if(d.row)SNAP.apay[d.id]=cj(d.row);else delete SNAP.apay[d.id]}
  }
  return{ok:true};
 }catch(e){return{ok:false,reason:e.code||e.message||'unknown'}}
 finally{inflight--;setStatus()}
};
window.fbProbeApay=async()=>{try{const s=await getDocs(collection(db,'hr_apay'));uR(s);return true}catch(e){return !(e&&e.code==='permission-denied')}};
window.hrMigrateFiles=async()=>{
 if(!ME)return;if(ME.role!=='admin')return alert('ترحيل المرفقات للمدير فقط');
 const D=APPX().D(),map=new Map();
 const walk=(o,col,rec,mod)=>{if(!o||typeof o!=='object')return;if(typeof o.fid==='string'&&o.fid&&!map.has(o.fid))map.set(o.fid,{col,rec,mod});Object.keys(o).forEach(k=>{const v=o[k];if(v&&typeof v==='object')walk(v,col,rec,mod)})};
 KEYS.forEach(k=>(D[k]||[]).forEach(r=>walk(r,'hr_'+k,r.id,COLMOD[k])));
 Object.keys(MODOF_SET).forEach(k=>{if(D[k])walk(D[k],'settings',k,MODOF_SET[k])});
 let all;try{all=await getDocs(collection(db,'files'))}catch(e){return alert('تعذر قراءة المرفقات: '+(e&&e.code||e))}
 uR(all);
 const byFid={};all.docs.forEach(d=>{const v=d.data();if(!v||!v.fid)return;(byFid[v.fid]=byFid[v.fid]||[]).push({ref:d.ref,v})});
 let done=0,unknown=0;const ops=[];
 Object.keys(byFid).forEach(fid=>{const arr=byFid[fid];if(arr.every(x=>x.v.col&&x.v.rec))return;const o=map.get(fid);if(!o){unknown++;return}
  arr.forEach(x=>{if(!x.v.col||!x.v.rec)ops.push({ref:x.ref,o})})});
 const files=Object.keys(byFid).length;
 if(!ops.length)return alert('مفيش أجزاء محتاجة ترحيل.\nإجمالي الملفات: '+files+' — منها '+unknown+' ملف مش معروف صاحبه.');
 if(!confirm('هيتم ربط '+ops.length+' جزء بسجلاتهم. مفيش حذف ومفيش تغيير في محتوى الملفات.\nإجمالي الملفات: '+files+' — غير معروف صاحبه: '+unknown+'\nمتابعة؟'))return;
 for(let i=0;i<ops.length;i+=400){const b=writeBatch(db);ops.slice(i,i+400).forEach(x=>b.update(x.ref,{col:x.o.col,rec:x.o.rec,mod:x.o.mod}));commit(b);done+=Math.min(400,ops.length-i)}
 alert('تم ربط '+done+' جزء'+(unknown?(' — '+unknown+' ملف مالوش صاحب معروف'):''));
};

window.hrDecRollback=async()=>{
 if(!ME)return;if(ME.role!=='admin')return alert('للمدير فقط');
 const D=APPX().D(),memos=(D.dec||[]).slice();
 if(!memos.length)return alert('مفيش قرارات محفوظة في المكان الجديد.');
 if(!confirm('هيتم إرجاع '+memos.length+' قرار/مذكرة لمكانهم القديم جوه الإعدادات (زي الإصدار 2.11.5)، وحذف نسخهم من المكان الجديد. القرارات نفسها مش هتتمسح. متابعة؟'))return;
 D.cfg=D.cfg||{};D.cfg.decLegacy=true;
 try{await push()}catch(e){return alert('تعذر الحفظ: '+(e&&e.message||e))}
 SNAP.dec={};
 let n=0;for(const m of memos){if(!m||!m.id)continue;try{await deleteDoc(doc(db,'hr_dec',m.id));n++}catch(e){}}
 alert('تم إرجاع '+memos.length+' قرار لمكانهم القديم'+(n?(' وحذف '+n+' نسخة من المكان الجديد'):'')+'. التطبيق بقى بيقرا القرارات من الإعدادات زي الإصدار القديم.');
};
window.hrDecUpgrade=async()=>{
 if(!ME)return;if(ME.role!=='admin')return alert('للمدير فقط');
 const D=APPX().D();if(!(D.cfg&&D.cfg.decLegacy))return alert('القرارات أصلاً في المكان الجديد.');
 if(!confirm('هيتم ترقية القرارات للمكان الجديد تاني. متابعة؟'))return;
 D.cfg.decLegacy=false;
 try{await push()}catch(e){return alert('تعذر الحفظ: '+(e&&e.message||e))}
 alert('تمت الترقية — القرارات اتنقلت للمكان الجديد.');
};

/* ---------- الصلاحيات في الواجهة ---------- */
window.canView=k=>{if(!ME)return true;if(k==='dash')return ME.role==='admin'||!(ME.perms&&ME.perms.dash==='none');if(k==='settings')return ME.role==='admin';return level(MODOF[k]||k)!=='none'};
window.guardRender=()=>{if(!ME)return false;const m=cur==='dash'?null:MODOF[cur];document.body.classList.toggle('ro',!!m&&level(m)==='view');document.body.classList.toggle('nodel',!!m&&level(m)!=='full');
 if((cur==='settings'&&ME.role!=='admin')||(cur==='dash'&&!canView('dash'))||(m&&level(m)==='none')){$('#main').innerHTML='<div class="box"><h2>غير مصرح</h2><p>ليس لديك صلاحية على هذا القسم.</p></div>';return true}return false};
/* تأكيد من السيرفر نفسه: بنقرا السجلات اللي اتكتبت من السيرفر (مش من الكاش المحلي)
   عشان مانقولش «اتحفظ» غير لما تكون فعلًا وصلت */
function sameRow(exp,srv){if(!exp)return true;if(!srv||typeof srv!=='object')return false;
 for(const k of Object.keys(exp)){if(k[0]==='_')continue;/* حقول داخلية للترتيب مش من بيانات السجل */const a=exp[k],b=srv[k];
  if(a&&typeof a==='object'){if(cj(a)!==cj(b))return false}
  else if(a!==b)return false}
 return true}
window.fbConfirmSaved=async function(k,ids,rows){
 if(!ME)return{ok:false,reason:'no-auth'};
 const all=ids||[];const ex={};
 if(rows&&rows.length)rows.forEach(r=>{if(r&&r.id)ex[r.id]=r});
 else{const D=APPX().D();(D[k]||[]).forEach(r=>{if(r&&r.id&&all.indexOf(r.id)>=0)ex[r.id]=r})}
 if(!all.length)return{ok:true,checked:0};
 const missing=[],diff=[];
 try{
  if(all.length<=12){
   for(const id of all){const sn=await getDocFromServer(doc(db,'hr_'+k,id));
    if(!sn.exists()){missing.push(id);continue}
    if(ex[id]){let v=null;try{v=JSON.parse(sn.data().j)}catch(e){}
     if(!sameRow(ex[id],v))diff.push(id)}}
  }else{
   const snap=await getDocsFromServer(collection(db,'hr_'+k));
   const srv={};snap.docs.forEach(d=>{try{srv[d.id]=JSON.parse(d.data().j)}catch(e){}});
   for(const id of all){if(!(id in srv)){missing.push(id);continue}
    if(ex[id]&&!sameRow(ex[id],srv[id]))diff.push(id)}
  }
  if(missing.length||diff.length)return{ok:false,reason:diff.length?'values-differ':(missing.length===all.length?'not-on-server':'partial'),missing,diff,checked:all.length,okCount:all.length-missing.length-diff.length};
  return{ok:true,checked:all.length,okCount:all.length};
 }catch(e){return{ok:false,reason:(e&&(e.code||e.message))||'read-failed',checked:all.length}}
};
/* ===== حالة الحفظ الحقيقية (بتتقرأ من شاشة اعتماد البصمات) ===== */
window._saveErr=null;
window.fbSaveState=()=>({busy:!!(pushing||inflight||timer),err:window._saveErr||null});
/* بترجع بعد ما كل الكتابات تخلص فعلًا: {ok:true} أو {ok:false,reason} */
window.fbWaitIdle=async function(ms){
 const t0=Date.now(),lim=ms||90000;
 await new Promise(r=>setTimeout(r,400));
 while((pushing||inflight||timer)&&Date.now()-t0<lim){await new Promise(r=>setTimeout(r,150))}
 if(pushing||inflight||timer)return{ok:false,reason:'timeout'};
 return window._saveErr?{ok:false,reason:window._saveErr}:{ok:true}};

/* ---- حالة السجل الواحد بعد الإضافة أو التعديل اليدوي: مفيش «تم الحفظ» غير بعد تأكيد من السيرفر ---- */
window.fbToast=function(st,txt,retry){
 let e=document.getElementById('fbtst');
 if(!e){e=document.createElement('div');e.id='fbtst';e.style.cssText='position:fixed;left:12px;right:12px;bottom:14px;z-index:9999;padding:12px 14px;border-radius:12px;font-size:15px;line-height:1.5;box-shadow:0 6px 20px rgba(0,0,0,.25);color:#fff;display:flex;gap:10px;align-items:center;justify-content:space-between';document.body.appendChild(e)}
 e.style.background=st==='ok'?'#1f7a3f':st==='busy'?'#4a5568':st==='fail'?'#a12b2b':'#8a6d1f';
 e.innerHTML='';const sp=document.createElement('span');sp.textContent=txt;e.appendChild(sp);
 if(retry){const b=document.createElement('button');b.className='btn s';b.style.cssText='flex:0 0 auto;background:#fff;color:#111';b.textContent='إعادة المحاولة';b.onclick=()=>{e.remove();retry()};e.appendChild(b)}
 else if(st!=='busy'){setTimeout(()=>{if(e.parentNode)e.remove()},7000)}
};
window.fbVerifySaved=async function(k,list){
 const rows=(list||[]).filter(Boolean).map(x=>typeof x==='string'?{id:x}:JSON.parse(JSON.stringify(x)));
 const ids=rows.map(r=>r.id);
 if(!window.FB_ON){window.fbToast('ok','اتحفظ على هذا الجهاز');return{st:'ok'}}
 if(!ME){window.fbToast('fail','لازم تسجل الدخول عشان السجل يتحفظ في السحابة');return{st:'fail',reason:'no-auth'}}
 window.fbToast('busy','جارٍ التأكد إن السجل اتحفظ...');
 const retry=()=>{window.fbRetrySaved(k,rows)};
 const w=(typeof window.fbWaitIdle==='function')?await window.fbWaitIdle(90000):{ok:true};
 if(!w||!w.ok){
  if(typeof navigator!=='undefined'&&navigator.onLine===false)window.fbToast('fail','مفيش إنترنت — السجل لسه مااتحفظش في السحابة',retry);
  else if(w&&w.reason==='permission-denied')window.fbToast('fail','السجل مااتحفظش: مش عندك صلاحية تعديل الحضور',retry);
  else window.fbToast('fail','السجل مااتحفظش في السحابة',retry);
  return{st:'fail',reason:(w&&w.reason)||'unknown'}}
 const c=await window.fbConfirmSaved(k,ids,rows);
 if(c&&c.ok){window.fbToast('ok','السجل اتحفظ في السحابة ✓');return{st:'ok'}}
 if(c&&c.reason==='values-differ'){window.fbToast('unconfirmed','في نسخة على السحابة مش مطابقة للي كتبته — اضغط إعادة المحاولة',retry);return{st:'unconfirmed',reason:'values-differ'}}
 if(c&&c.reason==='not-on-server'){window.fbToast('unconfirmed','السجل لسه ماوصلش للسحابة — اضغط إعادة المحاولة',retry);return{st:'unconfirmed',reason:'not-on-server'}}
 window.fbToast('unconfirmed','مش قادر أتأكد إن السجل وصل للسحابة',retry);
 return{st:'unconfirmed',reason:(c&&c.reason)||'read-failed'};
};
window.fbRetrySaved=async function(k,rows){
 const D=APPX().D();(rows||[]).forEach(r=>{if(!r||!r.id)return;const i=D[k].findIndex(x=>x.id===r.id);
  if(i<0)D[k].push(r);else D[k][i]=Object.assign({},D[k][i],r)});
 window._saveErr=null;
 try{await push()}catch(e){}
 return window.fbVerifySaved(k,rows);
};
function statusText(){if(!navigator.onLine)return '🟡 بدون إنترنت (هتتحفظ التعديلات لما النت يرجع)';return inflight?'🔄 جارٍ الحفظ...':'🟢 متصل ومتزامن'}
function setStatus(){const e=document.getElementById('fbst');if(e)e.textContent=statusText()}
window.navExtra=()=>{if(!ME)return'';const ios=/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone;
 return`<div class="nx"><div>👤 ${esc(ME.name||ME.email)}</div><div>${ROLEN[ME.role]||ME.role}</div><div id="fbst">${statusText()}</div>${window._ip?'<button onclick="_ip.prompt()">⬇ تثبيت التطبيق</button>':''}${ios?'<div>للتثبيت على آيفون: مشاركة ← إضافة إلى الشاشة الرئيسية</div>':''}<button onclick="fbLogout()">تسجيل الخروج</button></div>`};

/* ---------- صفحة الإعدادات (إدارة المستخدمين) ---------- */
const permsOf=(role,p)=>role==='admin'?{}:(PRE[role]?{...PRE[role]}:{...all('none'),...(p||{})});
const flags=(role,perms)=>{const v=Object.values(perms);return{rd:role==='admin'||v.some(x=>x!=='none'),ed:role==='admin'||v.includes('edit')||v.includes('full')}};
window.settingsV=()=>{const t=window._st||'users';
 $('#main').innerHTML=`<h2>الإعدادات والمستخدمين</h2><div class="noprint" style="margin-bottom:12px"><button class="btn ${t==='users'?'':'g'}" onclick="_st='users';render()">المستخدمون والصلاحيات</button> <button class="btn ${t==='data'?'':'g'}" onclick="_st='data';render()">البيانات والنسخ الاحتياطي</button> <button class="btn ${t==='use'?'':'g'}" onclick="_st='use';render()">حالة الاستخدام</button> <button class="btn ${t==='look'?'':'g'}" onclick="_st='look';render()">شكل التابات</button> <button class="btn ${t==='theme'?'':'g'}" onclick="_st='theme';render()">المظهر</button></div>`+(t==='users'?usersBox():t==='theme'?(window.themeBox?themeBox():''):t==='use'?useBox():t==='look'?lookBox():dataBox())};
function usersBox(){const f=window._uf;
 const rows=USERS.map(u=>{const pv=Object.values(u.perms||{}),fu=pv.filter(x=>x==='full').length,ed=pv.filter(x=>x==='edit').length,vw=pv.filter(x=>x==='view').length;
  return`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${ROLEN[u.role]||u.role}</td><td>${u.role==='admin'?'كل الأقسام':`كامل ${fu} · تعديل ${ed} · عرض ${vw}`}</td><td><span class="tag ${u.active===false?'b':''}">${u.active===false?'موقوف':'نشط'}</span></td><td class="noprint"><button class="btn s g" onclick="uEdit('${u.uid}')">الصلاحيات</button>${u.uid!==ME.uid?`<button class="btn s g" onclick="uToggle('${u.uid}')">${u.active===false?'تفعيل':'إيقاف'}</button>`:''}<button class="btn s g" onclick="uReset('${esc(u.email)}')">رابط كلمة المرور</button>${(u.role!=='admin'&&u.uid!==ME.uid)?`<button class="btn s r" onclick="uDel('${u.uid}')">حذف</button>`:''}</td></tr>`}).join('');
 return(f?uForm(f):'')+`<div class="box"><div class="top"><h3>المستخدمون</h3><button class="btn noprint" onclick="uNew()">+ مستخدم جديد</button></div><div class="tw"><table><tr><th>الاسم</th><th>البريد</th><th>الدور</th><th>الصلاحيات</th><th>الحالة</th><th></th></tr>${rows||'<tr><td colspan="6" class="mut">لا يوجد مستخدمون.</td></tr>'}</table></div><p class="mut">«إيقاف» بيمنع المستخدم من الدخول وقراءة البيانات. «رابط كلمة المرور» بيبعت له إيميل لتغيير كلمة المرور.</p></div>`}
function uForm(f){const u=f.mode==='edit'?USERS.find(x=>x.uid===f.uid):{name:'',email:'',role:'hr',perms:PRE.hr},role=u.role,pm=permsOf(role,u.perms),self=f.mode==='edit'&&f.uid===ME.uid;
 return`<div class="box noprint" id="uf"><h3>${f.mode==='edit'?'صلاحيات: '+esc(u.name):'مستخدم جديد'}</h3><form id="ufm"><label>الاسم<input name="name" value="${esc(u.name)}" required></label><label>البريد الإلكتروني<input name="email" type="email" value="${esc(u.email)}" ${f.mode==='edit'?'readonly':'required'}></label>${f.mode==='new'?'<label>كلمة مرور مبدئية (٦ حروف على الأقل)<input name="pw" type="text" minlength="6" required></label>':''}<label>ربط بموظف (لحساب «موظف» فقط)<select name="empId"><option value="">-</option>${(APPX().D().emp||[]).map(e=>`<option value="${esc(e.id)}" ${u.empId===e.id?'selected':''}>${esc(e.name)}</option>`).join('')}</select></label><label>الدور<select name="role" onchange="uPre(this.value)" ${self?'disabled':''}>${Object.keys(ROLEN).map(r=>`<option value="${r}" ${r===role?'selected':''}>${ROLEN[r]}</option>`).join('')}</select></label><div style="flex-basis:100%"><b>الصلاحية لكل قسم</b><div class="pg">${MODS.map(([k,l])=>`<label>${l}<select name="p_${k}">${[['none','لا يظهر'],['view','عرض فقط'],['edit','إضافة وتعديل'],['full','كامل (مع الحذف)']].map(([v,t])=>`<option value="${v}" ${(role==='admin'?'full':pm[k]||'none')===v?'selected':''}>${t}</option>`).join('')}</select></label>`).join('')}</div></div><button class="btn">حفظ</button> <button type="button" class="btn g" onclick="_uf=null;render()">إلغاء</button></form><p class="lm" id="umsg"></p></div>`}
window.uPre=r=>{const p=r==='admin'?all('full'):(PRE[r]||null);if(!p)return;MODS.forEach(([k])=>{const s=document.querySelector(`[name=p_${k}]`);if(s)s.value=p[k]})};
window.uNew=()=>{window._uf={mode:'new'};render();bindU()};window.uEdit=id=>{window._uf={mode:'edit',uid:id};render();bindU()};
function bindU(){const f=$('#ufm');if(!f)return;f.onsubmit=async e=>{e.preventDefault();const fd=Object.fromEntries(new FormData(f)),uf=window._uf,msg=$('#umsg');
 let role=fd.role||'admin';const perms={};MODS.forEach(([k])=>perms[k]=role==='employee'?'none':(fd['p_'+k]||'none'));const empId=role==='employee'?(fd.empId||''):'';if(role==='employee'&&!empId){msg.textContent='اختار الموظف المرتبط بالحساب';return}
 try{if(uf.mode==='new'){msg.textContent='جارٍ إنشاء الحساب...';sec=sec||initializeApp(FIREBASE_CONFIG,'secondary');const a2=getAuth(sec),cr=await createUserWithEmailAndPassword(a2,fd.email.trim(),fd.pw);await signOut(a2);
   await setDoc(doc(db,'users',cr.user.uid),{email:fd.email.trim(),name:fd.name.trim(),role,empId,active:true,...flags(role,perms),perms:role==='admin'?{}:perms,created:serverTimestamp()});alert('تم إنشاء الحساب. اطلب منه يدخل بالبريد وكلمة المرور المبدئية.')}
  else{const u=USERS.find(x=>x.uid===uf.uid);if(uf.uid===ME.uid)role='admin';await updateDoc(doc(db,'users',uf.uid),{name:fd.name.trim(),role,empId,...flags(role,perms),perms:role==='admin'?{}:perms})}
  window._uf=null;render()}catch(er){msg.textContent=authErr(er)}}}
window.uToggle=async id=>{const u=USERS.find(x=>x.uid===id);if(!confirm(u.active===false?'تفعيل الحساب؟':'إيقاف الحساب؟'))return;await updateDoc(doc(db,'users',id),{active:u.active===false})};
/* حذف مستخدم عادي فقط: حساب مدير النظام محمي في الكود وفي قواعد Firestore */
window.uDel=async id=>{const u=USERS.find(x=>x.uid===id);if(!u){return}
 if(u.role==='admin'){alert('حساب مدير النظام لا يمكن حذفه من هنا.');return}
 if(id===ME.uid){alert('مش ممكن تحذف حسابك انت.');return}
 if(!confirm('حذف المستخدم «'+(u.name||u.email)+'» نهائيًا؟ مش هيعرف يدخل بعد كده.')){return}
 try{await deleteDoc(doc(db,'users',id));alert('تم حذف المستخدم. الحساب نفسه (الإيميل) لسه موجود في Firebase Authentication، فلو محتاج تشيله خالص امسحه من Firebase Console، لكن من غير صلاحيات مش هيقدر يقرا أو يكتب أي حاجة.')}
 catch(e){alert('مش قادر أحذف: '+((e&&(e.code||e.message))||e))}};
window.uReset=async m=>{try{await sendPasswordResetEmail(auth,m);alert('تم إرسال رابط تغيير كلمة المرور إلى '+m)}catch(e){alert(authErr(e))}};
function dataBox(){return`<div class="box"><h3>البيانات والنسخ الاحتياطي</h3><p class="mut">كل التعديلات بتتحفظ تلقائيًا في Firebase وبتظهر عند كل المستخدمين لحظيًا.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="bkExport()">⬇ نسخة احتياطية (JSON)</button>${ME&&ME.role==='admin'?'<button class="btn g" onclick="hrMigrateFiles()">🔗 ربط المرفقات القديمة بسجلاتها</button>':''}${ME&&ME.role==='admin'&&!(APPX().D().cfg&&APPX().D().cfg.decLegacy)?'<button class="btn g" onclick="hrDecRollback()">↩️ إرجاع القرارات لمكانها القديم</button>':''}${ME&&ME.role==='admin'&&(APPX().D().cfg&&APPX().D().cfg.decLegacy)?'<button class="btn g" onclick="hrDecUpgrade()">⬆️ ترقية القرارات للمكان الجديد</button>':''}<label class="btn" style="flex-direction:row;font-size:15px;color:#fff;cursor:pointer">⬆ استرجاع نسخة<input type="file" hidden accept=".json" onchange="bkImport(this)"></label><button class="btn g" onclick="bkLocal()">رفع بيانات هذا الجهاز للسحابة</button></div><p class="mut">النسخة الاحتياطية تشمل البيانات فقط، أما المرفقات (الملفات) فمحفوظة في السحابة ولا تدخل الملف. «استرجاع نسخة» و«رفع بيانات الجهاز» بيستبدلوا بيانات السحابة بالكامل، وأي حاجة مش موجودة في النسخة هتتحذف.</p></div>`}
window.bkExport=()=>{const D=APPX().D(),o={};KEYS.concat(SKEYS).forEach(k=>o[k]=D[k]);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download='hr-backup-'+today+'.json';document.body.appendChild(a);a.click();a.remove()};
window.bkImport=inp=>{const f=inp.files[0];if(!f)return;if(!confirm('سيتم استبدال كل بيانات السحابة بمحتوى النسخة. متابعة؟')){inp.value='';return}const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result),D=APPX().D();KEYS.concat(SKEYS).forEach(k=>{if(o[k]!==undefined)D[k]=o[k]});ensureDefaults(D);push();alert('تم الاسترجاع وجارٍ المزامنة');render()}catch(e){alert('ملف غير صالح')}};r.readAsText(f)};
window.bkLocal=()=>{if(!confirm('سيتم استبدال كل بيانات السحابة ببيانات هذا الجهاز. متابعة؟'))return;const L=localD(),D=APPX().D();KEYS.concat(SKEYS).forEach(k=>{D[k]=L[k]});ensureDefaults(D);push();alert('جارٍ رفع البيانات');render()};

/* ---------- تسجيل حضور وانصراف ذاتي (حساب «موظف») ---------- */
window.fbChk={
 load:async(f,t)=>{const a=new Date(Date.parse(f+'T00:00:00Z')-4*36e5),b=new Date(Date.parse(t+'T00:00:00Z')+28*36e5);
  const s=await getDocs(query(collection(db,'hr_chk'),where('at','>=',a),where('at','<',b)));uR(s);return s.docs.map(d=>{const v=d.data();return{id:d.id,uid:v.uid,empId:v.empId,type:v.type,lat:v.lat,lng:v.lng,acc:v.acc,ct:v.ct,ms:v.at&&v.at.toMillis?v.at.toMillis():0}}).filter(r=>r.ms)},
 del:async id=>{await deleteDoc(doc(db,'hr_chk',id))}};
function tm(ms){return new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',dateStyle:'medium',timeStyle:'short'}).format(new Date(ms))}
async function showSelf(msg){
 let list=[];try{const s=await getDocs(query(collection(db,'hr_chk'),where('uid','==',ME.uid)));list=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.at&&x.at.toMillis).sort((a,b)=>b.at.toMillis()-a.at.toMillis()).slice(0,8)}catch(e){console.warn(e)}
 const lastT=list[0]?list[0].type:null;
 ov(`<div class="lg"><h2>${esc(ME.name||ME.email)}</h2><p class="lm" style="text-align:center">تسجيل حضور وانصراف مع تحديد الموقع</p><div style="display:flex;gap:10px"><button class="btn" id="ci" style="flex:1;padding:18px;background:#16a34a">🟢 تسجيل دخول</button><button class="btn" id="co" style="flex:1;padding:18px;background:#dc2626">🔴 تسجيل خروج</button></div><p class="lm" id="cmsg" style="text-align:center;min-height:40px">${msg||(lastT?'آخر تسجيل: '+(lastT==='in'?'دخول':'خروج')+' '+tm(list[0].at.toMillis()):'لم تسجّل اليوم بعد')}</p><div style="max-height:200px;overflow:auto;font-size:13px">${list.map(x=>`<div style="padding:5px 0;border-top:1px solid var(--line)">${x.type==='in'?'🟢 دخول':'🔴 خروج'} · ${tm(x.at.toMillis())} · <a target="_blank" rel="noopener" href="https://www.google.com/maps?q=${x.lat},${x.lng}">📍</a></div>`).join('')}</div><p class="lm">لازم تسمح للمتصفح بالوصول للموقع، ويفضل تفتح GPS بدقة عالية. الوقت بيتسجل من السيرفر.</p><button class="btn g" id="lo">تسجيل الخروج من البرنامج</button></div>`);
 $('#lo').onclick=()=>signOut(auth);
 const go=type=>async()=>{const m=$('#cmsg'),bi=$('#ci'),bo=$('#co');
  if(!navigator.onLine){m.textContent='مفيش اتصال بالإنترنت. اتصل وجرّب تاني.';return}
  if(!navigator.geolocation){m.textContent='المتصفح ده مش بيدعم تحديد الموقع.';return}
  bi.disabled=bo.disabled=true;m.textContent='جارٍ تحديد موقعك...';
  navigator.geolocation.getCurrentPosition(async g=>{
   try{m.textContent='جارٍ التسجيل...';const ref=doc(collection(db,'hr_chk'));
    await Promise.race([setDoc(ref,{uid:ME.uid,empId:ME.empId||'',type,at:serverTimestamp(),lat:g.coords.latitude,lng:g.coords.longitude,acc:Math.round(g.coords.accuracy||0),ct:Date.now(),dev:(navigator.userAgent||'').slice(0,120)}),new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),20000))]);
    showSelf('✅ تم تسجيل '+(type==='in'?'الدخول':'الخروج')+' (دقة الموقع ~'+Math.round(g.coords.accuracy||0)+' م)')}
   catch(e){bi.disabled=bo.disabled=false;m.textContent=e&&e.code==='permission-denied'?'مش مسموح لك بالتسجيل. اتأكد إن حسابك مربوط بموظف، أو إن قواعد Firestore اتحدّثت.':e&&e.code==='timeout'?'التأكيد اتأخر. افتح القائمة تحت وتأكد لو التسجيل ظهر قبل ما تعيد.':'تعذر التسجيل: '+(e.message||e)}},
   err=>{bi.disabled=bo.disabled=false;m.textContent=err.code===1?'الموقع مرفوض. فعّل إذن الموقع للمتصفح من الإعدادات وجرّب تاني.':'تعذر تحديد الموقع. اتأكد إن GPS شغال.'},{enableHighAccuracy:true,timeout:25000,maximumAge:0})};
 $('#ci').onclick=go('in');$('#co').onclick=go('out')}
/* ---------- حذف سجلات الحضور من السحابة: كل دفعة بنستنى تأكيدها، والرفض بيرجع بسبب واضح ---------- */
window.hrCanDeleteAtt=()=>{try{return !!ME&&level('att')==='full'}catch(e){return false}};
/* ===== شركات المستندات (عقد العمل): hr_co — مقصورة على موديول payroll في القواعد =====
   كل شركة سجل مستقل: الاسم، صاحب العمل/المدير المسؤول، السجل التجاري، العنوان.
   بتتختار وقت إنشاء العقد، ومش بتتكتب في settings. */
window.COIO={
 async list(){
  try{const s=await getDocs(collection(db,'hr_co'));uR(s);
   const items=[];
   s.forEach(d=>{const v=d.data()||{};items.push({id:d.id,n:v.n||'',own:v.own||'',cr:v.cr||'',addr:v.addr||'',at:v.at||''})});
   items.sort((a,b)=>String(a.n).localeCompare(String(b.n),'ar'));
   return {ok:true,items};
  }catch(e){return {ok:false,items:[],err:TPLE(e)}}
 },
 async put(c){
  try{
   if(!canEditPay())return {ok:false,err:'حفظ الشركات محتاج صلاحية تعديل على المرتبات أو حساب مدير'};
   if(!c||!c.id)return {ok:false,err:'الشركة من غير معرّف'};
   await setDoc(doc(db,'hr_co',c.id),{n:c.n||'',own:c.own||'',cr:c.cr||'',addr:c.addr||'',at:c.at||new Date().toISOString(),by:(ME&&ME.uid)||''});
   uW(1);return {ok:true,id:c.id};
  }catch(e){return {ok:false,err:TPLE(e)}}
 },
 async del(id){
  try{
   if(!canDelPay())return {ok:false,err:'حذف الشركات محتاج صلاحية مرتبات كاملة أو حساب مدير'};
   await deleteDoc(doc(db,'hr_co',id));uD(1);return {ok:true};
  }catch(e){return {ok:false,err:TPLE(e)}}
 }
};
window.hrAttCount=async function(){try{const c=await getCountFromServer(collection(db,'hr_att'));return c.data().count}catch(e){return -1}};
window.hrDelAtt=async function(ids){
 if(!ME)throw new Error('not-signed-in');
 const arr=(ids||[]).filter(Boolean);if(!arr.length)return 0;
 if(level('att')!=='full')throw new Error('no-permission');
 let n=0;
 for(let i=0;i<arr.length;i+=400){
  const b=writeBatch(db);arr.slice(i,i+400).forEach(id=>b.delete(doc(db,'hr_att',id)));
  await b.commit();n+=Math.min(400,arr.length-i);
 }
 return n};
window.hrForgetSnap=function(k,ids){(ids||[]).forEach(id=>{try{delete SNAP[k][id]}catch(e){}})};

/* ===== نماذج المستندات (doctpl.js): التخزين في مجموعة خاصة بالمرتبات =====
   hr_tpl/<id>       = بيانات النموذج (الاسم/النوع/الخانات/المواضع/عدد الأجزاء)
   hr_tpl/<id>/d/<i> = محتوى القالب (data URL) والصور، مقسم أجزاء أقل من ٦٠٠ ألف حرف
   القراءة والكتابة محكومة بموديول payroll في قواعد Firestore، مش بصلاحية الإعدادات العامة.
   لا يمس أي سجل موظف أو مرتب، ولا يشارك في push() بتاع المزامنة. */
const TCH=450000;
const tMeta=id=>doc(db,'hr_tpl',id);
const tPart=(id,i)=>doc(db,'hr_tpl',id,'d',String(i));
// رسالة واضحة لو قواعد Firestore لسه مش منشورة
// يمسح النسخة القديمة من settings (لو موجودة). بيرجع false لو مش قادر (صلاحية)، من غير ما يرمي
async function tplLegacyClean(id){
 try{const lm=await getDoc(doc(db,'settings','tpl_'+id));
  if(!lm.exists())return true;
  const lch=Math.max(0,+(lm.data()||{}).ch||0),lb=writeBatch(db);
  for(let i=0;i<lch;i++)lb.delete(doc(db,'settings','tpl_'+id+'_d'+i));
  lb.delete(doc(db,'settings','tpl_'+id));await lb.commit();uD(1+lch);
  return true;
 }catch(e){return false}}
function TPLE(e){
 const c=(e&&e.code)||'';
 if(c==='permission-denied')return 'التخزين الجديد للنماذج (hr_tpl) لسه محتاج تحديث قواعد Firestore — مش منشور لحد الآن';
 return (e&&(e.code||e.message))||String(e)}
window.TPLIO={
 async list(){
  try{
   const s=await getDocs(collection(db,'hr_tpl'));uR(s);
   const items=[];
   s.forEach(d=>{const v=d.data()||{};if(!v.tpl)return;
    items.push({id:d.id,n:v.n||'',k:v.k||'docx',dt:v.dt||'other',nm:+v.nm||0,or:v.or||'p',div:+v.div||0,f:v.f||[],pos:v.pos||[],tbl:v.tbl||null,fx:v.fx||{},pg:v.pg||0,at:v.at||'',size:v.size||0})});
   // نماذج قديمة اتحفظت في settings قبل نقل التخزين — تتقرا للعرض/الفتح بس، والحفظ بيروح للمجموعة الجديدة
   try{const o=await getDocs(collection(db,'settings'));uR(o);
    o.forEach(d=>{const id=d.id||'';if(id.indexOf('tpl_')!==0)return;if(/^tpl_.+_d\d+$/.test(id))return;
     const k=id.slice(4);if(items.some(x=>x.id===k))return;
     const v=d.data()||{};if(!v.tpl)return;
     items.push({id:k,n:v.n||'',k:v.k||'docx',dt:v.dt||'other',nm:+v.nm||0,or:v.or||'p',div:+v.div||0,f:v.f||[],pos:v.pos||[],tbl:v.tbl||null,fx:v.fx||{},pg:v.pg||0,at:v.at||'',size:v.size||0,legacy:1})});
   }catch(e){}
   items.sort((a,b)=>String(b.at).localeCompare(String(a.at)));
   return {ok:true,items};
  }catch(e){return {ok:false,items:[],err:TPLE(e)}}
 },
 async get(id){
  try{
   const one={metadata:{fromCache:false},size:1};
   let m=await getDoc(tMeta(id));uR(one,true);
   let leg=null;
   if(!m.exists()){ // نموذج قديم في settings
    try{const lm=await getDoc(doc(db,'settings','tpl_'+id));uR(one,true);
     if(lm.exists()){m=lm;leg=i=>doc(db,'settings','tpl_'+id+'_d'+i)}}catch(e){}
   }
   if(!m.exists())return {ok:false,err:'النموذج مش موجود على السحابة'};
   const v=m.data()||{},ch=Math.max(0,+v.ch||0),parts=[];
   for(let i=0;i<ch;i++){const p=await getDoc(leg?leg(i):tPart(id,i));uR(one,true);
    if(!p.exists())return {ok:false,err:'محتوى النموذج لسه بيتزامن، جرّب بعد لحظات'};
    parts.push(p.data().d||'')}
   let data='',pages=[];
   if(parts.length){try{const o=JSON.parse(parts.join(''));data=o.data||'';pages=o.pages||[]}catch(e){return {ok:false,err:'محتوى النموذج تالف'}}}
   return {ok:true,tpl:{id:id,n:v.n||'',k:v.k||'docx',dt:v.dt||'other',nm:+v.nm||0,or:v.or||'p',div:+v.div||0,f:v.f||[],pos:v.pos||[],tbl:v.tbl||null,cst:v.cst||{},fx:v.fx||{},pg:v.pg||0,data,pages}};
  }catch(e){return {ok:false,err:(e&&(e.code||e.message))||String(e)}}
 },
 async put(t){
  try{
   if(!canEditPay())return {ok:false,err:'حفظ النماذج محتاج صلاحية تعديل على المرتبات أو حساب مدير'};
   const payload=JSON.stringify({data:t.data||'',pages:t.pages||[]});
   const n=Math.max(1,Math.ceil(payload.length/TCH));
   let old=0;
   try{const m=await getDoc(tMeta(t.id));if(m.exists())old=Math.max(0,+m.data().ch||0)}catch(e){}
   for(let i=0;i<n;i+=400){const b=writeBatch(db);
    for(let j=i;j<Math.min(n,i+400);j++)b.set(tPart(t.id,j),{d:payload.slice(j*TCH,(j+1)*TCH)});
    await b.commit();uW(Math.min(n,i+400)-i)}
   const b2=writeBatch(db);
   b2.set(tMeta(t.id),{tpl:1,n:t.n,k:t.k,dt:t.dt||'other',nm:+t.nm||0,or:t.or||'p',div:+t.div||0,f:t.f||[],pos:t.pos||[],tbl:t.tbl||null,cst:t.cst||{},fx:t.fx||{},pg:t.pg||0,ch:n,size:payload.length,at:new Date().toISOString(),by:(ME&&ME.uid)||''});
   for(let i=n;i<old;i++)b2.delete(tPart(t.id,i));
   await b2.commit();uW(1);
   await tplLegacyClean(t.id); // لو كان متخزن قديم في settings، النسخة المكشوفة تتشال بعد الحفظ
   return {ok:true,id:t.id,chunks:n};
  }catch(e){return {ok:false,err:TPLE(e)}}
 },
 async del(id){
  try{
   if(!canDelPay())return {ok:false,err:'حذف النماذج محتاج صلاحية مرتبات كاملة أو حساب مدير'};
   let ch=0;
   try{const m=await getDoc(tMeta(id));if(m.exists())ch=Math.max(0,+m.data().ch||0)}catch(e){}
   const b=writeBatch(db);
   for(let i=0;i<ch;i++)b.delete(tPart(id,i));
   b.delete(tMeta(id));
   await b.commit();uD(1+ch);
   const lw=await tplLegacyClean(id);
   if(!lw)return {ok:true,warn:'اتمسح من التخزين الجديد، لكن النسخة القديمة في settings لسه موجودة'}
   return {ok:true};
  }catch(e){return {ok:false,err:(e&&(e.code||e.message))||String(e)}}
 }
};
