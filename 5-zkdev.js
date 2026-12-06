/* HR Talent Horizon v2.6: ربط جهاز البصمة بالبرنامج (أجهزة، اتصال، تحميل السجلات) + قوالب فاضية */
(function(){
const E=s=>esc(s);
const Z=window._zk=window._zk||{msg:'',busy:false};
const cfg=()=>{D.cfg=D.cfg||{};D.cfg.zk=D.cfg.zk||{bridge:'http://127.0.0.1:8088',token:'',devices:[]};if(!Array.isArray(D.cfg.zk.devices))D.cfg.zk.devices=[];return D.cfg.zk};
const BR=()=>String(cfg().bridge||'http://127.0.0.1:8088').replace(/\/+$/,'');
const p2=n=>String(n).padStart(2,'0');
/* الأجهزة اللي بتتسجل تلقائيًا أول مرة (البصمة الأولى والتانية) */
const DEFD=[{name:'الجهاز الأول',ip:'192.168.1.194'},{name:'الجهاز الثاني',ip:'192.168.1.193'}];
function seed(){const z=cfg();if(z.seeded)return false;z.seeded=true;
 DEFD.forEach(d=>{if(!z.devices.some(x=>String(x.ip||'').trim()===d.ip))z.devices.push({id:uid(),name:d.name,ip:d.ip,port:4370,key:0,place:''})});return true}

/* ===== قوالب فاضية للرفع ===== */
const dl=async(name,aoa,sheets)=>{if(typeof XLSX==='undefined'){alert('مكتبة Excel مش محمّلة، اتأكد من الإنترنت');return}
 const wb=XLSX.utils.book_new();(sheets||[[name,aoa]]).forEach(([n,a,ws])=>XLSX.utils.book_append_sheet(wb,ws||XLSX.utils.aoa_to_sheet(a),n));wb.Workbook={Views:[{RTL:true}]};
 try{const h=await window.claude.use('xlsx');await h.save({filename:name+'.xlsx',data:new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})])})}catch(e){if(e&&e.code!=='declined')alert('تعذر حفظ الملف: '+(e&&e.message||e))}};
window.tplPay=()=>{const H=(typeof PAY_TPL!=='undefined'?PAY_TPL:['رقم الوظيفي','رقم البصمة','الاسم','الوظيفة','القسم','تاريخ التعيين','الراتب التأميني','البدلات','الحافز','الأجر الشامل','استقطاع تأمين طبي خاص','استقطاع تأمين الأسرة','بدل الانتقال']);
 /* أول ٣ صفوف بأسماء موظفين موجودين عندك كدليل، والأجر الشامل فيهم بمعادلة = التأميني + البدلات + الحافز
    (حروف الأعمدة بتتحسب من ترتيب العناوين، فلو الأعمدة اتغيّرت المعادلة بتفضل صح) */
 const L=n=>String.fromCharCode(65+n),C=l=>L(H.indexOf(l)),col=l=>H.indexOf(l)<0?'':C(l);
 const formula=i=>'='+col('الراتب التأميني')+(i+2)+'+'+col('البدلات')+(i+2)+'+'+col('الحافز')+(i+2);
 const val=(e,i)=>({'رقم الوظيفي':e.code||'','رقم البصمة':e.fp||'','الاسم':e.name||'','الوظيفة':e.title||'','القسم':e.dept||'','تاريخ التعيين':e.start||'','الأجر الشامل':formula(i)});
 const rows=[H,...(D.emp||[]).slice(0,3).map((e,i)=>{const v=val(e,i);return H.map(h=>v[h]===undefined?'':v[h])})];
 /* الأجر الشامل لازم يطلع معادلة إكسل حقيقية (لو سبناها نص بيبدأ بـ = الإكسل بيعرضها نص) */
 const wsPay=XLSX.utils.aoa_to_sheet(rows),ciG=H.indexOf('الأجر الشامل');
 if(ciG>=0)for(let i=1;i<rows.length;i++){const a=XLSX.utils.encode_cell({r:i,c:ciG}),c=wsPay[a];
  if(c&&typeof c.v==='string'&&c.v.charAt(0)==='=')wsPay[a]={t:'n',f:c.v.slice(1),v:0}}
 dl('قالب-المرتبات',rows,[['المرتبات',rows,wsPay],['تعليمات',[
  ['املأ صفاً لكل موظف ولا تغيّر عناوين الصف الأول'],
  ['الموظف بيتحدد برقم الوظيفي أو رقم البصمة أو الاسم، ولازم يكون مسجل في شؤون العاملين'],
  ['تاريخ التعيين بصيغة 2024-01-21 أو 21/1/2024 — لو الخانة فاضية التاريخ المسجل في النظام بيفضل زي ما هو'],
  ['الأجر الشامل = الراتب التأميني + البدلات + الحافز، والبرنامج بيحسبه لوحده (الخانة دي للعرض)'],
  ['بدل الانتقال مش داخل الأجر الشامل، وبيضاف على الصافي مباشرة'],
  ['الصافي = الأجر الشامل + الإضافي + بدل الانتقال − (استقطاع تأمين طبي خاص + استقطاع تأمين الأسرة + باقي الاستقطاعات)'],
  ['الأعمدة اللي بتتحدّث في النظام: تاريخ التعيين، الراتب التأميني، البدلات، الحافز، استقطاع تأمين طبي خاص، استقطاع تأمين الأسرة، بدل الانتقال'],
  ['الوظيفة والقسم للعرض بس — لتغييرهم استخدم شؤون العاملين أو ملف الموظفين'],
  ['الخانات الفاضية تفضل زي ما هي في النظام'],
  ['ارفع الملف من زر «رفع القالب المتملي» في صفحة المرتبات']]]])};
