/* HR Talent Horizon v2.8.0 — استيراد بيانات الموظفين والمراتب (import.js)
   - يقرأ ملف الموظفين (بيانات_الموظفين) وملف مسير المرتبات ويعرض معاينة كاملة قبل أي حفظ.
   - يطابق الموظف بالكود (كود البصمة = كود العامل) ثم بالاسم، ويحدّث الموجود بدل ما يكرره.
   - يحوّل الأعمدة لحقول البرنامج، وأي عمود تاني بيتحفظ في «بيانات إضافية» جوه ملف الموظف.
   - يبني الهيكل التنظيمي من الإدارات والمسميات الفعلية (مش شجرة من عندنا).
   - المسير بيتحفظ كمسير الشهر في تبويب المرتبات.
   كل حاجة بتتحفظ في Firestore بتاع حسابك، مفيش أي رفع لخارج البرنامج. */
(function(){
'use strict';

/* ================= أدوات ================= */
const p2=n=>String(n).padStart(2,'0');
const S=s=>String(s==null?'':s);
const txt=v=>S(v).replace(/_x000d_/gi,' ').replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim();
const nk=v=>txt(v).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\w\u0600-\u06FF ]/g,' ').replace(/\s+/g,' ').trim();
const num=v=>{if(typeof v==='number')return isFinite(v)?v:0;const s=S(v).replace(/[^\d.\-]/g,'');const n=parseFloat(s);return isFinite(n)?n:0};
function dt(v){
 if(v==null||v==='')return '';
 if(v instanceof Date&&!isNaN(v))return v.getFullYear()+'-'+p2(v.getMonth()+1)+'-'+p2(v.getDate());
 const s=txt(v);
 let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/); if(m)return m[1]+'-'+m[2]+'-'+m[3];
 m=s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/); if(m)return m[3]+'-'+p2(m[2])+'-'+p2(m[1]);
 m=s.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/); if(m)return m[1]+'-'+p2(m[2])+'-'+p2(m[3]);
 return '';
}
const isTrue=v=>v===true||/^(true|1|نعم|yes|موجود)$/i.test(txt(v));

/* ================= الإدارات ================= */
const DEPT_ALIAS={
 'الادارة العليا':'الإدارة العليا','ادارين المصنع':'إدارة المصنع','الانتاج':'الإنتاج',
 'التركبيات':'التركيبات','مشرف تركيبات':'التركيبات','المشريات':'المشتريات',
 'الموراد البشرية':'الموارد البشرية','ادارة الموارد البشرية':'الموارد البشرية',
 'المالية':'الإدارة المالية','مالية':'الإدارة المالية','الادارة المالية':'الإدارة المالية',
 'مخازن':'المخازن','الهندسية':'الإدارة الهندسية',
 'التصميمات':'التصميمات والمشروعات','المشروعات':'التصميمات والمشروعات',
 'مكتب فني صناعي':'المكتب الفني الصناعي','مكتب فني صناعيonline':'المكتب الفني الصناعي','مكتب فني صناعي online':'المكتب الفني الصناعي',
 'البوفية عدلي المصنع':'البوفيه','المبيعات عدلي':'المبيعات - عدلي',
 'التصميمات عدلي':'التصميمات والمشروعات - عدلي','الهندسية عدلي':'الإدارة الهندسية - عدلي'
};
const BUCKETS={'تصفية':'تصفية','انقطاع':'انقطاع','تقاعد':'تقاعد'};
function rekey(o){Object.keys(o).slice().forEach(k=>{const k2=nk(k);if(k2!==k){o[k2]=o[k];delete o[k]}});return o}
rekey(DEPT_ALIAS);rekey(BUCKETS);
/* التسلسل: مبني على الإدارات الفعلية في الملف + مسميات الوظائف (مدير المصنع/مدير إنتاج...) */
const PARENT={
 'إدارة المصنع':'الإدارة العليا',
 'الموارد البشرية':'الإدارة العليا','الإدارة المالية':'الإدارة العليا','الحسابات':'الإدارة العليا',
 'المشتريات':'الإدارة العليا','المخازن':'الإدارة العليا','المبيعات':'الإدارة العليا',
 'المبيعات - عدلي':'المبيعات',
 'التصميمات والمشروعات':'الإدارة العليا','التصميمات والمشروعات - عدلي':'التصميمات والمشروعات',
 'الإدارة الهندسية':'الإدارة العليا','الإدارة الهندسية - عدلي':'الإدارة الهندسية',
 'حسابات التكاليف':'الحسابات',
 'البوفيه':'الإدارة العليا','الحركة':'الإدارة العليا','جرافيك':'الإدارة العليا',
 'الإنتاج':'إدارة المصنع','النجارة':'إدارة المصنع','الدهانات':'إدارة المصنع','التنجيد':'إدارة المصنع',
 'الماكينات':'إدارة المصنع','العمالة':'إدارة المصنع','التركيبات':'إدارة المصنع',
 'المكتب الفني':'إدارة المصنع','المكتب الفني الصناعي':'إدارة المصنع','الجودة':'إدارة المصنع',
 'التخطيط':'إدارة المصنع','التدريب المهني':'إدارة المصنع','بدون إدارة':'الإدارة العليا'
};

