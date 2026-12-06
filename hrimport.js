/* HR Talent Horizon v2.8.0 — شاشة الاستيراد والتنظيم (hrimport.js)
   بتقرأ ملف الموظفين وملف المسير، تعرض معاينة كاملة، وبعد التأكيد بتحفظ
   في قاعدة بيانات البرنامج بتاعتك (Firestore) — مفيش أي رفع لخارج البرنامج. */
(function(){
'use strict';
const q=s=>document.querySelector(s);
const es=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nz=s=>String(s||'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
const nf=n=>(+n||0).toLocaleString('en-US');
const ar=n=>String(+n||0).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const S=window._imp=window._imp||{m:null,p:null,res:null,mo:null,clean:false,cleanEmp:false,busy:false};
/* البيانات بتتقرا من APP لأن D مش على window */
const DD=()=>{try{return (window.APP&&window.APP.D)?window.APP.D():(window.D||{emp:[],dept:[],pyi:{},chair:{}})}catch(e){return {emp:[],dept:[],pyi:{},chair:{}}}};

function monthNow(){const t=window.today||new Date().toISOString().slice(0,10);return t.slice(0,7)}

/* ================= الشاشة ================= */
window.importV=function(){
 const R=S.res;
 q('#main').innerHTML=`<div class="top"><h2>استيراد وتنظيم البيانات</h2></div>
 <div class="box noprint">
  <h3>١ — اختار الملفين</h3>
  <p class="mut">اختار ملف بيانات الموظفين وملف مسير المرتبات مع بعض. البرنامج بيقرأهم، يطابق كل موظف بالكود (كود البصمة = كود العامل) وبعدين بالاسم، ويعرض لك معاينة كاملة قبل أي حفظ. مفيش أي حاجة بتترفع بره البرنامج.</p>
  <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end">
   <label>شهر المسير<input type="month" id="imo" value="${S.mo||monthNow()}"></label>
   <label>الملفات (xlsx)<input type="file" id="ifile" accept=".xlsx,.xls,.csv" multiple></label>
  </div>
  <p id="imsg" class="mut">${S.busy?'جارٍ القراءة والتحليل...':(R?'تمت القراءة. راجع المعاينة تحت.':'لسه مفيش ملفات مقروءة.')}</p>
  ${R?'<button class="btn g" onclick="window._imp.res=null;window._imp.m=null;window._imp.p=null;importV()">إلغاء المعاينة والبدء من جديد</button>':''}
 </div>`+(R?preview(R):'');
 const fi=q('#ifile'); if(fi)fi.onchange=e=>readFiles(e.target.files);
 const mo=q('#imo'); if(mo)mo.onchange=e=>{S.mo=e.target.value};
 if(R)bindApply();
}

/* ================= قراءة الملفات ================= */
async function readFiles(files){
 if(!files||!files.length)return;
 const H=window.HRIMP;
 if(!H){alert('ملف الاستيراد لم يتم تحميله. حدّث الصفحة وجرّب تاني.');return}
 S.busy=true;S.res=null;importV();
 try{
  for(const f of files){
   const r=await H.readFile(f);
   if(r.kind==='master')S.m=r; else S.p=r;
  }
  if(!S.m&&!S.p)throw new Error('مفيش ملف مقروء');
  if(!S.m)alert('مفيش ملف بيانات موظفين في اللي اخترته. هكمّل بالمسير بس.');
  if(!S.p)alert('مفيش ملف مسير مرتبات في اللي اخترته. هكمّل ببيانات الموظفين بس.');
  S.res=H.build(S.m?S.m.rows:[],S.p?S.p.rows:[]);
 }catch(e){S.busy=false;importV();alert(e&&e.message?e.message:'تعذر قراءة الملفات');return}
 S.busy=false;importV();
}

/* ================= حساب الفرق عن الموجود ================= */
function planFor(R){
 const idx={},put=(k,e)=>{if(k&&!idx[k])idx[k]=e};
 (DD().emp||[]).forEach(e=>{const fp=String(e.fp||'').trim(),cd=String(e.code||'').trim();
  if(fp)put('f:'+fp,e); if(cd)put('c:'+cd,e); put('n:'+nz(e.name),e)});
 let add=0,upd=0;const neu=[];
 R.emps.forEach(im=>{
  const fp=String(im.fp||'').trim(),cd=String(im.code||'').trim();
  const ex=(fp&&idx['f:'+fp])||(cd&&idx['c:'+cd])||idx['n:'+nz(im.name)];
  if(ex)upd++;else{add++;neu.push(im.name)}
 });
 const names=new Set(R.emps.map(e=>nz(e.name)));
 const extraEmp=(DD().emp||[]).filter(e=>!names.has(nz(e.name)));
 const dn=new Set(R.depts.map(d=>nz(d.name)));
 const extraDept=(DD().dept||[]).filter(d=>!dn.has(nz(d.name)));
 return {add,upd,neu,extraEmp,extraDept};
}

/* ================= المعاينة ================= */
function card(t,v,s){return`<div class="box" style="text-align:center;min-width:120px;flex:1"><div class="mut">${t}</div><div style="font-size:26px;font-weight:800">${v}</div>${s?`<div class="mut" style="font-size:12px">${s}</div>`:''}</div>`}
function preview(R){
 const t=R.stats,P=planFor(R);
 const lv={};R.emps.forEach(e=>{lv[e.lvlName]=(lv[e.lvlName]||0)+1});
 const byDept={};R.depts.forEach(d=>{byDept[d.id]=0});
 R.emps.forEach(e=>{const d=R.depts.find(x=>x.name===e.dept);if(d)byDept[d.id]++});
 const kids=id=>R.depts.filter(d=>d.par===id);
 const root=R.depts.filter(d=>!d.par);
 const node=(d,dep)=>`<li style="margin:4px 0"><b>${es(d.name)}</b> <span class="mut">(${ar(byDept[d.id]||0)} موظف${d.mgr?' · '+es(d.mgr):''}${d.title?' — '+es(d.title):''})</span>${kids(d.id).length?`<ul style="margin:4px 0 4px 18px;list-style:none;padding:0">${kids(d.id).map(c=>node(c,dep+1)).join('')}</ul>`:''}</li>`;
 const payOnly=R.emps.filter(e=>e.pstat==='على المسير'&&!e.fp);
 const buckets=Object.keys(t.buckets||{}).map(k=>`${k}: ${ar(t.buckets[k])}`).join(' · ');
 const warn=[];
 if(t.dupRows)warn.push(`اتدمج ${ar(t.dupRows)} صف مكرر في ملف الموظفين (نفس الكود واسم متشابه) — الشخص اتسجل مرة واحدة.`);
 if(t.fpClash)warn.push(`${ar(t.fpClash)} كود بصمة متكرر لاسمين مختلفين — اتسجلوا كأشخاص منفصلين، راجعهم في شؤون العاملين.`);
 if(t.payNew)warn.push(`${ar(t.payNew)} اسم في المسير مش موجود في ملف الموظفين — اتضافوا كموظفين جداد ببيانات المسير.`);
 if(P.extraEmp.length)warn.push(`${ar(P.extraEmp.length)} موظف موجود في البرنامج ومش في الملفين: ${P.extraEmp.slice(0,4).map(e=>es(e.name)).join('، ')}${P.extraEmp.length>4?'...':''}`);
 if(P.extraDept.length)warn.push(`${ar(P.extraDept.length)} عقدة في الهيكل الحالي مش في الملف: ${P.extraDept.slice(0,4).map(d=>es(d.name)).join('، ')}`);
 return`
 <div class="box"><h3>٢ — المعاينة</h3>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
   ${card('إجمالي الموظفين',ar(t.total),'هيتسجلوا في شؤون العاملين')}
   ${card('على المسير',ar(t.onPay),'بيتقاضوا')}
   ${card('مش على المسير',ar(t.offPay),buckets||'من غير مرتب في المسير')}
   ${card('إدارات وأقسام',ar(t.depts),'في الهيكل التنظيمي')}
   ${card('مستويات وظيفية',ar(t.levels),'من المسميات')}
  </div>
  <div class="tw"><table>
   <tr><th>الملف</th><th>الصفوف</th><th>بعد التنظيف</th><th>النتيجة</th></tr>
   <tr><td>بيانات الموظفين</td><td>${ar(t.masterRows)}</td><td>${ar(t.masterPersons)} شخص</td><td>${t.dupRows?ar(t.dupRows)+' صف مكرر اتدمج':'مفيش تكرار'}</td></tr>
   <tr><td>مسير المرتبات</td><td>${ar(t.payRows)}</td><td>${ar(t.payMatched)} اتطابقوا مع ملف الموظفين</td><td>${ar(t.payNew)} اسم جديد ضاف نفسه</td></tr>
  </table></div>
  <p class="mut">هيتحفظ في البرنامج: <b>${ar(P.add)}</b> موظف جديد و<b>${ar(P.upd)}</b> موظف موجود هيتحدّث. المسير هيتحفظ كـ«مسير الشهر» في تبويب المرتبات لشهر <b>${es(S.mo||monthNow())}</b>.</p>
  ${warn.length?`<div class="box" style="background:#c77a0014;border-color:#c77a00"><h3>ملاحظات لازم تعرفها</h3><ul style="margin:0;padding-inline-start:20px">${warn.map(w=>`<li>${w}</li>`).join('')}</ul></div>`:''}
 </div>
 <div class="box"><h3>الهيكل التنظيمي اللي هيتكوّن</h3><p class="mut">مبني من الإدارات والمسميات اللي في الملفين: ${es(R.chair.title)} ${es(R.chair.name)} فوق، وبعده القطاعات والإدارات والأقسام.</p><ul style="list-style:none;padding:0;margin:0">${root.map(d=>node(d,0)).join('')}</ul></div>
 <div class="box"><h3>توزيع المستويات</h3><div class="tw"><table><tr>${Object.keys(lv).map(k=>`<th>${es(k)}</th>`).join('')}</tr><tr>${Object.keys(lv).map(k=>`<td>${ar(lv[k])}</td>`).join('')}</tr></table></div></div>
 ${payOnly.length?`<div class="box"><h3>أسماء في المسير بس (${ar(payOnly.length)})</h3><p class="mut">${payOnly.map(e=>es(e.name)).join('، ')}</p></div>`:''}
 <div class="box noprint"><h3>٣ — التأكيد والحفظ</h3>
  <label style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" id="ich1" ${S.clean?'checked':''} onchange="window._imp.clean=this.checked" style="width:auto"> امسح العقد القديمة اللي مش في الملفين (${ar(P.extraDept.length)})</label>
  <label style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" id="ich2" ${S.cleanEmp?'checked':''} onchange="window._imp.cleanEmp=this.checked" style="width:auto"> امسح الموظفين القدام اللي مش في الملفين (${ar(P.extraEmp.length)}) — للبيانات التجريبية بس</label>
  <p><button class="btn" id="igo" onclick="impApply()" style="background:#1d8a4e">✔ حفظ في البرنامج</button></p>
  <p class="mut">الحفظ بيتعمل في حسابك انت، ومحدش بياخد نسخة من الملفات. تقدر ترجع لأي وقت من تبويب الإعدادات ← نسخة احتياطية.</p>
 </div>`;
}
function bindApply(){/* الأزرار بتستخدم onclick مباشر */}

/* ================= الحفظ ================= */
window.impApply=function(){
 const R=S.res;if(!R)return;
 const P=planFor(R);
 if(!confirm(`هيتحفظ ${P.add} موظف جديد، ويتحدّث ${P.upd} موظف موجود، ويتكوّن هيكل من ${R.depts.length} عقدة. متابعة؟`))return;
 const D=DD(),uidf=(typeof uid==='function'?uid:()=>'x'+Math.random().toString(36).slice(2,10));
 const mo=S.mo||monthNow();
 try{
  /* 1) الهيكل */
  const byName={};(D.dept||[]).forEach(d=>{byName[nz(d.name)]=d});
  const idMap={};
  R.depts.forEach(nd=>{
   const ex=byName[nz(nd.name)];
   if(ex){idMap[nd.id]=ex.id;ex.name=nd.name;ex.cap=nd.cap;ex.mgr=nd.mgr;ex.title=nd.title;ex.type=nd.type;ex.axis=nd.axis||'رأسي'}
   else{const o={id:uidf(),name:nd.name,cap:nd.cap,mgr:nd.mgr,title:nd.title,par:'',axis:nd.axis||'رأسي',type:nd.type};D.dept.push(o);byName[nz(nd.name)]=o;idMap[nd.id]=o.id}
  });
  R.depts.forEach(nd=>{const d=D.dept.find(x=>x.id===idMap[nd.id]);if(d)d.par=(nd.par&&idMap[nd.par])?idMap[nd.par]:''});
  if(S.clean){const keep=new Set(R.depts.map(d=>nz(d.name)));D.dept=D.dept.filter(d=>keep.has(nz(d.name)))}
  /* 2) الموظفين */
  const idx={},put=(k,e)=>{if(k&&!idx[k])idx[k]=e};
  D.emp.forEach(e=>{const fp=String(e.fp||'').trim(),cd=String(e.code||'').trim();
   if(fp)put('f:'+fp,e);if(cd)put('c:'+cd,e);put('n:'+nz(e.name),e)});
  const F=['code','fp','name','nid','insno','dept','title','mgr','birth','start','basic','allow','incent','med','ins','phone','addr','pstat','lvl','lvlName','xf'];
  let add=0,upd=0;
  R.emps.forEach(im=>{
   const fp=String(im.fp||'').trim(),cd=String(im.code||'').trim();
   const ex=(fp&&idx['f:'+fp])||(cd&&idx['c:'+cd])||idx['n:'+nz(im.name)];
   if(ex){
    F.forEach(k=>{const v=im[k];if(v!==''&&v!=null&&v!==undefined)ex[k]=v});
    ex.docs=Object.assign({},ex.docs||{},im.docs||{});
    if(!Array.isArray(ex.x))ex.x=[];
    upd++;
   }else{
    im.id=uidf();im.x=[];im.docs=im.docs||{};
    if(!im.type)im.type='دائم';
    D.emp.push(im);add++;
   }
  });
  if(S.cleanEmp){const keep=new Set(R.emps.map(e=>nz(e.name)));D.emp=D.emp.filter(e=>keep.has(nz(e.name)))}
  /* 3) المسير */
  if(R.pay){
   D.pyi=D.pyi||{};
   D.pyi[mo]={name:(S.p&&S.p.name)||'مسير المرتبات',h:R.pay.labels,r:R.pay.raw,kc:R.pay.kc,map:{}};
   window._mo=mo;
  }
  /* 4) رئيس مجلس الإدارة */
  if(R.chair&&R.chair.name)D.chair={title:R.chair.title,name:R.chair.name};
  if(typeof save==='function')save();
  S.res=null;S.m=null;S.p=null;
  q('#main').innerHTML=`<div class="box"><h3>تم الحفظ ✔</h3>
   <p>اتسجل <b>${ar(add)}</b> موظف جديد، واتحدّث <b>${ar(upd)}</b> موظف، والهيكل فيه <b>${ar(D.dept.length)}</b> عقدة${R.pay?'، والمسير اتحفظ لشهر <b>'+es(mo)+'</b>':''}.</p>
   <p class="mut">الحفظ بيتم في السحابة في الخلفية. لو النت قطع، البيانات محفوظة على الجهاز وهتترفع لما يرجع.</p>
   <p><button class="btn" onclick="go('emp')">فتح شؤون العاملين</button> <button class="btn g" onclick="go('dept')">الهيكل التنظيمي</button> <button class="btn g" onclick="cur='payroll';render()">المرتبات</button></p></div>`;
 }catch(e){alert('تعذر الحفظ: '+(e&&e.message||e))}
};

/* ================= بيانات إضافية في ملف الموظف ================= */
const _docsV=window.docsV;
if(typeof _docsV==='function')window.docsV=function(){
 const r=_docsV.apply(this,arguments);
 try{
  const e=(DD().emp||[]).find(x=>x.id===window._de);
  const xf=e&&e.xf;
  if(e&&Array.isArray(xf)&&xf.length){
   q('#main').insertAdjacentHTML('beforeend',`<div class="box"><h3>بيانات إضافية من ملف الموظفين (${ar(xf.length)})</h3><div class="tw"><table><tr><th>البيان</th><th>القيمة</th></tr>${xf.map(([k,v])=>`<tr><td>${es(k)}</td><td>${es(v)}</td></tr>`).join('')}</table></div><p class="mut">دي الأعمدة اللي في ملف الموظفين ومالهاش خانة في نموذج البرنامج — محفوظة زي ما هي وبتظهر هنا.</p></div>`);
  }
 }catch(err){}
 return r;
};
})();