window.tplAttOnly=()=>{const H=['رقم البصمة','الاسم','التاريخ','الدخول','الخروج','الحالة'],rows=[H,['','',today,'','','حضور']];
 dl('قالب-الحضور',rows,[['الحضور',rows],['تعليمات',[['صف لكل موظف في كل يوم'],['التاريخ بصيغة 2026-12-05 والدخول والخروج بصيغة 08:00'],['الحالة: حضور / غياب / إذن / مأمورية / راحة'],['ارفع الملف من صفحة الحضور والانصراف']]]])};

/* ===== الجسر ===== */
function call(path,body,ms){return new Promise(res=>{
 const c=new AbortController(),t=setTimeout(()=>{c.abort()},ms||6000);
 fetch(BR()+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','X-Pairing':String(cfg().token||'')},body:body?JSON.stringify(body):undefined,signal:c.signal})
  .then(r=>r.json().then(j=>{clearTimeout(t);res(Object.assign({ok:r.ok,status:r.status},j))}).catch(()=>{clearTimeout(t);res({ok:false,status:r.status,error:r.status===401?'كود الربط غلط أو ناقص':'رد غير مفهوم من الجسر'})}))
  .catch(e=>{clearTimeout(t);res({ok:false,error:e&&e.name==='AbortError'?'انتهت مدة الانتظار':(e&&e.message)||'تعذر الوصول للجسر'})})})}
window.zkBridge=async function(){Z.busy=true;Z.msg='جارٍ اختبار الجسر...';draw();
 const r=await call('/status');Z.busy=false;
 Z.msg=r.ok?('✅ الجسر شغال'+(r.version?' · إصدار '+r.version:'')+(r.demo?' · وضع تجريبي (بيانات وهمية)':'')):(r.status===401?'❌ كود الربط غلط أو ناقص. الكود بيظهر في شاشة الجسر أول ما تشغّله.':'❌ الجسر مش شغال على '+BR()+' — شغّله على كمبيوتر في نفس شبكة الجهاز (الخطوات تحت)');
 draw()};
window.zkSetBridge=function(v){cfg().bridge=String(v||'').trim();save();draw()};
window.zkSetToken=function(v){cfg().token=String(v||'').trim();save();draw()};
window.zkTest=async function(id){const d=dev(id);if(!d)return;Z.busy=true;Z.msg='جارٍ اختبار الاتصال بـ '+d.name+'...';draw();
 const r=await call('/test',{ip:d.ip,port:+d.port||4370,key:String(d.key||0)});Z.busy=false;
 d.st={ok:!!r.ok,msg:r.ok?('متصل'+(r.model?' · '+r.model:'')+(r.serial?' · '+r.serial:'')):('تعذر الاتصال: '+(r.error||'')),at:new Date().toLocaleString('ar-EG')};
 Z.msg=r.ok?('✅ '+d.name+': '+d.st.msg):('❌ '+d.name+': '+d.st.msg);save();draw()};
window.zkPull=async function(id){const d=dev(id);if(!d)return;Z.busy=true;Z.msg='جارٍ تحميل السجلات من '+d.name+'...';draw();
 const r=await call('/logs',{ip:d.ip,port:+d.port||4370,key:String(d.key||0)},60000);Z.busy=false;
 if(!r.ok||!Array.isArray(r.records)){Z.msg='❌ تعذر تحميل السجلات: '+(r.error||'مفيش رد');draw();return}
 const rows=[];r.records.forEach(x=>{const m=String(x.time||'').match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})[ T](\d{1,2}):(\d{2})/);if(!m)return;
  rows.push({pin:String(x.pin==null?'':x.pin).trim(),name:String(x.name||'').trim(),date:m[1]+'-'+p2(m[2])+'-'+p2(m[3]),time:p2(m[4])+':'+m[5]})});
 d.last=Date.now();d.lastN=rows.length;save();
 if(window.devIngest){window.devIngest(rows,'جهاز: '+d.name);Z.msg=''}else{Z.msg='مفيش سجلات مقروءة';draw()}};