const ROOT='الإدارة العليا';
function deptOf(raw){
 const k=nk(raw);
 if(!k||k==='—'||k==='-')return 'بدون إدارة';
 if(DEPT_ALIAS[k])return DEPT_ALIAS[k];
 if(/ عدلي/.test(k)){const b=k.split(' عدلي')[0].trim();const base=DEPT_ALIAS[b]||txt(raw).split(/\s*-\s*عدلي/)[0].trim();return base+' - عدلي'}
 return txt(raw);
}
/* ================= المستويات الوظيفية ================= */
const LV=['غير محدد','الإدارة العليا','مدير إدارة','رئيس قسم / مسؤول','مشرف','أخصائي / مهندس','فني / تنفيذي','عامل / مساعد'];
function lvlOf(title){
 const t=nk(title); if(!t)return 0;
 if(/رئيس مجلس|المدير العام|مدير الشركة|مساعد المدير العام/.test(t))return 1;
 if(/^مساعد /.test(t))return 7;
 if(/^مدير|^مديره|^المدير /.test(t))return 2;
 if(/رئيس |مسؤل|مسؤول|تيم ليدر/.test(t))return 3;
 if(/مشرف/.test(t))return 4;
 if(/مهندس|اخصائي|محاسب|مصمم|مراقب|امين مخزن|امين مخازن/.test(t))return 5;
 if(/فني|نجار|منجد|مكنجي|استورجي|استرجي|كرسجي|قشرجي|حليجي|سائق|اوفيس بوي|ساعي|تغليف|خدمات/.test(t))return 6;
 if(/عامل|مساعد/.test(t))return 7;
 return 5;
}
/* ================= أعمدة الملفات ================= */
const DOCMAP={'أصل شهادة الميلاد':'شهادة الميلاد','أصل شهادة المؤهل الدراسي':'شهادة المؤهل','أصل تأدية الخدمة أو الاعفاء':'شهادة أداء الخدمة العسكرية','كعب العمل':'كعب العمل','فيش وتشبيه قديم':'الفيش الجنائي','فيش وتشبيه للشركة':'الفيش الجنائي','ثلاث صورة شخصية':'الصورة الشخصية','صورة الرقم القومي':'صورة البطاقة','عقد عمل':'عقد العمل','صحيفة تدج الاجر':'تدرج الأجر','اقرار الحالة الاجتماعية':'الحالة الاجتماعية','اقرا استلام عمل':'إقرار استلام العمل','استمارة ستة':'س 1','اقرار محل الاقامه':'إقرار محل الإقامة'};
const MASTER_USED={'كود البصمه':1,'اسم الموظف':1,'تاريخ الميلاد':1,'رقم الهاتف':1,'الوظيفة بالشركه':1,'اسم الادارة':1,'الرقم التاميني':1,'تاريخ استلام العمل':1,'الراتب التأميني':1,'الراتب الحالي':1,'رقم معرف الشخصية':1,'العنوان التفصيلي':1,'المدينة':1,'ID':1};
const PAY_USED={'كود العامل':1,'اسم الموظف':1,'القسم':1,'الوظيفة':1,'تاريخ التعيين':1,'الحالة التأمينية':1,'الراتب التاميني':1,'بدلات اخري':1,'حافز':1,'التامين الطبي الخاص للموظف':1,'التامين الصحي الخاص بأسر الموظف':1,'اجمالي الاستقطاعات':1,'بدل انتقال':1,'صافي الراتب':1,'ملاحظات':1,'البنك':1,'عدد الساعات الاضافي':1,'غياب بأذن':1,'غياب بدون اذن':1,'تصريح اذن خروج':1,'تأخير':1,'الجزاءات كعقوبة':1};

