/* HR Talent Horizon v2.4: تسجيل حضور وانصراف الموظفين من الموبايل مع الموقع (جانب الـ HR) */
(function(){
const E=s=>esc(s),p2=n=>String(n).padStart(2,'0');
const CAI='Africa/Cairo';
const parts=ms=>{const o={};new Intl.DateTimeFormat('en-GB',{timeZone:CAI,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date(ms)).forEach(x=>o[x.type]=x.value);if(o.hour==='24')o.hour='00';return o};
const dOf=ms=>{const o=parts(ms);return o.year+'-'+o.month+'-'+o.day},tOf=ms=>{const o=parts(ms);return o.hour+':'+o.minute};
const km=(a,b,c,d)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(c-a),dn=r(d-b),h=Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const S=window._mob=window._mob||{from:null,to:null,rows:null,err:''};
const fmtD=d=>d;
function emp(id){return(D.emp||[]).find(e=>e.id===id)}
function sess(rows){/* يحوّل الأحداث لجلسات: دخول ثم خروج */
 const byE={};rows.slice().sort((a,b)=>a.ms-b.ms).forEach(r=>(byE[r.empId]=byE[r.empId]||[]).push(r));
 const out=[];Object.keys(byE).forEach(id=>{let open=null;byE[id].forEach(r=>{
  if(r.type==='in'){if(open)out.push(open);open={empId:id,date:dOf(r.ms),in:tOf(r.ms),out:'',ev:[r]}}
  else{if(open&&r.ms-open.ev[0].ms<20*36e5){open.out=tOf(r.ms);open.ev.push(r);out.push(open);open=null}else{out.push({empId:id,date:dOf(r.ms),in:'',out:tOf(r.ms),ev:[r]})}}});
  if(open)out.push(open)});return out}
window.mobLoad=async()=>{const f=$('#mbf').value,t=$('#mbt').value;S.from=f;S.to=t;S.rows=null;S.err='';mobDraw();
 try{S.rows=(await window.fbChk.load(f,t)).filter(r=>dOf(r.ms)>=f&&dOf(r.ms)<=t)}catch(e){S.err=e&&e.code==='permission-denied'?'ليس لديك صلاحية على الحضور، أو قواعد Firestore لسه ما اتحدّثتش (راجع ملف FIRESTORE_RULES.md).':String(e&&e.message||e)}mobDraw()};
window.mobImport=()=>{if(!S.rows)return;const ss=sess(S.rows);let add=0,upd=0,skip=0,nx=0;
 ss.forEach(s=>{const e=emp(s.empId);if(!e){nx++;return}
  if((!s.in||s.in==='00:00')&&(!s.out||s.out==='00:00')){nx++;return}
  const r=D.att.find(a=>a.emp===e.name&&a.date===s.date);
  if(!r){D.att.push({id:uid(),emp:e.name,date:s.date,shift:(typeof empShiftName==='function'&&empShiftName(e.name))||D.shifts[0].name,in:s.in,out:s.out,st:'حضور',src:'mobile'});add++}
  else if(r.st==='حضور'&&((!r.in&&s.in)||(!r.out&&s.out))){if(!r.in&&s.in)r.in=s.in;if(!r.out&&s.out)r.out=s.out;r.src=r.src||'mobile';upd++}
  else skip++});
 save();alert(`تم: ${add} يوم جديد، ${upd} يوم اتكمّل، ${skip} متخطّى (مسجل قبل كده بشكل مختلف)`+(nx?`\n${nx} تسجيل لموظف غير موجود في الشؤون`:''));render()};
window.mobDel=async id=>{if(!confirm('حذف هذا التسجيل؟'))return;try{await window.fbChk.del(id);S.rows=S.rows.filter(r=>r.id!==id);mobDraw()}catch(e){alert('تعذر الحذف: '+(e.code==='permission-denied'?'ليس لديك صلاحية':e.message))}};
window.mobSite=m=>{D.cfg=D.cfg||{};if(m==='clr'){delete D.cfg.site;save();mobDraw();return}
 if(!navigator.geolocation){alert('الموقع غير متاح');return}
 navigator.geolocation.getCurrentPosition(g=>{D.cfg.site={name:prompt('اسم المكان','مقر الشركة')||'مقر الشركة',lat:+g.coords.latitude.toFixed(6),lng:+g.coords.longitude.toFixed(6)};save();mobDraw()},e=>alert('تعذر تحديد موقعك: '+e.message),{enableHighAccuracy:true,timeout:20000})};
function flags(r,prev){const f=[];if(r.acc>150)f.push('دقة ضعيفة ('+Math.round(r.acc)+' م)');if(r.ct&&Math.abs(r.ct-r.ms)>5*6e4)f.push('ساعة الجهاز مختلفة');if(prev&&prev.lat.toFixed(5)===r.lat.toFixed(5)&&prev.lng.toFixed(5)===r.lng.toFixed(5))f.push('نفس الإحداثيات بالظبط');return f}
function mobDraw(){const el=document.getElementById('mobbox');if(!el)return;const site=(D.cfg||{}).site;
 let body;if(S.err)body=`<p class="mut" style="color:#c0392b">${E(S.err)}</p>`;else if(!S.rows)body='<p class="mut">جارٍ التحميل...</p>';else{
  const last={},rows=S.rows.slice().sort((a,b)=>a.ms-b.ms);
  const tr=rows.map(r=>{const e=emp(r.empId),pr=last[r.empId];last[r.empId]=r;const fl=flags(r,pr),dist=site?km(site.lat,site.lng,r.lat,r.lng):null,h=isHol(dOf(r.ms));
   return`<tr><td>${E(e?e.name:'؟ غير مرتبط')}</td><td>${r.type==='in'?'🟢 دخول':'🔴 خروج'}</td><td>${dOf(r.ms)} ${tOf(r.ms)}${h?' <span class="tag">عطلة رسمية</span>':''}</td><td><a target="_blank" rel="noopener" href="https://www.google.com/maps?q=${r.lat},${r.lng}">📍 الخريطة</a></td><td>${Math.round(r.acc)} م</td><td>${dist==null?'-':dist<1?Math.round(dist*1000)+' م':dist.toFixed(1)+' كم'}</td><td>${fl.map(x=>`<span class="tag b">${E(x)}</span>`).join(' ')||'-'}</td><td class="noprint"><button class="btn s r" onclick="mobDel('${r.id}')">حذف</button></td></tr>`}).reverse().join('');
  body=`<div class="tw"><table><tr><th>الموظف</th><th>النوع</th><th>الوقت (توقيت القاهرة)</th><th>الموقع</th><th>الدقة</th><th>البعد عن ${site?E(site.name):'مقر الشركة'}</th><th>تنبيهات</th><th></th></tr>${tr||'<tr><td colspan="8" class="mut">لا توجد تسجيلات في الفترة دي.</td></tr>'}</table></div><div class="noprint" style="margin-top:10px"><button class="btn" onclick="mobImport()" ${rows.length?'':'disabled'}>اعتماد في سجل الحضور (${sess(rows).length} يوم)</button></div>`}
 el.innerHTML=`<h3>تسجيلات الموبايل (حضور من خارج الشركة)</h3><p class="mut">الوقت بيتسجّل من سيرفر Firebase (مش من ساعة موبايل الموظف). الموقع بيجي من GPS الموبايل نفسه. التطبيق مبيقدرش يكتشف تطبيقات تزييف الموقع، فالتنبيهات هنا مؤشرات بس: دقة ضعيفة، ساعة الجهاز مختلفة، أو نفس الإحداثيات بالظبط مرتين ورا بعض. «اعتماد» بينقل أول دخول وآخر خروج لكل يوم إلى سجل الحضور، ومبيغيّرش يوم مسجل قبل كده كغياب أو إذن. لو اليوم عطلة رسمية بيتسجل حضور عادي.</p>
 <div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin-bottom:10px"><label>من<input type="date" id="mbf" value="${S.from}"></label><label>إلى<input type="date" id="mbt" value="${S.to}"></label><button class="btn" onclick="mobLoad()">عرض</button><span class="mut">موقع الشركة: ${site?E(site.name)+' ('+site.lat+', '+site.lng+')':'غير محدد'}</span><button class="btn s g" onclick="mobSite()">تحديد موقعي الحالي كموقع الشركة</button>${site?'<button class="btn s g" onclick="mobSite(\'clr\')">مسح</button>':''}</div>`+body}
const oa=attExtra;
attExtra=function(){oa();if(!window.fbChk)return;
 const bar=$('#main').querySelector('h2').nextElementSibling;if(bar)bar.insertAdjacentHTML('beforeend',` <button class="btn ${window._at==='mob'?'':'g'}" onclick="_at='mob';render()">تسجيلات الموبايل</button>`);
 if(window._at==='mob'){if(!S.from){S.to=dOf(Date.now());S.from=S.to}$('#main').insertAdjacentHTML('beforeend','<div class="box" id="mobbox"></div>');mobDraw();if(S.rows===null&&!S.err)mobLoad()}};
})();