window.zkUsers=async function(id){const d=dev(id);if(!d)return;Z.busy=true;Z.msg='جارٍ تحميل أرقام البصمة من '+d.name+'...';draw();
 const r=await call('/users',{ip:d.ip,port:+d.port||4370,key:String(d.key||0)},60000);Z.busy=false;
 if(!r.ok||!Array.isArray(r.users)){Z.msg='❌ تعذر تحميل القائمة: '+(r.error||'مفيش رد');draw();return}
 let set=0,miss=[];r.users.forEach(u=>{const pin=String(u.pin==null?'':u.pin).trim(),nm=String(u.name||'').trim();if(!pin)return;
  const e=(D.emp||[]).find(x=>String(x.fp||'').trim()===pin)||(nm&&(D.emp||[]).find(x=>nz(x.name)===nz(nm)));
  if(e&&!String(e.fp||'').trim()){e.fp=pin;set++}else if(!e&&nm)miss.push(nm+' ('+pin+')')});
 if(set)save();Z.msg='تم: '+set+' موظف اتسجل له رقم بصمة'+(miss.length?' · مش لاقي موظف لـ '+miss.slice(0,6).join('، '):'');draw()};

/* ===== ملف التشغيل لويندوز ===== */
window.zkLauncher=async function(){
 Z.msg='جارٍ تجهيز ملف التشغيل...';draw();
 try{
  const r=await fetch('./bridge/start-bridge.bat',{cache:'no-store'});
  if(!r.ok)throw new Error('HTTP '+r.status);
  /* ويندوز محتاج نهايات سطور CRLF، والملف في المستودع مخزّن LF */
  const txt=(await r.text()).replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/\n/g,'\r\n');
  const u=URL.createObjectURL(new Blob([txt],{type:'application/octet-stream'}));
  const a=document.createElement('a');a.href=u;a.download='تشغيل-الجسر.bat';document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);
  Z.msg='✅ نزّل ملف «تشغيل-الجسر.bat». انقله لكمبيوتر المكتب (اللي في نفس شبكة الأجهزة) وشغّله بدبل كليك.';
 }catch(e){Z.msg='❌ تعذر تنزيل ملف التشغيل ('+((e&&e.message)||'')+'). حمّله من صفحة المستودع: bridge/start-bridge.bat'}
 draw()};

/* ===== الأجهزة ===== */
const dev=id=>(cfg().devices||[]).find(x=>x.id===id);
const F=[['name','اسم الجهاز'],['ip','عنوان IP'],['port','البورت','num'],['key','مفتاح الاتصال (Comm Key)','num'],['place','المكان']];
window.zkAdd=()=>editForm('جهاز بصمة جديد',F,{name:'جهاز البصمة',ip:'192.168.1.201',port:4370,key:0,place:''},v=>{
 if(!v.name.trim()||!v.ip.trim()){alert('الاسم وعنوان IP مطلوبين');return}
 cfg().devices.push({id:uid(),name:v.name.trim(),ip:v.ip.trim(),port:+v.port||4370,key:+v.key||0,place:v.place||''});save();render()},()=>render());