function headerIndex(row){
 const ix={}; row.forEach((h,j)=>{const k=txt(h); if(k&&!(k in ix))ix[k]=j}); return ix;
}
function findRow(rows,label,max){
 for(let i=0;i<Math.min(rows.length,max||12);i++){ if((rows[i]||[]).some(c=>nk(c)===nk(label)))return i; }
 return -1;
}
/* ================= قراءة الملفات ================= */
function sheetRows(wb,kind){
 for(const name of wb.SheetNames){
  const ws=wb.Sheets[name];
  const rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:'',blankrows:true});
  if(!rows||!rows.length)continue;
  if(kind==='master'&&findRow(rows,'اسم الموظف')>=0&&rows.slice(0,3).some(r=>r.some(c=>nk(c)==='كود البصمه')))return rows;
  if(kind==='pay'&&findRow(rows,'كود العامل')>=0)return rows;
 }
 return null;
}
function readFile(file){
 return new Promise((res,rej)=>{
  const fr=new FileReader();
  fr.onload=()=>{ try{
    const wb=XLSX.read(new Uint8Array(fr.result),{type:'array',cellDates:true});
    const m=sheetRows(wb,'master'), p=sheetRows(wb,'pay');
    if(m)return res({kind:'master',rows:m,name:file.name});
    if(p)return res({kind:'pay',rows:p,name:file.name});
    rej(new Error('الملف «'+file.name+'» مش فيه شيت الموظفين ولا المسير'));
  }catch(e){rej(e)} };
  fr.onerror=()=>rej(new Error('تعذر قراءة الملف'));
  fr.readAsArrayBuffer(file);
 });
}
/* ================= تحليل ملف الموظفين ================= */
function parseMaster(rows){
 const hi=findRow(rows,'اسم الموظف'); if(hi<0)return [];
 const hdr=(rows[hi]||[]).map(txt), ix=headerIndex(hdr);
 const g=(r,n)=>{const j=ix[n];return j==null?'':r[j]};
 const out=[];
 for(let i=hi+1;i<rows.length;i++){
  const r=rows[i]||[]; const name=txt(g(r,'اسم الموظف'));
  if(!name||name==='الإجمالي')continue;
  const rec={fp:txt(g(r,'كود البصمه')),name:name,birth:dt(g(r,'تاريخ الميلاد')),phone:txt(g(r,'رقم الهاتف')),
   title:txt(g(r,'الوظيفة بالشركه')),deptRaw:txt(g(r,'اسم الادارة')),insno:txt(g(r,'الرقم التاميني')),
   start:dt(g(r,'تاريخ استلام العمل')),ins:num(g(r,'الراتب التأميني')),basic:num(g(r,'الراتب الحالي')),
   nid:txt(g(r,'رقم معرف الشخصية')),addr:[txt(g(r,'العنوان التفصيلي')),txt(g(r,'المدينة'))].filter(Boolean).join(' - '),
   extras:[],docs:{}};
  hdr.forEach((h,j)=>{ if(!h||MASTER_USED[h])return; const v=r[j];
   if(DOCMAP[h]){ if(isTrue(v))rec.docs[DOCMAP[h]]={name:'موجود في ملف الموظفين'}; return; }
   if(v===null||v===undefined||txt(v)===''||v===false)return;
   rec.extras.push([h,v===true?'✓':(dt(v)||txt(v))]);
  });
  out.push(rec);
 }
 return out;
}
/* ================= تحليل مسير المرتبات ================= */
function parsePayroll(rows){
 const hi=findRow(rows,'كود العامل'); if(hi<0)return null;
 const h1=(rows[hi]||[]).map(txt), h2=(rows[hi+1]||[]).map(txt);
 const labels=[]; let carry='';
 for(let j=0;j<Math.max(h1.length,h2.length);j++){
  if(h1[j])carry=h1[j];
  labels.push(txt(h2[j])||carry||'');
 }
 const ix={}; labels.forEach((l,j)=>{if(l&&!(l in ix))ix[l]=j});
 const g=(r,n)=>{const j=ix[n];return j==null?'':r[j]};
 const list=[],raw=[];
 for(let i=hi+2;i<rows.length;i++){
  const r=rows[i]||[]; const name=txt(g(r,'اسم الموظف'));
  if(!name||name==='الإجمالي'||nk(name)==='الإجمالي')continue;
  const code=txt(g(r,'كود العامل'));
  if(!code&&!dt(g(r,'تاريخ التعيين')))continue;
  const rec={code:code,name:name,deptRaw:txt(g(r,'القسم')),title:txt(g(r,'الوظيفة')),
   start:dt(g(r,'تاريخ التعيين')),insStatus:txt(g(r,'الحالة التأمينية')),
   ins:num(g(r,'الراتب التاميني')),allow:num(g(r,'بدلات اخري')),incent:num(g(r,'حافز')),
   med:num(g(r,'التامين الطبي الخاص للموظف')),famMed:num(g(r,'التامين الصحي الخاص بأسر الموظف')),
   ded:num(g(r,'اجمالي الاستقطاعات')),dAbsPerm:num(g(r,'غياب بأذن')),dAbs:num(g(r,'غياب بدون اذن')),
   dExit:num(g(r,'تصريح اذن خروج')),dLate:num(g(r,'تأخير')),dPen:num(g(r,'الجزاءات كعقوبة')),
   trans:num(g(r,'بدل انتقال')),net:num(g(r,'صافي الراتب')),note:txt(g(r,'ملاحظات')),
   bank:txt(g(r,'البنك')),otH:num(g(r,'عدد الساعات الاضافي')),extras:[]};
  labels.forEach((l,j)=>{ if(!l||PAY_USED[nk(l)]||PAY_USED[l])return; const v=r[j];
   if(v===null||v===undefined||txt(v)==='')return; rec.extras.push([l,txt(v)]); });
  list.push(rec);
  raw.push((r||[]).map(c=>c instanceof Date?dt(c):(typeof c==='number'?c:txt(c))));
 }
 /* عرض الأعمدة الفعلي: آخر عمود فيه بيانات، وبلا أعمدة فاضية في الآخر */
 let last=0;
 raw.forEach(r=>{for(let j=r.length-1;j>=0;j--){if(txt(r[j])!==''){if(j>last)last=j;break}}});
 const W=Math.max(6,last+1);
 const seenL={}, L2=labels.slice(0,W).map(l=>{const b=l||'عمود';seenL[b]=(seenL[b]||0)+1;return seenL[b]>1?b+' '+(seenL[b]):b});
 const R2=raw.map(r=>{const a=r.slice(0,W);while(a.length<W)a.push('');return a});
 return {list:list,labels:L2,raw:R2,kc:Math.max(0,ix['كود العامل']||0)};
}
/* ================= الدمج والبناء ================= */
function score(m){return ['nid','insno','phone','birth','start','ins','basic','title'].filter(k=>m[k]).length*10+m.extras.length}
function mergeInto(a,b){
 ['fp','birth','phone','title','deptRaw','insno','start','nid','addr'].forEach(k=>{if(!a[k]&&b[k])a[k]=b[k]});
 if(!a.ins&&b.ins)a.ins=b.ins;
 if(!a.basic&&b.basic)a.basic=b.basic;
 b.extras.forEach(([k,v])=>{if(!a.extras.some(x=>x[0]===k))a.extras.push([k,v])});
 Object.keys(b.docs).forEach(k=>{a.docs[k]=a.docs[k]||b.docs[k]});
}
const HRIMP={};
HRIMP.build=function(masterRows,payRows){
 const M=parseMaster(masterRows||[]), P=parsePayroll(payRows||[]);
 /* 1) دمج تكرار ملف الموظفين: نفس الكود + اسم متشابه = نفس الشخص */
 const toks=x=>nk(x).split(' ').filter(Boolean);
 const sim=(a,b)=>{const A=toks(a),B=toks(b);if(!A.length||!B.length)return 0;let c=0;const u=new Set(B);A.forEach(x=>{if(u.has(x)){c++;u.delete(x)}});return c/Math.max(A.length,B.length)};
 const groups=new Map(), persons=[]; let dupRows=0, fpClash=0;
 M.forEach(m=>{ const k=m.fp||('n:'+nk(m.name)); if(!groups.has(k))groups.set(k,[]); groups.get(k).push(m); });
 groups.forEach(g=>{
  const clusters=[];
  g.forEach(m=>{ const c=clusters.find(cl=>cl.some(x=>sim(x.name,m.name)>=0.5)); if(c)c.push(m); else clusters.push([m]); });
  if(clusters.length>1)fpClash++;
  clusters.forEach(list=>{
   list.sort((a,b)=>score(b)-score(a)||String(b.start).localeCompare(String(a.start)));
   const keep=list[0]; list.slice(1).forEach(o=>mergeInto(keep,o)); dupRows+=list.length-1; persons.push(keep);
  });
 });
 /* 2) مطابقة المسير بالكود ثم بأقرب اسم (كل شخص بيتطابق مرة واحدة) */
 const byFp=new Map(); persons.forEach(m=>{ if(m.fp&&!byFp.has(m.fp))byFp.set(m.fp,m); });
 const used=new Set(), seen=new Set();
 const payAll=P?P.list:[], pay=[];
 let payDup=0;
 payAll.forEach(p=>{
  const dk=nk(p.name)+'|'+p.start;
  if(seen.has(dk)){payDup++;return}
  seen.add(dk);
  let m=p.code?byFp.get(p.code):null;
  if(m&&used.has(m))m=null;
  if(!m){ let best=null,bs=0; persons.forEach(x=>{ if(used.has(x))return; const v=sim(x.name,p.name); if(v>bs&&v>=0.6){bs=v;best=x} }); m=best; }
  p.m=m; if(m){used.add(m);m.p=p}
  pay.push(p);
 });
 /* 3) سجلات الموظفين */
 const emps=[];
 const mk=(m,p)=>{
  const bucket=p&&BUCKETS[nk(p.deptRaw)]?BUCKETS[nk(p.deptRaw)]:'';
  const dept=p&&!bucket&&p.deptRaw?deptOf(p.deptRaw):(m?deptOf(m.deptRaw):'بدون إدارة');
  const title=txt((p&&p.title)||(m&&m.title)||'');
  const lv=lvlOf(title);
  const e={
   id:(typeof uid==='function'?uid():('e'+Math.random().toString(36).slice(2,9))),
   code:(p&&p.code)||(m&&m.fp)||'', fp:(m&&m.fp)||(p&&p.code)||'',
   name:txt((p&&p.name)||(m&&m.name)||''), nid:(m&&m.nid)||'', insno:(m&&m.insno)||'',
   dept:dept, title:title, mgr:'', type:'', shift:'', pol:'', proj:'',
   birth:(m&&m.birth)||'', prevYears:0, disab:'لا',
   start:(p&&p.start)||(m&&m.start)||'', end:'',
   basic:p?p.ins:((m&&m.basic)||0), allow:p?(p.allow+p.trans):0, incent:p?p.incent:0,
   med:p?p.med:0, ins:(p&&p.ins)||(m&&m.ins)||0, loan:0,
   phone:(m&&m.phone)||'', addr:(m&&m.addr)||'',
   pstat:bucket||(p?'على المسير':'غير مدرج في المسير'), lvl:lv, lvlName:LV[lv],
   xf:(m?m.extras.slice():[]), docs:Object.assign({},m?m.docs:{})
  };
  if(p){
   if(p.insStatus)e.xf.push(['الحالة التأمينية',p.insStatus]);
   if(p.bank)e.xf.push(['البنك',p.bank]);
   if(p.famMed)e.xf.push(['تأمين صحي خاص للأسرة',p.famMed]);
   if(p.net)e.xf.push(['صافي الراتب في المسير',p.net]);
   if(p.ded)e.xf.push(['إجمالي استقطاعات الشهر',Math.round(p.ded)]);
   if(p.dAbsPerm)e.xf.push(['غياب بأذن (يوم)',p.dAbsPerm]);
   if(p.dAbs)e.xf.push(['غياب بدون إذن (يوم)',p.dAbs]);
   if(p.dExit)e.xf.push(['تصريح خروج (ساعة)',p.dExit]);
   if(p.dLate)e.xf.push(['تأخير (ساعة)',p.dLate]);
   if(p.dPen)e.xf.push(['جزاءات (جنيه)',p.dPen]);
   if(p.otH)e.xf.push(['ساعات إضافي',p.otH]);
   if(p.note)e.xf.push(['ملاحظات المسير',p.note]);
   p.extras.forEach(([k,v])=>{if(!e.xf.some(x=>x[0]===k))e.xf.push([k,v])});
  }
  return e;
 };
 persons.forEach(m=>emps.push(mk(m,m.p)));
 pay.forEach(p=>{ if(!p.m)emps.push(mk(null,p)); });
 /* 4) الإدارات + المسؤولين */
 const cnt={}; emps.forEach(e=>{cnt[e.dept]=(cnt[e.dept]||0)+1});
 const heads={};
 const pr=t=>/رئيس مجلس/.test(nk(t))?0:1, rank=e=>e.lvl*10+pr(e.title);
 emps.forEach(e=>{
  if(!e.dept||e.dept==='بدون إدارة')return;
  if(!e.lvl||e.lvl>5)return;
  const cur=heads[e.dept];
  if(!cur||rank(e)<rank(cur))heads[e.dept]=e;
 });
 const set=new Set(Object.keys(cnt)); set.add(ROOT);
 Object.keys(cnt).forEach(n=>{let q=PARENT[n];while(q){set.add(q);q=PARENT[q]}});
 const names=[...set];
 const depts=[], idOf={};
 names.forEach((n,i)=>{idOf[n]='dp'+(i+1)});
 names.forEach(n=>{
  const par=PARENT[n]||'';
  depts.push({id:idOf[n],name:n,cap:cnt[n]||0,mgr:heads[n]?heads[n].name:'',title:heads[n]?heads[n].title:'',
   par:par?(idOf[par]||''):'',axis:'رأسي',type:(n===ROOT?'قطاع':(names.some(x=>PARENT[x]===n)?'إدارة':'قسم'))});
 });
 /* 5) المدير المباشر لكل موظف */
 emps.forEach(e=>{
  const h=heads[e.dept];
  if(!h)return;
  if(h.id===e.id)e.mgr=(e.dept===ROOT?'':'الإدارة العليا');
  else e.mgr=h.name;
 });
 const stats={
  masterRows:M.length, masterPersons:persons.length, dupRows:dupRows, fpClash:fpClash,
  payRows:pay.length, payDup:payDup, payMatched:pay.filter(p=>p.m).length, payNew:pay.filter(p=>!p.m).length,
  total:emps.length, onPay:emps.filter(e=>e.pstat==='على المسير').length,
  offPay:emps.filter(e=>e.pstat==='غير مدرج في المسير').length,
  buckets:{}, depts:names.length, levels:[...new Set(emps.map(e=>e.lvl).filter(Boolean))].length
 };
 emps.forEach(e=>{if(['تصفية','انقطاع','تقاعد'].includes(e.pstat))stats.buckets[e.pstat]=(stats.buckets[e.pstat]||0)+1});
 const chairEmp=emps.filter(e=>/رئيس مجلس/.test(nk(e.title))).sort((a,b)=>(b.basic||0)-(a.basic||0))[0]||null;
 const chair={title:chairEmp?chairEmp.title:'رئيس مجلس الإدارة',name:chairEmp?chairEmp.name:''};
 return {emps:emps,depts:depts,stats:stats,chair:chair,
  pay:P?{labels:P.labels,raw:P.raw,kc:P.kc}:null};
};
HRIMP.readFile=readFile;
if(typeof window!=='undefined')window.HRIMP=HRIMP; else if(typeof module!=='undefined')module.exports=HRIMP;
})();