window.zkEdit=id=>{const d=dev(id);if(!d)return;editForm('تعديل جهاز',F,d,v=>{Object.assign(d,{name:v.name.trim(),ip:v.ip.trim(),port:+v.port||4370,key:+v.key||0,place:v.place||''});save();render()},()=>render())};
window.zkDel=id=>{if(!confirm('حذف الجهاز من القائمة؟'))return;D.cfg.zk.devices=cfg().devices.filter(x=>x.id!==id);save();render()};

/* ===== الواجهة ===== */
function ui(){
 const c=cfg(),L=c.devices;
 let h=`<h3>🔗 ربط جهاز البصمة بالبرنامج</h3>
 <p class="mut">هنا بتسجّل أجهزة البصمة اللي عندك، وتختبر الاتصال، وتحمّل السجلات أو أرقام البصمة مباشرة.</p>
 <div class="al"><b>قبل ما تبدأ:</b> المتصفح لوحده ما يقدرش يفتح اتصال مباشر مع الجهاز (بروتوكول ZKTeco على بورت 4370). عشان أزرار «اختبار الاتصال» و«تحميل السجلات» تشتغل، لازم يكون شغّال <b>جسر صغير</b> على كمبيوتر في نفس شبكة الجهاز (خطواته تحت). لو مش عندك جسر، الطريق الشغال دلوقتي هو تاب <b>«ملف جهاز البصمة»</b>: تطلّع الملف من الفلاشة أو من ZKTime وترفعه.<br><b>مهم:</b> الكمبيوتر اللي عليه الجسر لازم يكون <b>على نفس شبكة الأجهزة</b> (<b dir="ltr">192.168.1.194</b> و<b dir="ltr">192.168.1.193</b>)، والمتصفح على أي جهاز تاني — حتى من بره الشبكة — مش هيقدر يوصل للعناوين دي، فالجسر لازم يشتغل جوه الشبكة.</div>
 <div class="box" style="box-shadow:none;background:var(--bg)">
  <label style="max-width:100%">عنوان الجسر<input value="${E(c.bridge||'')}" onchange="zkSetBridge(this.value)" style="max-width:420px;direction:ltr"></label>
  <label style="max-width:100%;margin-top:8px">كود الربط (بيظهر في شاشة الجسر)<input value="${E(c.token||'')}" onchange="zkSetToken(this.value)" style="max-width:420px;direction:ltr" autocomplete="off" spellcheck="false"></label>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" onclick="zkBridge()" ${Z.busy?'disabled':''}>اختبار الجسر</button><button class="btn g" onclick="zkLauncher()">⬇ ملف التشغيل (ويندوز)</button><button class="btn g" onclick="tplAttOnly()">⬇ قالب حضور فاضي</button><button class="btn g" onclick="tplPay()">⬇ قالب مرتبات فاضي</button></div>
  ${Z.msg?`<p style="margin:8px 0 0;font-weight:700">${E(Z.msg)}</p>`:''}
  <p class="mut" style="margin-bottom:0"><b>طريقة التشغيل (مرة واحدة):</b> <b>1)</b> اضغط «⬇ ملف التشغيل (ويندوز)» فوق — هينزل ملف اسمه <b>تشغيل-الجسر.bat</b>. <b>2)</b> انقله على كمبيوتر المكتب اللي في نفس شبكة الأجهزة وشغّله بدبل كليك. الملف لوحده بيثبّت Python لو مش موجود، ويثبّت مكتبة pyzk، وينزّل الجسر، ويشغّله — من غير أي أوامر تتكتب. <b>3)</b> أول ما يشتغل هتلاقي في شاشته سطر <b>كود الربط</b> — انسخه وحطه فوق في خانة «كود الربط» واضغط «اختبار الجسر». سيب شاشة الجسر مفتوحة وقت التحميل. الجسر بيسمع على <b>127.0.0.1 فقط</b> (الكمبيوتر نفسه)، والبرنامج بس هو اللي مسموح له يكلمه.</p>
 </div>`;
 h+=`<div class="top"><h3 style="margin:0">أجهزة البصمة (${L.length})</h3><button class="btn s" onclick="zkAdd()">+ جهاز جديد</button></div>`;
 h+=`<div class="tw"><table><tr><th>الجهاز</th><th>العنوان</th><th>المكان</th><th>آخر حالة</th><th class="noprint">إجراءات</th></tr>`;
 h+=L.map(d=>{const st=d.st||{};return`<tr><td><b>${E(d.name)}</b>${d.port&&+d.port!==4370?`<div class="mut" style="font-size:12px">بورت ${+d.port}</div>`:''}</td><td dir="ltr">${E(d.ip)}:${+d.port||4370}</td><td>${E(d.place||'-')}</td><td>${st.at?`<span class="tag ${st.ok?'':'b'}">${E(st.ok?'متصل':'تعذر')}</span><div class="mut" style="font-size:12px">${E(st.msg||'')}<br>${E(st.at)}</div>`:'<span class="tag w">لم يُختبر</span>'}${d.lastN!=null?`<div class="mut" style="font-size:12px">آخر تحميل: ${d.lastN} بصمة</div>`:''}</td><td class="noprint"><button class="btn s g" onclick="zkTest('${d.id}')">اختبار</button><button class="btn s" onclick="zkPull('${d.id}')">تحميل السجلات</button><button class="btn s g" onclick="zkUsers('${d.id}')">أرقام البصمة</button><button class="btn s g" onclick="zkEdit('${d.id}')">تعديل</button><button class="btn s r" onclick="zkDel('${d.id}')">حذف</button></td></tr>`}).join('')||'<tr><td colspan="5" class="mut">مفيش أجهزة مسجلة. اضغط «+ جهاز جديد» واكتب IP الجهاز (تلاقيه في قائمة الجهاز: Menu ← Comm ← Ethernet).</td></tr>';
 h+=`</table></div>
 <p class="mut">البورت الافتراضي لأجهزة ZKTeco هو <b>4370</b>، ومفتاح الاتصال غالبًا <b>0</b> إلا لو غيّرته في إعدادات الجهاز. السجلات اللي بتتحمّل من الجهاز بتدخل نفس شاشة المعاينة قبل الاعتماد في تاب «ملف جهاز البصمة».</p>`;
 return h}