/* ===== v2.8.0: تبويب «⬆ استيراد وتنظيم» (الاستيراد من ملفات Excel) ===== */
(function(){
 if(typeof NAV==='undefined'||typeof M==='undefined')return;
 try{ if(!M.imp)M.imp={t:'استيراد وتنظيم',cols:[]}; }catch(e){return}
 try{ if(!NAV.some(function(x){return x[0]==='imp'}))NAV.splice(Math.max(0,NAV.length-1),0,['imp','⬆ استيراد وتنظيم']); }catch(e){}
 function patchCV(){
  var cv=window.canView;
  if(typeof cv!=='function'||cv.__impp)return;
  var w=function(k){return cv(k==='imp'?'emp':k)};
  w.__impp=1;window.canView=w;
 }
 var _nav=window.nav;
 if(typeof _nav==='function')window.nav=function(){patchCV();return _nav.apply(this,arguments)};
 var _r=window.render;
 if(typeof _r==='function')window.render=function(){
  try{
   if(typeof cur!=='undefined'&&cur==='imp'){
    if(window.importV)return importV();
    var m=document.querySelector('#main');
    if(m)m.innerHTML='<div class="box"><h2>استيراد وتنظيم</h2><p class="mut">شاشة الاستيراد لسه بتتحمل. استنى لحظة وحدّث الصفحة لو ما ظهرتش.</p></div>';
    return;
   }
  }catch(e){}
  return _r.apply(this,arguments);
 };
 ['import.js','hrimport.js'].forEach(function(f){
  if(document.querySelector('script[src="'+f+'"]'))return;
  var s=document.createElement('script');s.src=f;document.body.appendChild(s);
 });
})();