function draw(){const el=document.getElementById('zkbox');if(el)el.innerHTML=ui()}

/* ===== تاب في قسم الحضور ===== */
const oa=attExtra;
attExtra=function(){
 oa();
 const bar=$('#main').querySelector('h2');
 if(bar&&bar.nextElementSibling)bar.nextElementSibling.insertAdjacentHTML('beforeend',` <button class="btn ${window._at==='zk'?'':'g'}" onclick="_at='zk';render()">ربط جهاز البصمة</button>`);
 if(window._at==='zk'){$('#main').insertAdjacentHTML('beforeend','<div class="box" id="zkbox"></div>');if(seed())save();draw()}};

/* ===== قالب المرتبات في صفحة المرتبات ===== */
const op=window.payroll;
if(op&&!op._zk){const w=function(){const r=op.apply(this,arguments);
 const m=document.getElementById('main');
 if(m&&!document.getElementById('paytpl'))m.insertAdjacentHTML('afterbegin',`<div class="box noprint" id="paytpl"><div class="top"><h3>قالب المرتبات الفاضي</h3><span><button class="btn s g" onclick="tplPay()">⬇ تنزيل القالب</button> <label class="btn s" style="flex-direction:row;cursor:pointer;display:inline-flex">⬆ رفع القالب المتملي<input type="file" hidden accept=".xlsx,.xls" onchange="tplUp(this)"></label></span></div><p class="mut" style="margin-bottom:0">نزّل القالب، املأ تاريخ التعيين والراتب التأميني والبدلات والحافز واستقطاع تأمين طبي خاص واستقطاع تأمين الأسرة وبدل الانتقال لكل موظف (الموظف بيتحدد برقم الوظيفي أو البصمة أو الاسم)، وارفع الملف. الأجر الشامل = التأميني + البدلات + الحافز، والصافي = الأجر الشامل + الإضافي + بدل الانتقال − الاستقطاعات. الأعمدة الفاضية بتفضل زي ما هي.</p></div>`);
 return r};w._zk=1;window.payroll=w}

/* ملاحظة: تسجيل الأجهزة بيحصل أول ما يفتح تاب «ربط جهاز البصمة» (في attExtra فوق)،
   مش عند تحميل الصفحة — عشان ما نكتبش الإعدادات قبل ما بيانات المستخدم توصل من السحابة. */
})();
