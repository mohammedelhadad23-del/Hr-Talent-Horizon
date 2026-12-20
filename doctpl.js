/* HR Talent Horizon v2.29.0 — قسم النماذج (doctpl.js)
   - ترفع قالبك مرة واحدة (Word أو Excel فيه علامات {{الاسم}}، أو PDF/صورة وتحدد الخانات بالماوس).
   - تختار الموظف (والشهر لو المستند فيه قيم مرتب) والبرنامج يملا بياناته من ملف الموظف والمرتبات.
   - المخرج: مستند جاهز للطباعة أو PDF، وملف Word/Excel بنفس تنسيق القالب الأصلي.
   - التخزين في hr_tpl/<id> و hr_tpl/<id>/d/<i> — مجموعة مقصورة على موديول payroll في القواعد.
     ومن غير أي كتابة في سجلات الموظفين أو المرتبات. */
(function(){
'use strict';
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DD=()=>(window.APP&&window.APP.D)?window.APP.D():{};
const NUM=(n,ar)=>Number(n||0).toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:0});
const DT=d=>{const s=String(d||'');const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);return m?m[3]+'/'+m[2]+'/'+m[1]:s};
const GLB=(n,d)=>{try{const v=eval(n);return v==null?d:v}catch(e){return d}};
const TODAYV=()=>GLB('today',new Date().toISOString().slice(0,10));
/* تاريخ اليوم بتوقيت الجهاز (مش UTC) — العقد بيتحرر بتاريخ اليوم اللي هو شايفه */
const LTODAY=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const WDAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const WDAY=d=>{const s=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(d||''));if(!s)return '';const x=new Date(+s[1],+s[2]-1,+s[3]);return WDAYS[x.getDay()]||''};
/* معامل أجر الاشتراك: إعداد لكل نموذج، والافتراضي 1.30 */
const DIV=()=>{const d=+((TS.cur||{}).div);return d>1?d:1.3};
/* القيم اللي بتيجي من حساب المرتب — مش من ملف الموظف */
const PAYSRC=['gross','ot','share','tax','udv','ndv','pen','ded','net','subWage','subAllow'];
const MONTHOK=mo=>/^\d{4}-(0[1-9]|1[0-2])$/.test(String(mo||''));
/* هل الصافي متاح فعلًا للشهر ده؟ لو لأ، بنقول ليه — ومبنحطش بديل */
function payReady(e,mo){
 if(!e)return{ok:false,why:'مفيش موظف مختار'};
 if(!MONTHOK(mo))return{ok:false,why:'شهر المرتب مش محدد صح'};
 let p=null;
 try{p=window.payRow2?window.payRow2(e,mo):null}catch(x){return{ok:false,why:'حساب المرتب فشل'}}
 if(!p||p.net==null||!isFinite(+p.net))return{ok:false,why:'الصافي مش متاح للشهر ده'};
 return{ok:true,p:p,net:+p.net};
}
const PYM0=()=>GLB('pym0',null)&&GLB('pym0',null)();
const CURV=()=>GLB('cur','');
const RENDER=()=>{try{window.render()}catch(e){}};
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const MOAR=mo=>{const m=/^(\d{4})-(\d{2})/.exec(String(mo||''));return m?(MONTHS[+m[2]-1]||'')+' '+m[1]:''};
const birthOf=nid=>{const s=String(nid||'').replace(/\D/g,'');if(s.length!==14)return '';const c=+s[0],y=(c===2?1900:c===3?2000:1900)+ +s.slice(1,3),m=s.slice(3,5),d=s.slice(5,7);return y+'-'+m+'-'+d};

/* ===== حقول الموظف المتاحة للقوالب ===== */
const FIELDS=[
 ['name','الاسم'],['nid','الرقم القومي'],['nat','الجنسية'],['nidIssue','تاريخ إصدار البطاقة'],['nidPlace','جهة إصدار البطاقة'],['insno','الرقم التأميني'],['code','الرقم الوظيفي'],['fp','رقم البصمة'],
 ['title','الوظيفة'],['dept','القسم'],['mgr','المدير المباشر'],['type','نوع العقد'],
 ['start','تاريخ المباشرة'],['end','نهاية العقد'],['birth','تاريخ الميلاد'],['phone','رقم التليفون'],['addr','العنوان'],
 ['basic','الأساسي'],['ins','الأجر التأميني'],['allow','البدلات'],['incent','الحافز'],['trans','بدل الانتقال'],
 ['gross','الأجر الشامل'],['ot','قيمة الإضافي'],['share','حصة العامل في التأمينات'],['tax','ضريبة كسب العمل'],
 ['udv','خصم الغياب بإذن'],['ndv','خصم الغياب بدون إذن'],['med','استقطاع التأمين الطبي'],['fam','استقطاع تأمين الأسرة'],
 ['pen','الجزاءات'],['loan','قسط السلفة'],['ded','إجمالي الاستقطاعات'],['net','الصافي'],['subWage','أجر الاشتراك (الصافي ÷ المعامل)'],['subAllow','البدلات (الصافي − أجر الاشتراك)'],
 ['co','اسم الشركة'],['today','تاريخ اليوم'],['oday','اليوم (اسم اليوم)'],['mo','شهر المرتب (YYYY-MM)'],['moAr','شهر المرتب بالعربي']
];
const FLABEL={};FIELDS.forEach(f=>FLABEL[f[0]]=f[1]);
const CFIELDS=[['c_name','اسم المنشأة'],['c_office','مكتب التأمين'],['c_regno','رقم المنشأة'],['c_sector','قطاع المنشأة'],
 ['c_tax','رقم التسجيل الضريبي'],['c_cr','رقم السجل التجاري'],['c_cru','رقم السجل التجاري الموحد'],['c_phone','تليفون المنشأة'],
 ['a_name','اسم المفوض'],['a_role','صفة المفوض'],['a_phone','تليفون المفوض'],['a_ins','الرقم التأميني للمفوض'],['a_nid','الرقم القومي للمفوض']];
const AGENT_ROWS=[['a_name','اسم المفوض'],['a_role','الصفة'],['a_phone','التليفون'],['a_nid','الرقم القومي'],['a_ins','الرقم التأميني']];
const COF=[['co_name','اسم الشركة','n'],['co_own','اسم صاحب العمل أو المدير المسؤول','own'],['co_cr','السجل التجاري','cr'],['co_addr','عنوان الشركة','addr']];
const DTYPES=[['contract','عقد عمل'],['s2','استمارة س2'],['s6','استمارة س6'],['s1','استمارة س1'],['pay','مفردات المرتب'],['other','مستند آخر']];
const DLABEL={};DTYPES.forEach(d=>DLABEL[d[0]]=d[1]);
COF.forEach(f=>FLABEL[f[0]]=f[1]);
const DFIELDS=[['dday','يوم التحرير'],['dmon','شهر التحرير'],['dyr','سنة التحرير (رقمين)'],['dfull','تاريخ التحرير كامل']];
const SDFIELDS=[['sday','يوم الالتحاق'],['smon','شهر الالتحاق'],['syr','سنة الالتحاق (رقمين)']];
CFIELDS.concat(DFIELDS).concat(SDFIELDS).forEach(f=>FLABEL[f[0]]=f[1]);
const NORM=s=>String(s||'').replace(/[\s\u200f\u200e_\-:.]/g,'').replace(/^ال/,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();
const ALIAS={};const addAlias=(k,arr)=>arr.forEach(a=>{ALIAS[NORM(a)]=k});
addAlias('name',['الاسم','اسم الموظف','اسم العامل','الاسم الرباعي','الاسم بالكامل','name']);
addAlias('nid',['الرقم القومي','رقم قومي','القومي','الرقم القومى','national id','nid']);
addAlias('insno',['الرقم التاميني','رقم تاميني','رقم التامين','التاميني','الرقم التأمينى','insno','insurance no']);
addAlias('code',['الرقم الوظيفي','كود الموظف','الكود','رقم وظيفي','code']);
addAlias('fp',['رقم البصمه','البصمه','fp']);
addAlias('title',['الوظيفه','المسمى الوظيفي','وظيفه','job','title']);
addAlias('dept',['القسم','الاداره','الادارة','قسم','dept']);
addAlias('mgr',['المدير المباشر','مدير مباشر','mgr']);
addAlias('type',['نوع العقد','نوع التعاقد','type']);
addAlias('start',['تاريخ المباشره','تاريخ التعيين','تاريخ بدايه العمل','تاريخ المباشرة','start']);
addAlias('end',['نهايه العقد','تاريخ نهايه العقد','end']);
addAlias('birth',['تاريخ الميلاد','الميلاد','birth']);
addAlias('phone',['رقم التليفون','التليفون','الموبايل','الهاتف','phone']);
addAlias('addr',['العنوان','محل الاقامه','العنوان بالكامل','addr']);
addAlias('basic',['الاساسي','الراتب الاساسي','basic']);
addAlias('ins',['الاجر التاميني','الراتب التاميني','اجر تاميني','ins']);
addAlias('allow',['البدلات','بدلات','allow']);
addAlias('incent',['الحافز','حافز','incent']);
addAlias('trans',['بدل الانتقال','بدل انتقال','trans']);
addAlias('gross',['الاجر الشامل','الشامل','اجر شامل','gross']);
addAlias('ot',['الاضافي','قيمه الاضافي','overtime','ot']);
addAlias('share',['حصه العامل','حصه العامل في التامينات','تامينات العامل','share']);
addAlias('tax',['ضريبه كسب العمل','الضريبه','tax']);
addAlias('udv',['خصم الغياب باذن','غياب باذن','udv']);
addAlias('ndv',['خصم الغياب بدون اذن','غياب بدون اذن','ndv']);
addAlias('med',['التامين الطبي الخاص','استقطاع التامين الطبي','med']);
addAlias('fam',['تامين الاسره','استقطاع تامين الاسره','fam']);
addAlias('pen',['الجزاءات','الجزاء','pen']);
addAlias('loan',['السلفه','قسط السلفه','loan']);
addAlias('ded',['اجمالي الاستقطاعات','الاستقطاعات','ded']);
addAlias('net',['الصافي','صافي المرتب','الراتب الصافي','net']);
addAlias('co',['اسم الشركه','الشركه','co','company']);
// بيانات الشركة من سجل الشركة المختار (آخر تعريف يفوز على alias الاسم القديم)
addAlias('co_name',['اسم الشركة','الشركة','اسم المنشأة','company','company name']);
addAlias('co_own',['اسم صاحب العمل أو المدير المسؤول','اسم صاحب العمل','صاحب العمل','المدير المسؤول','اسم المدير','owner','employer']);
addAlias('co_cr',['السجل التجاري','رقم السجل التجاري','سجل تجاري','commercial register']);
addAlias('co_addr',['عنوان الشركة','عنوان المنشأة','address']);
addAlias('today',['تاريخ اليوم','التاريخ','today','date']);
addAlias('oday',['اليوم','اسم اليوم','يوم الاسبوع','weekday']);
addAlias('nat',['الجنسية','جنسية','nationality']);
addAlias('nidIssue',['تاريخ البطاقة','تاريخ إصدار البطاقة','تاريخ اصدار البطاقة','اصدار البطاقة']);
addAlias('nidPlace',['جهة إصدار البطاقة','جهة الاصدار','جهه الاصدار','مصدر البطاقة']);
addAlias('subWage',['أجر الاشتراك','اجر الاشتراك','أجر التأمين المحسوب','الراتب التأميني المحسوب']);
addAlias('subAllow',['البدلات المحسوبة','بدلات محسوبة']);
addAlias('net',['الاجر الصافي','الأجر الصافي','اجر صافي']);
addAlias('mo',['الشهر','شهر المرتب','mo']);
addAlias('moAr',['الشهر بالعربي','اسم الشهر','moar']);
addAlias('a_name',['اسم المفوض','المفوض','مقدم الطلب','اسم مقدم الطلب','اسم صاحب الطلب']);
addAlias('a_role',['صفة المفوض','صفة مقدم الطلب','الصفة','صفه']);
addAlias('a_phone',['تليفون المفوض','رقم تليفون المفوض','تليفون مقدم الطلب','موبايل المفوض']);
addAlias('a_nid',['الرقم القومي للمفوض','رقم قومي للمفوض','الرقم القومي لمقدم الطلب','الرقم القومي لصاحب الطلب']);
addAlias('a_ins',['الرقم التأميني للمفوض','الرقم التاميني للمفوض','الرقم التأميني لمقدم الطلب','الرقم التاميني لمقدم الطلب']);
function autoSrc(ph){const n=NORM(ph);if(ALIAS[n])return ALIAS[n];const hit=FIELDS.find(f=>NORM(f[1])===n)||CFIELDS.find(f=>NORM(f[1])===n);return hit?hit[0]:''}

/* ===== قيم المستند ===== */
function values(e,mo,ar){
 const D=DD(),o={},N=n=>NUM(n,ar);
 o.name=e.name||'';o.nid=e.nid||'';o.nat=e.nat||'';o.nidIssue=DT(e.nidIssue);o.nidPlace=e.nidPlace||'';o.insno=e.insno||'';o.code=e.code||'';o.fp=e.fp||'';
 o.title=e.title||'';o.dept=e.dept||'';o.mgr=e.mgr||'';o.type=e.type||'';
 o.start=DT(e.start);
 const sd=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(e.start||''));o.sday=sd?sd[3]:'';o.smon=sd?sd[2]:'';o.syr=sd?sd[1].slice(2):'';o.end=DT(e.end);o.birth=DT(e.birth||birthOf(e.nid));o.phone=e.phone||'';o.addr=e.addr||'';
 o.basic=N(e.basic);o.ins=N(e.ins);o.allow=N(e.allow);o.incent=N(e.incent);o.trans=N(e.trans);
 o.med=N(e.med);o.fam=N(e.fam);o.loan=N(e.loan);
 /* قيم المرتب ما بتتحسبش غير لما يكون فيه صافي حقيقي محسوب للشهر ده.
    ممنوع نستبدل الصافي بأجر شامل أو بمجموع مكوّنات أو بصفر — العقد بيتوقّع. */
 const pr=payReady(e,mo);
 o.__netOk=!!pr.ok;o.__payWhy=pr.why||'';
 if(pr.ok){
  const p=pr.p;
  o.gross=N(p.gross);o.ot=N(p.ot);o.share=N(p.share);o.tax=N(p.tax);o.udv=N(p.udv);o.ndv=N(p.ndv);
  o.pen=N(p.pen);o.ded=N(p.ded);o.net=N(p.net);
  /* أجر الاشتراك = الصافي ÷ معامل النموذج (افتراضي 1.30)، والبدلات = الباقي — الاتنين بيرجعوا للصافي بالظبط */
  const _netRaw=+p.net;const _sub=Math.round(_netRaw/DIV());
  o.subWage=N(_sub);o.subAllow=N(Math.round(_netRaw)-_sub);
 }else{
  PAYSRC.forEach(k=>{o[k]=''});
 }
 o.co=(D.decLH&&D.decLH.company)||'';const _td=(TS.docDate||LTODAY());o.today=DT(_td);o.oday=WDAY(_td);o.mo=mo||'';o.moAr=MOAR(mo);
 return o;
}
/* خريطة العلامات -> نص نهائي */
function pageValues(tpl,e,mo,dt){
 const v=values(e,mo,tpl&&tpl.nm===1),c=(tpl&&tpl.cst)||{};
 CFIELDS.forEach(f=>{v[f[0]]=c[f[0]]!=null?String(c[f[0]]):''});
 const D=(dt&&dt.d)||'',M=(dt&&dt.m)||'',Y=(dt&&dt.y)||'';
 v.dday=D;v.dmon=M;v.dyr=Y;v.dfull=(D&&M&&Y)?(D+'/'+M+'/'+Y):'';
 return v;
}
function fieldValues(tpl,e,mo,co){
 const v=values(e,mo,tpl&&tpl.nm===1);
 COF.forEach(f=>{const cv=(co&&co[f[2]]!=null)?String(co[f[2]]):'';v[f[0]]=(cv||(f[0]==='co_name'?(v.co||''):''))});
 const cst=(tpl&&tpl.cst)||{};CFIELDS.forEach(f=>{v[f[0]]=(cst[f[0]]!=null?String(cst[f[0]]):'')});
 return v;
}
function mapValues(tpl,e,mo,co){
 const v=fieldValues(tpl,e,mo,co),out={};
 const fx=(tpl&&tpl.fx)||{};
 (tpl.f||[]).forEach(f=>{
  if(f.s==='fixed'){out[f.p]=fx[f.p]!=null?String(fx[f.p]):'';return}
  if(f.s==='const'){out[f.p]=f.c||'';return}
  if(f.s==='none'||!f.s){out[f.p]='';return}
  out[f.p]=v[f.s]!=null?String(v[f.s]):'';
 });
 return out;
}

/* ===== Word: قراءة وتعبئة العلامات ===== */
/* العلامة ممكن تتكتب {{الاسم}} أو بالعكس }}الاسم{{ — وورد بيحفظها بالعكس لو اتكتبت جوه نص عربي RTL. بنقبل الشكلين. */
const PHR=/(?:\{(?:<[^>]*>)*\{|\}(?:<[^>]*>)*\})[^{}]*?(?:\}(?:<[^>]*>)*\}|\{(?:<[^>]*>)*\{)/g;
const phName=m=>m.replace(/<[^>]+>/g,'').replace(/[{}]/g,'').trim();
function scanXml(x){const out=[];(x.match(PHR)||[]).forEach(m=>{const n=phName(m);if(n&&out.indexOf(n)<0)out.push(n)});return out}
const XESC=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function fillXml(x,map){return x.replace(PHR,m=>{const k=phName(m);return Object.prototype.hasOwnProperty.call(map,k)?XESC(map[k]):''})}
const DOCPART=/^word\/(document|header\d*|footer\d*)\.xml$/;
const dataURLtoU8=u=>{const b=atob(String(u).split(',')[1]||''),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
async function docxScan(u){
 const z=await JSZip.loadAsync(dataURLtoU8(u)),out=[];
 for(const n of Object.keys(z.files)){if(!DOCPART.test(n))continue;const x=await z.file(n).async('string');scanXml(x).forEach(p=>{if(out.indexOf(p)<0)out.push(p)})}
 return out;
}
async function docxFill(u,map){
 const z=await JSZip.loadAsync(dataURLtoU8(u));
 for(const n of Object.keys(z.files)){if(!DOCPART.test(n))continue;const x=await z.file(n).async('string');z.file(n,fillXml(x,map))}
 return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
/* ===== Excel ===== */
/* مش بنعيد بناء الملف بمكتبة Excel: بنفتح الـ xlsx كـ zip ونغيّر نص خلايا العلامات وخانات الأرقام المقسّمة بس.
   الشيتات وأسماؤها وترتيبها والصور والروابط والتنسيق وإعداد الطباعة والمعادلات كلها بتفضل زي ما هي بالحرف. */
const XU=s=>String(s==null?'':s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#x([0-9a-f]+);/gi,(m,h)=>String.fromCharCode(parseInt(h,16))).replace(/&#(\d+);/g,(m,d)=>String.fromCharCode(+d)).replace(/&amp;/g,'&');
const siText=x=>XU((x.match(/<t[^>]*>[\s\S]*?<\/t>/g)||[]).map(t=>t.replace(/^<t[^>]*>/,'').replace(/<\/t>$/,'')).join(''));
const XNUM=s=>/^-?\d+(\.\d+)?$/.test(String(s).trim());
const hasPHR=s=>{PHR.lastIndex=0;const r=PHR.test(s);PHR.lastIndex=0;return r};
const xlFiles=z=>Object.keys(z.files).filter(n=>/^xl\/worksheets\/sheet\d*\.xml$/.test(n));
const XATTRS=a=>{const o={};(String(a).match(/([a-zA-Z]+)="([^"]*)"/g)||[]).forEach(p=>{const m=p.match(/([a-zA-Z]+)="([^"]*)"/);if(m)o[m[1]]=m[2]});return o};
const XCELL=/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
/* خانة رقم مقسّم: معادلة بتاخد حرف واحد من مرجع خارجي RIGHT('[2]...'!C7,3) */
const DIGITK=f=>{const m=/RIGHT\(\s*[^(),]*\[[^\]]*\][^(),]*?,\s*(\d+)\s*\)/.exec(f||'');return m?+m[1]:0};
function xlCells(x){const out=[];let m;XCELL.lastIndex=0;while((m=XCELL.exec(x))){const at=XATTRS(m[1]);const ref=at.r||'';out.push({raw:m[0],at:at,body:m[2]||'',ref:ref,row:+ref.replace(/[A-Z]/g,''),col:ref.replace(/\d/g,'')})}return out}
function xlShared(x){return (String(x||'').match(/<si>[\s\S]*?<\/si>/g)||[]).map(siText)}
/* بيجمع خانات الأرقام المقسّمة في كل صف ويحدد الرقم اللي بتقراه من العنوان اللي جنبها (الرقم التأميني / الرقم القومي) */
function xlDigitGroups(cells,S){
 const rows={};
 cells.forEach(c=>{const m=c.body&&/<f>([\s\S]*?)<\/f>/.exec(c.body);if(!m)return;const k=DIGITK(XU(m[1]));if(!k)return;(rows[c.row]=rows[c.row]||{cells:[],label:''}).cells.push({c:c,k:k})});
 cells.forEach(c=>{const g=rows[c.row];if(!g||g.label)return;let t='';
  if(c.at.t==='s'){const v=/<v>(\d+)<\/v>/.exec(c.body);t=v?S[+v[1]]||'':''}
  else if(c.at.t==='inlineStr')t=siText(c.body);
  if(t&&t.trim()&&!hasPHR(t))g.label=t.trim()});
 const DG={insno:'a_ins',nid:'a_nid',phone:'a_phone'};
 return Object.keys(rows).map(r=>{const g=rows[r];const key=autoSrc(g.label);return{row:+r,label:g.label,key:DG[key]||key,cells:g.cells.map(d=>({ref:d.c.ref,k:d.k}))}}).filter(g=>g.cells.length);
}
/* فحص خانات الأرقام قبل التصدير: ناقص / أطول من الخانات / فيها حروف */
const DGNUM={nid:1,insno:1,a_nid:1,a_ins:1,phone:1};
const DGREQ={nid:1,insno:1,a_nid:1,a_ins:1};
function dgIssues(t,vals){
 const out=[];
 ((t&&t.dg)||[]).forEach(g=>{
  if(!g||!g.key)return;
  const val=String((vals&&vals[g.key]!=null)?vals[g.key]:'').trim();
  const count=+g.count||0,label=FLABEL[g.key]||g.key,num=!!DGNUM[g.key];
  if(!val){if(DGREQ[g.key])out.push({sev:'error',kind:'missing',key:g.key,label:label,row:g.row,count:count});return}
  if(num&&!/^[0-9]+$/.test(val))out.push({sev:'error',kind:'format',key:g.key,label:label,row:g.row,count:count,val:val});
  else if(count&&val.length>count)out.push({sev:num?'error':'warn',kind:'long',key:g.key,label:label,row:g.row,count:count,val:val});
 });
 return out;
}
const dgMsg=d=>d.kind==='missing'?('«'+d.label+'» فاضي — اكتبه في بيانات المفوض (أو اختار مصدره من جدول الخانات) قبل التصدير')
 :d.kind==='format'?('«'+d.label+'» فيه حروف أو رموز مش أرقام — خانات النموذج أرقام بس')
 :('«'+d.label+'» أطول من خانات النموذج: '+String(d.val||'').length+' في '+d.count+' خانة');
async function xlsxScanRaw(u){
 const z=await JSZip.loadAsync(dataURLtoU8(u)),ph=[],digits=[];
 const ss=z.file('xl/sharedStrings.xml');
 const S=ss?xlShared(await ss.async('string')):[];
 if(ss)S.forEach(t=>scanXml(t).forEach(p=>{if(ph.indexOf(p)<0)ph.push(p)}));
 for(const n of xlFiles(z)){
  const x=await z.file(n).async('string');
  (x.match(/<is>[\s\S]*?<\/is>/g)||[]).forEach(is=>scanXml(siText(is)).forEach(p=>{if(ph.indexOf(p)<0)ph.push(p)}));
  xlDigitGroups(xlCells(x),S).forEach(g=>digits.push({sheet:n,row:g.row,label:g.label,key:g.key,count:g.cells.length}));
 }
 return {ph:ph,digits:digits};
}
async function xlsxFillRaw(u,map,vals,dg){
 const z=await JSZip.loadAsync(dataURLtoU8(u)),warns=[];
 const ss=z.file('xl/sharedStrings.xml');
 const S=ss?xlShared(await ss.async('string')):[];
 let changed=0,touchedFormula=false;
 if(ss){
  let x=await ss.async('string');
  x=x.replace(/<si>[\s\S]*?<\/si>/g,si=>{
   const txt=siText(si);if(!hasPHR(txt))return si;
   const out=fillXml(txt,map);if(out===txt)return si;
   changed++;
   return '<si><t xml:space="preserve">'+out+'</t></si>';
  });
  if(changed)z.file('xl/sharedStrings.xml',x,{createFolders:false});
 }
 for(const n of xlFiles(z)){
  let x=await z.file(n).async('string');const before=x;
  const cells=xlCells(x);
  /* خانات الأرقام المقسّمة: بنحسب كل خانة من الرقم اللي في الصف، ونشيل معادلتها */
  const plan={};
  xlDigitGroups(cells,S).forEach(g=>{
   const pick=(dg||[]).filter(x=>x&&x.row===g.row&&(!x.sheet||x.sheet===n))[0];
   const key=(pick&&pick.key)||g.key;
   if(!key)return;
   const val=String((vals&&vals[key]!=null)?vals[key]:'').trim();
   const maxK=g.cells.reduce((m,d)=>d.k>m?d.k:m,0);
   /* القيمة أطول من الخانات: خطأ ظاهر لأرقام القومي/التأميني، وتحذير ظاهر لباقي النصوص */
   if(val&&maxK&&val.length>maxK){
    const msg=(FLABEL[key]||key)+' أطول من خانات النموذج: '+val.length+' في '+maxK+' خانة';
    if(DGNUM[key])throw new Error(msg+'. عدّل القيمة قبل التصدير.');
    warns.push({sev:'warn',kind:'long',key:key,label:(FLABEL[key]||key),row:g.row,count:maxK,val:val});
   }
   g.cells.forEach(d=>{plan[d.ref]=(val&&val.length>=d.k)?val[val.length-d.k]:''});
  });
  if(Object.keys(plan).length)touchedFormula=true;
  x=x.replace(XCELL,(m,attrStr,body)=>{
   const at=XATTRS(attrStr);
   if(at.r&&Object.prototype.hasOwnProperty.call(plan,at.r)){
    const keep=' r="'+at.r+'"'+(at.s?' s="'+at.s+'"':'');
    const d=plan[at.r];changed++;
    return d===''?'<c'+keep+'/>':'<c'+keep+' t="inlineStr"><is><t>'+XESC(d)+'</t></is></c>';
   }
   const b=body||'';
   if(/<is>[\s\S]*?<\/is>/.test(b)){
    const is=/<is>[\s\S]*?<\/is>/.exec(b)[0];const txt=siText(is);
    if(hasPHR(txt)){const out=fillXml(txt,map);if(out!==txt){changed++;return m.replace(is,'<is><t xml:space="preserve">'+out+'</t></is>')}}
   }
   return m;
  });
  if(x!==before)z.file(n,x,{createFolders:false});
 }
 if(!changed)throw new Error('مالقيتش أي علامة {{...}} تتغيّر في الملف');
 /* من غير مدخلات فولدر زيادة في الـ zip */
 /* لو شلنا معادلات، بنشيل calcChain عشان إكسل يبنيه من جديد بدل ما يشتكي من ملف تالف */
 if(touchedFormula){
  z.remove('xl/calcChain.xml');
  const ct=z.file('[Content_Types].xml');
  if(ct){let s=await ct.async('string');s=s.replace(/<Override[^>]*calcChain\.xml[^>]*\/>/g,'');z.file('[Content_Types].xml',s,{createFolders:false})}
  const wr=z.file('xl/_rels/workbook.xml.rels');
  if(wr){let s=await wr.async('string');s=s.replace(/<Relationship[^>]*calcChain\.xml[^>]*\/>/g,'');z.file('xl/_rels/workbook.xml.rels',s,{createFolders:false})}
 }
 return {bytes:await z.generateAsync({type:'uint8array',compression:'DEFLATE'}),warnings:warns};
}
/* ===== PDF / صور: تحويل الصفحات لصور ===== */
function loadPdfJs(){
 if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
 return new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  s.onload=()=>{try{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'}catch(e){}res(window.pdfjsLib)};
  s.onerror=()=>rej(new Error('pdfjs'));document.head.appendChild(s)});
}
function imgFromSrc(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('img'));im.src=src})}
const readURL=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('read'));r.readAsDataURL(f)});
function shrinkCanvas(c,max){const w=c.width,h=c.height,s=Math.min(1,(max||1500)/w);if(s>=1)return c;const d=document.createElement('canvas');d.width=Math.round(w*s);d.height=Math.round(h*s);const x=d.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,d.width,d.height);x.drawImage(c,0,0,d.width,d.height);return d}
async function pdfPageImages(file,max){
 const lib=await loadPdfJs(),buf=await file.arrayBuffer(),pdf=await lib.getDocument({data:buf}).promise;
 const n=Math.min(pdf.numPages,max||8),out=[];
 for(let i=1;i<=n;i++){const p=await pdf.getPage(i),vp0=p.getViewport({scale:1}),scale=Math.min(2,1500/vp0.width),vp=p.getViewport({scale});
  const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
  await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;out.push(c.toDataURL('image/jpeg',0.88))}
 return {pages:out,total:pdf.numPages};
}
async function imagePage(file){const u=await readURL(file),im=await imgFromSrc(u);
 const c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);
 return shrinkCanvas(c,1500).toDataURL('image/jpeg',0.9)}
/* رسم القيم على صفحة (مواضع بالنسبة المئوية) + جدول موظفين متكرر */
function drawAt(x,W,H,p,v,or){
 if(v==null||String(v)==='')return;
 const mm=(or==='l')?297:210;
 let fs=Math.max(6,(+p.fs||11)*25.4/72/mm*W);
 const setF=()=>{x.font='600 '+fs+'px Tahoma,Arial,sans-serif'};
 setF();
 if(+p.w>0){const maxpx=(+p.w)/100*W;let guard=0;
  while(x.measureText(String(v)).width>maxpx&&fs>6&&guard<40){fs=Math.max(6,fs*0.92);setF();guard++}}
 x.fillStyle='#000';
 x.textAlign=p.al==='right'?'right':p.al==='center'?'center':'left';x.textBaseline='alphabetic';
 x.fillText(String(v),(+p.x||0)/100*W,(+p.y||0)/100*H);
}
async function compose(pageUrl,pos,vals,tbl,rows,pg){
 const im=await imgFromSrc(pageUrl),W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,0,0);
 (pos||[]).forEach(p=>{if((p.pg==null?0:p.pg)!==(pg||0))return;drawAt(x,W,H,p,vals[p.s],p.or)})
 if(tbl&&rows&&rows.length){
  const t=(+tbl.y1||0),dy=(+tbl.dy||0),d0=(+tbl.dy0||0);
  rows.forEach((r,i)=>{const y=i===0?t:t+dy+(i-1)*dy;
   (tbl.cols||[]).forEach(col=>{drawAt(x,W,H,{x:col.x,y:y,fs:col.fs||tbl.fs||10,al:col.al||'center'},r[col.s],tbl.or||'p')})});
 }
 return c;
}
/* ===== إعداد جاهز لنموذج س2 (إقرار + نموذج رقم ٢) — مواضع محسوبة على نفس الصفحتين الممسوحتين ===== */
const PRESET_S2={
 pos:[
  {s:'a_name',pg:0,x:49.5,y:8.9,fs:11,al:'center'},
  {s:'a_role',pg:0,x:35,y:8.9,fs:11,al:'center'},
  {s:'dyr',pg:0,x:84.8,y:38.1,fs:10,al:'center'},
  {s:'dday',pg:0,x:82.8,y:38.1,fs:10,al:'center'},
  {s:'dmon',pg:0,x:80.8,y:38.1,fs:10,al:'center'},
  {s:'c_office',pg:1,x:88.5,y:8.4,fs:9,al:'right'},
  {s:'c_regno',pg:1,x:8.6,y:8.5,fs:9,al:'left'},
  {s:'dyr',pg:1,x:36.2,y:16.5,fs:10,al:'center'},
  {s:'dday',pg:1,x:33.8,y:16.5,fs:10,al:'center'},
  {s:'dmon',pg:1,x:31.6,y:16.5,fs:10,al:'center'},
  {s:'a_name',pg:1,x:88.0,y:27.4,fs:9,al:'right'},
  {s:'a_role',pg:1,x:58.0,y:27.4,fs:9,al:'right'},
  {s:'a_ins',pg:1,x:8.6,y:27.6,fs:9,al:'left'},
  {s:'a_nid',pg:1,x:56.0,y:31.5,fs:9,al:'left'},
  {s:'c_phone',pg:1,x:10.5,y:31.5,fs:9,al:'right'},
  {s:'c_name',pg:1,x:73.5,y:35.3,fs:8,al:'right'},
  {s:'c_sector',pg:1,x:43.5,y:35.3,fs:9,al:'right'},
  {s:'c_tax',pg:1,x:9.5,y:35.3,fs:9,al:'right'},
  {s:'c_cr',pg:1,x:71.5,y:39.4,fs:9,al:'right'},
  {s:'c_cru',pg:1,x:29.5,y:39.4,fs:9,al:'right'}
 ],
 tbl:{pg:1,or:'l',y1:60.9,dy:3.558,rows:10,fs:9,cols:[
  {s:'insno',x:86.8,al:'center',fs:9,w:17},{s:'name',x:69.3,al:'center',fs:8.5,w:15},
  {s:'nid',x:49.6,al:'center',fs:8,w:21},{s:'sday',x:36.1,al:'center',fs:8,w:4},
  {s:'smon',x:31.6,al:'center',fs:8,w:4},{s:'syr',x:26.2,al:'center',fs:8,w:5},
  {s:'ins',x:18.3,al:'center',fs:8,w:9},{s:'gross',x:8.8,al:'center',fs:8,w:8}]},
 cst:{c_name:'',c_office:'',c_regno:'',c_sector:'',c_tax:'',c_cr:'',c_cru:'',c_phone:'',a_name:'',a_role:'',a_ins:'',a_nid:''}
};
/* ===== الحالة والواجهة ===== */
const TS=window._ts={view:'list',items:null,cos:null,err:'',busy:'',draft:null,cur:null,emp:'',mo:'',out:null,add:null,pg:0,msg:'',coSel:'',coDraft:null,fxDraft:null};
const $=s=>document.querySelector(s);
/* نفس صلاحيات القواعد على مجموعات النماذج والشركات: القراءة للي ليه قراءة مرتبات،
   والإضافة/التعديل للي ليه تعديل مرتبات، والحذف للمدير أو صلاحية مرتبات كاملة. */
const payLvl=()=>{const M=window.ME;return (M&&M.perms&&M.perms.payroll)||'none'};
const canManage=()=>{const M=window.ME;if(!M)return false;if(M.role==='admin'||M.ed===true)return true;const l=payLvl();return l==='edit'||l==='full'};
const canDel=()=>{const M=window.ME;if(!M)return false;return M.role==='admin'||payLvl()==='full'};
const optSrc=s=>`<option value="">— فاضي —</option>`+FIELDS.map(f=>`<option value="${f[0]}" ${s===f[0]?'selected':''}>${f[1]}</option>`).join('')
 +`<optgroup label="بيانات الشركة">`+COF.map(f=>`<option value="${f[0]}" ${s===f[0]?'selected':''}>${f[1]}</option>`).join('')+`</optgroup>`
 +`<optgroup label="بيانات المفوض والمنشأة">`+CFIELDS.map(f=>`<option value="${f[0]}" ${s===f[0]?'selected':''}>${f[1]}</option>`).join('')+`</optgroup>`
 +`<option value="fixed" ${s==='fixed'?'selected':''}>بيانات ثابتة (بتتكتب مرة واحدة وتتحفظ مع النموذج)</option>`
 +`<option value="const" ${s==='const'?'selected':''}>نص ثابت لهذا المستند بس</option>`;
function helpBox(){
 return `<details class="box"><summary style="cursor:pointer;font-weight:700">العلامات اللي تقدر تحطها في قالب Word أو Excel (اضغط للعرض)</summary>
 <p class="mut">اكتبها في القالب بالشكل ده بالظبط: <b>{{الاسم}}</b> — والبرنامج يستبدلها ببيانات الموظف. أهمها:</p>
 <div class="tw"><table><tr><th>العلامة</th><th>البيان</th></tr>${FIELDS.map(f=>`<tr><td><code>{{${f[1]}}}</code></td><td>${f[1]}</td></tr>`).join('')}</table></div>
 <p class="mut"><b>بيانات الشركة</b> (تتختار وقت الإنشاء من الشركات المحفوظة): ${COF.map(f=>`<code>{{${f[1]}}}</code>`).join(' ')}</p>
 <p class="mut">أي علامة تانية مالهاش مصدر، البرنامج يسيبها فاضية. القيم المالية بتتحسب من ملف الموظف ولائحة المرتبات لشهر المرتب اللي تختاره.</p></details>`;
}
function tplV(){
 if(window.ME)TS.accTries=0;
 if(TS.items===null){if(!TS.busy)listLoad();$('#main').innerHTML='<div class="box"><p class="mut">جارٍ تحميل النماذج...</p></div>';return}
 if(TS.view==='map')return vMap();
 if(TS.view==='place')return vPlace();
 if(TS.view==='gen')return vGen();
 if(TS.view==='co')return vCo();
 if(TS.view==='fx')return vFx();
 return vList();
}
window.tplV=tplV;
async function coLoad(){
 try{const r=await window.COIO.list();TS.cos=(r&&r.items)||[]}catch(e){TS.cos=[]}
}
async function listLoad(){
 try{const r=await window.TPLIO.list();TS.items=(r&&r.items)||[];TS.err=r&&r.ok?'':((r&&r.err)||'')}
 catch(e){TS.items=[];TS.err=(e&&(e.code||e.message))||String(e)}
 await coLoad();
 if(CURV()==='tpl'&&document.getElementById('main'))RENDER();
}
/* شاشة انتظار بيانات الحساب: بتحاول تاني، وبعد شوية بتقول الحقيقة بدل ما تقول «مفيش صلاحية» */
function accInfo(){const s=window.ME_STATE||{};return{st:s.status||'loading',code:s.code||'',uid:s.uid||'',email:s.email||''}}
function waitAcc(){
 const A=accInfo(),n=(TS.accTries=(TS.accTries||0)+1);
 const who=`<p class="mut">الإيميل: <b>${E(A.email||'—')}</b> · معرّف الحساب: <code>${E(A.uid||'—')}</code></p>`;
 const retry=`<button class="btn" onclick="_ts.accTries=0;if(window.reloadProfile)window.reloadProfile();else render()">إعادة المحاولة</button>`;
 if(A.st==='loading'){
  if(n<=15){$('#main').innerHTML=`<div class="box"><p class="mut">جارٍ تحميل بيانات حسابك… (${n}/15)</p></div>`;setTimeout(()=>{if(CURV()==='tpl')RENDER()},400);return}
  $('#main').innerHTML=`<div class="box"><h2>الحساب لسه بيتحمّل</h2><p class="mut">البرنامج طلب بيانات حسابك من السيرفر ولسه مستني الرد. جرّب تاني.</p>${who}${retry}</div>`;return;
 }
 if(A.st==='slow'){$('#main').innerHTML=`<div class="box"><h2>القراءة بطيئة</h2><p class="mut">طلب بيانات حسابك من السيرفر عدّى ٨ ثواني وما وصلش رد. الشبكة بطيئة أو السيرفر مش مستجيب. جرّب تاني.</p>${who}${retry}</div>`;return}
 if(A.st==='missing'){$('#main').innerHTML=`<div class="box"><h2>مفيش مستخدم بالمعرّف ده</h2><p class="mut">سجّلت دخول، والسيرفر رد إن مفيش مستخدم بالمعرّف اللي في الجلسة. يعني الحساب اللي بتسجّل بيه مش موجود في قائمة المستخدمين. كلّم مدير النظام يضيفه، أو سجّل خروج ودخول بإيميل تاني.</p>${who}${retry}</div>`;return}
 if(A.st==='denied'){$('#main').innerHTML=`<div class="box"><h2>السيرفر رفض قراءة حسابك</h2><p class="mut">الحساب موجود لكن قراءة بياناته اترفضت (<code>permission-denied</code>) — قواعد الأمان مش سامحة، أو الجلسة قديمة. جرّب تاني، ولو فضلت سجّل خروج ودخول.</p>${who}${retry}</div>`;return}
 if(A.st==='error'){$('#main').innerHTML=`<div class="box"><h2>تعذر قراءة بيانات حسابك</h2><p class="mut">القراءة فشلت والسبب: <code>${E(A.code||'غير معروف')}</code>. جرّب تاني.</p>${who}${retry}</div>`;return}
 if(A.st==='noauth'){$('#main').innerHTML=`<div class="box"><h2>مش مسجّل دخول</h2><p class="mut">الجلسة انتهت. سجّل دخول تاني.</p>${retry}</div>`;return}
 if(A.st==='ready'){$('#main').innerHTML=`<div class="box"><h2>بيانات الحساب مش متاحة للقسم ده</h2><p class="mut">الحساب اتقرأ من السيرفر لكن القسم مش شايفه. جرّب تحديث الصفحة.</p>${who}${retry}</div>`;return}
 $('#main').innerHTML=`<div class="box"><h2>حالة الحساب: ${E(A.st)}</h2><p class="mut">القسم مش قادر يحدد صلاحياتك من الحالة دي. جرّب تاني.</p>${who}${retry}</div>`;
}
function vList(){
 if(!window.ME)return waitAcc();
 const items=TS.items||[],can=canManage();
 let h=`<div class="top"><h2>📄 نماذج العمل</h2><div class="noprint"><button class="btn g" onclick="tplGoCo()">🏢 الشركات</button></div></div>`;
 if(TS.busy)h+=`<div class="al">${E(TS.busy)}</div>`;
 if(TS.err)h+=`<div class="al" style="color:var(--bad)">تعذر تحميل النماذج: ${E(TS.err)}${/permission/i.test(TS.err)?' — حسابك مالوش صلاحية قراءة الإعدادات.':''}</div>`;
 h+=`<div class="box"><h3>إزاي تعمل مستند من قالبك</h3><ol class="mut" style="padding-inline-start:20px;line-height:2">
  <li>ارفع قالبك مرة واحدة: <b>Word (.docx)</b> أو <b>Excel (.xlsx)</b> فيه علامات زي <b>{{الاسم}}</b>، أو <b>PDF/صورة</b> وتحدد الخانات بالماوس.</li>
  <li>اختار الموظف (والشهر لو المستند فيه قيم مرتب).</li>
  <li>البرنامج يملا البيانات ويطلع المستند: تحميل Word/Excel أو طباعة/حفظ PDF.</li></ol></div>`;
 if(!can)h+=`<div class="al">رفع النماذج وتعديلها لمين عنده صلاحية تعديل المرتبات (أو المدير). تقدر تستخدم النماذج المحفوظة عادي. حسابك: ${E((window.ME&&window.ME.role)||'غير محدد')} · صلاحية المرتبات: ${E(payLvl())}</div>`;
 if(can)h+=`<div class="box"><div class="top"><h3>رفع قالب جديد</h3></div>
  <div style="display:flex;gap:12px;flex-wrap:wrap">
   <label class="btn" style="display:inline-flex;flex-direction:row;cursor:pointer">📄 Word أو Excel فيه علامات {{...}}<input type="file" hidden accept=".docx,.xlsx" onchange="tplPickDoc(this)"></label>
   <label class="btn g" style="display:inline-flex;flex-direction:row;cursor:pointer">🖼 PDF أو صورة (خانات بالماوس)<input type="file" hidden accept=".pdf,image/*" onchange="tplPickPage(this)"></label>
  </div>
  <p class="mut" style="margin-top:8px">ملف Word/Excel أقصى ١٫٥ ميجا. PDF لحد ٨ صفحات.</p></div>`;
 h+=`<div class="box"><div class="top"><h3>النماذج المحفوظة (${items.length})</h3></div>
 <div class="tw"><table><tr><th>النموذج</th><th>المستند</th><th>الصيغة</th><th>الخانات</th><th>آخر تحديث</th><th></th></tr>
 ${items.map(t=>`<tr><td><b>${E(t.n)}</b></td><td>${E(DLABEL[t.dt]||'مستند')}</td><td>${t.k==='docx'?'Word':t.k==='xlsx'?'Excel':t.k==='page'?'PDF/صورة':E(t.k)}</td><td>${t.k==='page'?((t.pos||[]).length+(t.tbl?' + جدول':'')||0):(t.f||[]).length}</td><td>${E(String(t.at||'').slice(0,10))}</td>
  <td class="noprint"><button class="btn s" onclick="tplOpen('${t.id}')">إنشاء مستند</button>${t.k!=='page'?` <button class="btn s g" onclick="tplFxEdit('${t.id}')">البيانات الثابتة</button>`:''}${can?` <button class="btn s r" onclick="tplDel('${t.id}','${E(t.n).replace(/'/g,'')}')">حذف</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6" class="mut">مفيش نماذج محفوظة بعد. ارفع قالبك من فوق.</td></tr>'}
 </table></div></div>`+helpBox();
 $('#main').innerHTML=h;
}
/* ===== رفع القوالب ===== */
async function tplPickDoc(inp){
 const f=inp.files&&inp.files[0];if(!f)return;
 const k=/\.docx$/i.test(f.name)?'docx':/\.xlsx$/i.test(f.name)?'xlsx':'';
 if(!k){alert('اختار ملف Word (.docx) أو Excel (.xlsx). لو عندك PDF أو صورة استخدم الخانة التانية.');return}
 if(f.size>1.5e6){alert('الملف أكبر من ١٫٥ ميجا — صغّر القالب أو ارفعه كصورة.');return}
 TS.busy='جارٍ قراءة القالب...';TS.view='list';vList();
 try{
  const u=await readURL(f);let ph=[],dg=[];
  if(k==='docx'){if(typeof JSZip==='undefined')throw new Error('مكتبة Word مش محملة، اتأكد من الاتصال بالإنترنت');ph=await docxScan(u)}
  else{if(typeof JSZip==='undefined')throw new Error('مكتبة Excel مش محملة، اتأكد من الاتصال بالإنترنت');const sc=await xlsxScanRaw(u);ph=sc.ph;dg=sc.digits}
  TS.draft={k:k,n:f.name.replace(/\.(docx|xlsx)$/i,''),data:u,f:ph.map(p=>({p:p,s:autoSrc(p)||'fixed'})),fx:{},pos:[],pages:[],nm:0,dg:dg};
  TS.busy='';TS.view='map';RENDER();
 }catch(e){TS.busy='';alert('تعذر قراءة القالب: '+(e&&e.message||e));vList()}
}
async function tplPickPage(inp){
 const f=inp.files&&inp.files[0];if(!f)return;
 TS.busy='جارٍ تحويل النموذج لصفحات...';TS.view='list';vList();
 try{
  let pages=[];
  if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){const r=await pdfPageImages(f,8);pages=r.pages;if(r.total>pages.length)alert('النموذج فيه '+r.total+' صفحة — هنستخدم أول '+pages.length+' صفحة.')}
  else if(/^image\//.test(f.type)||/\.(png|jpe?g|webp)$/i.test(f.name))pages=[await imagePage(f)];
  else throw new Error('نوع الملف مش مدعوم');
  TS.draft={k:'page',dt:'other',n:f.name.replace(/\.[^.]+$/,''),data:'',f:[],pos:[],pages:pages,nm:0};
  TS.busy='';TS.pg=0;TS.view='place';RENDER();
 }catch(e){TS.busy='';alert('تعذر تجهيز النموذج: '+(e&&e.message||e));vList()}
}
/* ===== شاشة ربط العلامات (Word/Excel) ===== */
function vMap(){
 const d=TS.draft,miss=(d.f||[]).filter(x=>!x.s).length;
 let h=`<div class="top"><h2>📄 ${E(d.n)}</h2><div class="noprint"><button class="btn g" onclick="tplCancel()">إلغاء</button></div></div>`;
 h+=`<div class="box"><h3>اسم النموذج في القائمة</h3><label>الاسم<input id="tpn" value="${E(d.n)}"></label>
 <label>نوع المستند<select onchange="_ts.draft.dt=this.value">${DTYPES.map(x=>`<option value="${x[0]}" ${(d.dt||'other')===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label>
 <label>شكل الأرقام<select onchange="tplNum(this.value)"><option value="0" ${d.nm?'':'selected'}>9,020</option><option value="1" ${d.nm?'selected':''}>٩٬٠٢٠</option></select></label></div>
 <label>معامل أجر الاشتراك<input type="number" step="0.01" min="1" value="${E((+d.div>1?+d.div:1.3))}" onchange="_ts.draft.div=+this.value||1.3" style="max-width:90px"></label></div>`;
 if(!(d.f||[]).length){
  h+=`<div class="al" style="color:var(--bad)">القالب مافيهوش علامات <b>{{...}}</b>، فمفيش حاجة تتملا. افتح الملف في Word أو Excel وحط مكان كل بيان علامة زي <b>{{الاسم}}</b> و<b>{{الرقم القومي}}</b> و<b>{{الصافي}}</b>، وبعدين ارفعه تاني.</div>`+helpBox();
 }else{
  const fxList=(d.f||[]).filter(x=>x.s==='fixed');
  d.fx=d.fx||{};
  if(fxList.length)h+=`<div class="box"><div class="top"><h3>البيانات الثابتة (${fxList.length})</h3></div>
  <p class="mut">العلامات اللي مش من بيانات الموظف ولا من بيانات الشركة. تكتبها مرة واحدة هنا وتتحفظ مع النموذج، وبتتكرر في كل مستند بتعمله من القالب ده.</p>
  <div class="tw"><table><tr><th>البيان</th><th>القيمة الثابتة</th></tr>
  ${fxList.map(x=>`<tr><td><code>{{${E(x.p)}}}</code></td><td><input style="min-width:320px" value="${E((d.fx||{})[x.p]||'')}" oninput="tplFx('${E(x.p).replace(/'/g,'')}',this.value)"></td></tr>`).join('')}
  </table></div></div>`;
  if(d.k!=='page'){
   const agentUsed=(d.f||[]).filter(x=>String(x.s||'').indexOf('a_')===0);
   const agentEmpty=agentUsed.filter(x=>!String(((d.cst||{})[x.s])||'').trim()).length;
   h+=`<div class="box"><div class="top"><h3>بيانات المفوض</h3></div>
   <p class="mut">تتكتب مرة واحدة وتتحفظ مع النموذج، وتتكرر في كل مستند بتعمله منه. العلامات: {{اسم المفوض}} · {{الصفة}} · {{تليفون المفوض}} · {{الرقم القومي للمفوض}} · {{الرقم التأميني للمفوض}}.</p>
   <div class="tw"><table><tr><th>البيان</th><th>القيمة</th></tr>
   ${AGENT_ROWS.map(f=>`<tr><td>${f[1]}</td><td><input style="min-width:320px" value="${E((d.cst||{})[f[0]]||'')}" oninput="tplCst('${f[0]}',this.value)"></td></tr>`).join('')}
   </table></div>
   <p class="mut">الرقم القومي والرقم التأميني من غير «للمفوض» بياخدوا بيانات الموظف نفسه — لو القالب بيقصد المفوض اختار «الرقم القومي للمفوض».</p>
   ${agentEmpty?`<p class="mut" style="color:var(--warn)">${agentEmpty} علامة بتاخد من بيانات المفوض والخلية فاضية — هتطلع فاضية في المستند.</p>`:''}</div>`;
   if(d.k==='xlsx'&&(d.dg||[]).length){
    h+=`<div class="box"><div class="top"><h3>خانات الأرقام المقسّمة (${d.dg.length})</h3></div>
    <p class="mut">الملف فيه خانات كل خانة فيها رقم واحد من رقم طويل (زي الرقم القومي والرقم التأميني)، ومعادلاتها بتقرا من ملف تاني مش موجود على الموبايل. البرنامج بيملا كل خانة من القيمة اللي تختارها هنا.</p>
    <div class="tw"><table><tr><th>مكانها في الملف</th><th>تتملا من</th></tr>
    ${d.dg.map((g,i)=>`<tr><td>صف ${g.row} — ${E(g.label||'من غير عنوان')} <span class="mut">(${g.count} خانة)</span></td><td><select onchange="tplDg(${i},this.value)">${optSrc(g.key)}</select></td></tr>`).join('')}
    </table></div>${d.dg.filter(g=>!g.key).length?`<p class="mut" style="color:var(--warn)">${d.dg.filter(g=>!g.key).length} مجموعة مالهاش مصدر — خاناتها هتفضل زي ما هي في الملف.</p>`:''}</div>`;
   }
  }
  h+=`<div class="box"><div class="top"><h3>الخانات اللي اتلقت في القالب (${d.f.length})</h3></div>
  <p class="mut">اختار لكل علامة البيان اللي تتملا منه. اللي تسيبه «فاضي» هيطلع فاضي في المستند.</p>
  <div class="tw"><table><tr><th>العلامة في القالب</th><th>تتملا من</th><th>نص ثابت</th></tr>
  ${d.f.map((x,i)=>`<tr><td><code>{{${E(x.p)}}}</code></td>
   <td><select onchange="tplSrc(${i},this.value)">${optSrc(x.s)}</select></td>
   <td><input value="${E(x.c||'')}" ${x.s==='const'?'':'disabled'} oninput="tplConst(${i},this.value)"></td></tr>`).join('')}
  </table></div>${miss?`<p class="mut" style="color:var(--warn)">${miss} علامة لسه مالهاش مصدر — هتطلع فاضية.</p>`:''}
  </div><div class="noprint"><button class="btn" onclick="tplSave()">حفظ النموذج</button></div>`+helpBox();
 }
 $('#main').innerHTML=h;
}
window.tplSrc=(i,v)=>{TS.draft.f[i].s=v;if(v==='const'&&!TS.draft.f[i].c)TS.draft.f[i].c='';vMap()};
window.tplConst=(i,v)=>{TS.draft.f[i].c=v};
window.tplFx=(p,v)=>{const d=TS.draft;if(!d)return;d.fx=d.fx||{};d.fx[p]=v};
window.tplDg=(i,v)=>{const d=TS.draft;if(!d||!d.dg||!d.dg[i])return;d.dg[i].key=v;vMap()};
window.tplCancel=()=>{TS.draft=null;TS.out=null;TS.view='list';TS.busy='';RENDER()};
window.tplBack=()=>{TS.cur=null;TS.out=null;TS.view='list';RENDER()};
/* ===== شاشة تحديد الخانات (PDF/صورة) ===== */
function vPlace(){
 const d=TS.draft,pg=d.pages||[],cur=pg[TS.pg]||pg[0]||'';
 const tbl=d.tbl;
 let h=`<div class="top"><h2>📄 ${E(d.n)}</h2><div class="noprint"><button class="btn g" onclick="tplCancel()">إلغاء</button></div></div>`;
 h+=`<div class="box"><h3>اسم النموذج في القائمة</h3><label>الاسم<input id="tpn" value="${E(d.n)}"></label>
 <label>شكل الأرقام<select onchange="tplNum(this.value)"><option value="0" ${d.nm?'':'selected'}>9,020</option><option value="1" ${d.nm?'selected':''}>٩٬٠٢٠</option></select></label>
 <label>نوع المستند<select onchange="_ts.draft.dt=this.value">${DTYPES.map(x=>`<option value="${x[0]}" ${(d.dt||'other')===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label>
 <label>اتجاه الورقة<select onchange="tplOr(this.value)"><option value="p" ${d.or==='l'?'':'selected'}>طولي A4</option><option value="l" ${d.or==='l'?'selected':''}>عرضي A4</option></select></label>
 ${pg.length>1?`<label>الصفحة<select onchange="tplPg(+this.value)">${pg.map((_,i)=>`<option value="${i}" ${i===TS.pg?'selected':''}>${i+1}</option>`).join('')}</select></label>`:''}</div>`;
 if(false&&pg.length===2)h+=`<div class="box noprint"><h3>نموذج جاهز</h3><p class="mut">لو الصفحتين دول هما «إقرار + نموذج رقم ٢» بتاع التأمينات، اضغط الزرار ده وتلاقي الخانات كلها متحددة مكانها.</p><button class="btn" onclick="tplPreset()">تطبيق إعداد س2 الجاهز</button></div>`;
 h+=`<div class="box"><div class="top"><h3>بيانات المنشأة (تتكتب مرة واحدة)</h3></div><p class="mut">القيم دي بتتخزن مع النموذج، مش من ملف الموظف.</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap">${CFIELDS.map(f=>`<label style="min-width:180px">${f[1]}<input value="${E((d.cst||{})[f[0]]||'')}" oninput="tplCst('${f[0]}',this.value)"></label>`).join('')}</div></div>`;
 h+=`<div class="box"><div class="top"><h3>جدول المؤمن عليهم</h3>${tbl?`<button class="btn s r noprint" onclick="tplTblDel()">حذف الجدول</button>`:''}</div>`;
 if(!tbl){
  h+=`<p class="mut">لو الصفحة فيها جدول بأسماء الموظفين، اضغط «إضافة جدول» واختار كل عمود وحدد مكانه في أول صف، وبعدين حدد ارتفاع الصف.</p><button class="btn noprint" onclick="tplTblNew()">➕ إضافة جدول</button>`;
 }else{
  h+=`<div class="noprint" style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
   <label>عدد الصفوف<input type="number" value="${tbl.rows||12}" min="1" max="40" style="min-width:70px" oninput="tplTblRows(+this.value)"></label>
   <label>ارتفاع الصف %<input type="number" step="0.05" value="${(tbl.dy||0).toFixed(2)}" style="min-width:80px" oninput="tplTblDy(+this.value)"></label>
   <label>البيان في العمود الجديد<select id="tca">${CFIELDS.concat(FIELDS).map(f=>`<option value="${f[0]}">${f[1]}</option>`).join('')}<option value="sday">يوم الالتحاق</option><option value="smon">شهر الالتحاق</option><option value="syr">سنة الالتحاق (رقمين)</option></select></label>
   <button class="btn s" onclick="tplColMode()">إضافة عمود — اضغط في أول صف</button>
   <button class="btn s g" onclick="tplRow2Mode()">تحديد ارتفاع الصف بالماوس</button>
  </div>`;
  h+=`<div class="tw" style="margin-top:8px"><table><tr><th>العمود</th><th>الموضع %</th><th></th></tr>${(tbl.cols||[]).map((c,i)=>`<tr><td>${E(FLABEL[c.s]||c.s)}</td><td>${(+c.x).toFixed(1)}</td><td><button class="btn s r" onclick="tplColDel(${i})">حذف</button></td></tr>`).join('')||'<tr><td colspan="3" class="mut">مفيش أعمدة بعد.</td></tr>'}</table></div>`;
 }
 h+=`</div>`;
 h+=`<div class="box"><div class="top"><h3>خانات مفردة على الصفحة ${TS.pg+1}</h3></div>
 <div class="noprint" style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
  <label>البيان<select id="tpa">${CFIELDS.concat(DFIELDS).concat(FIELDS).map(f=>`<option value="${f[0]}">${f[1]}</option>`).join('')}</select></label>
  <label>حجم الخط<input id="tpf" type="number" value="11" min="6" max="40" style="min-width:70px"></label>
  <label>المحاذاة<select id="tpal"><option value="left">تبدأ من النقطة</option><option value="right">تنتهي عند النقطة</option><option value="center">متوسطة على النقطة</option></select></label>
  <button class="btn s" onclick="tplAddMode()">➕ إضافة خانة — اضغط على الصفحة</button>
 </div>${TS.msg?`<p class="mut" style="color:var(--acc2)">${E(TS.msg)}</p>`:''}
 <div id="tpgW" style="position:relative;display:inline-block;max-width:100%;margin-top:10px">
  <img id="tpgI" src="${cur}" style="display:block;width:100%;max-width:900px;border:1px solid var(--line);cursor:crosshair">
  ${(d.pos||[]).map((q,i)=>{if((q.pg==null?0:q.pg)!==TS.pg)return '';return `<div class="tpm" data-i="${i}" style="position:absolute;left:${q.x}%;top:${q.y}%;transform:translate(0,-100%);background:#e0e7ffdd;border:1px solid #4338ca;color:#1e1b4b;font-size:11px;padding:1px 4px;border-radius:4px;white-space:nowrap;cursor:move;user-select:none">${E(FLABEL[q.s]||q.s)}</div>`}).join('')}
  ${tbl&&(tbl.pg==null?0:tbl.pg)===TS.pg?(tbl.cols||[]).map((c,i)=>`<div class="tpc" data-c="${i}" style="position:absolute;left:${c.x}%;top:${tbl.y1||0}%;transform:translate(-50%,-100%);background:#dcfce7dd;border:1px solid #15803d;color:#14532d;font-size:10px;padding:0 3px;border-radius:3px;white-space:nowrap;cursor:move;user-select:none">${E(FLABEL[c.s]||c.s)}</div>`).join('')+Array.from({length:Math.min(40,(tbl.rows||0))},(_,r)=>r?`<div style="position:absolute;left:0;right:0;top:${(tbl.y1||0)+r*(tbl.dy||0)}%;border-top:1px dashed #22c55e55;pointer-events:none"></div>`:'').join(''):''}
 </div>
 <div class="tw" style="margin-top:12px"><table><tr><th>البيان</th><th>الصفحة</th><th>الموضع</th><th>حجم الخط</th><th>أقصى عرض %</th><th>المحاذاة</th><th></th></tr>
 ${(d.pos||[]).map((q,i)=>`<tr><td>${E(FLABEL[q.s]||q.s)}</td><td>${(q.pg==null?0:q.pg)+1}</td><td>${(+q.x).toFixed(1)}% , ${(+q.y).toFixed(1)}%</td>
  <td><input type="number" value="${q.fs}" min="6" max="40" style="min-width:60px" oninput="tplPosSet(${i},'fs',+this.value)"></td>
  <td><input type="number" value="${q.w||0}" min="0" max="100" step="0.5" style="min-width:65px" oninput="tplPosSet(${i},'w',+this.value)" title="أقصى عرض % — لو القيمة أطول بيتصغّر الخط"></td>
  <td><select onchange="tplPosSet(${i},'al',this.value)">${['left','right','center'].map(a=>`<option value="${a}" ${q.al===a?'selected':''}>${a==='left'?'شمال':a==='right'?'يمين':'وسط'}</option>`).join('')}</select></td>
  <td><button class="btn s r" onclick="tplPosDel(${i})">حذف</button></td></tr>`).join('')||'<tr><td colspan="6" class="mut">مفيش خانات مفردة.</td></tr>'}
 </table></div></div><div class="noprint"><button class="btn" onclick="tplSave()">حفظ النموذج</button></div>`;
 $('#main').innerHTML=h;
 bindPlace();
}
function bindPlace(){
 const w=document.getElementById('tpgW'),img=document.getElementById('tpgI');if(!w||!img)return;
 const pct=ev=>{const r=img.getBoundingClientRect();return{x:Math.round((ev.clientX-r.left)/r.width*10000)/100,y:Math.round((ev.clientY-r.top)/r.height*10000)/100}};
 img.onclick=ev=>{
  const a=TS.add;if(!a)return;
  const p=pct(ev),d=TS.draft;
  if(a.kind==='col'){
   d.tbl=d.tbl||{pg:TS.pg,y1:null,dy:0,rows:12,fs:10,cols:[]};
   if(d.tbl.y1==null)d.tbl.y1=p.y;
   d.tbl.cols=d.tbl.cols||[];
   d.tbl.cols.push({s:a.f,x:p.x,al:'center',fs:10});
   TS.msg='اتضاف عمود '+FLABEL[a.f]+' في أول صف. اختار العمود اللي بعده، ولما تخلص اضغط «تحديد ارتفاع الصف بالماوس».';
   vPlace();return;
  }
  if(a.kind==='row2'){
   const t=d.tbl;if(t&&t.y1!=null&&p.y>t.y1){t.dy=Math.round((p.y-t.y1)*100)/100;TS.msg='ارتفاع الصف اتحدد: '+t.dy+'% — عدد الصفوف '+t.rows}
   TS.add=null;vPlace();return;
  }
  d.pos=d.pos||[];
  d.pos.push({s:a.f,x:p.x,y:p.y,fs:a.fs,al:a.al,pg:TS.pg,w:a.w||0});
  TS.msg='اتضافت خانة '+FLABEL[a.f]+'.';
  vPlace();
 };
 const drag=(el,get,set)=>{el.addEventListener('pointerdown',ev=>{
   ev.preventDefault();ev.stopPropagation();
   const r=img.getBoundingClientRect();
   const move=e2=>{const x=Math.max(0,Math.min(100,(e2.clientX-r.left)/r.width*100)),y=Math.max(0,Math.min(100,(e2.clientY-r.top)/r.height*100));
    set(Math.round(x*100)/100,Math.round(y*100)/100);el.style.left=x+'%';el.style.top=y+'%'};
   const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);vPlace()};
   window.addEventListener('pointermove',move);window.addEventListener('pointerup',up)})};
 w.querySelectorAll('.tpm').forEach(el=>{const i=+el.dataset.i;drag(el,null,(x,y)=>{TS.draft.pos[i].x=x;TS.draft.pos[i].y=y})});
 w.querySelectorAll('.tpc').forEach(el=>{const i=+el.dataset.c;drag(el,null,(x,y)=>{TS.draft.tbl.cols[i].x=x;if(TS.draft.tbl.y1!=null&&Math.abs(y-TS.draft.tbl.y1)>1)TS.draft.tbl.y1=y})});
}
window.tplAddMode=()=>{
 const s=document.getElementById('tpa'),f=document.getElementById('tpf'),a=document.getElementById('tpal');
 TS.add={kind:'pos',f:(s&&s.value)||'name',fs:+((f&&f.value)||11),al:(a&&a.value)||'left',w:12};
 TS.msg='اضغط على الصفحة في المكان اللي خانة «'+(FLABEL[TS.add.f]||'')+'» تتكتب فيه.';
 vPlace();
};
window.tplColMode=()=>{const s=document.getElementById('tca');TS.add={kind:'col',f:(s&&s.value)||'name'};TS.msg='اضغط في أول صف عند العمود الجديد.';vPlace()};
window.tplRow2Mode=()=>{if(!TS.draft.tbl){alert('أضف الجدول الأول');return}TS.add={kind:'row2'};TS.msg='اضغط في نفس العمود بس في الصف التاني عشان نحسب ارتفاع الصف.';vPlace()};
window.tplTblNew=()=>{TS.draft.tbl={pg:TS.pg,y1:null,dy:3.4,rows:12,fs:10,cols:[]};TS.add={kind:'col',f:'insno'};TS.msg='اضغط في أول صف عند أول عمود (مثلاً الرقم التأميني).';vPlace()};
window.tplTblDel=()=>{TS.draft.tbl=null;TS.add=null;vPlace()};
window.tplTblRows=v=>{if(TS.draft.tbl)TS.draft.tbl.rows=Math.max(1,Math.min(40,+v||1))};
window.tplTblDy=v=>{if(TS.draft.tbl)TS.draft.tbl.dy=+v||0};
window.tplColDel=i=>{TS.draft.tbl.cols.splice(i,1);vPlace()};
window.tplCst=(k,v)=>{TS.draft.cst=TS.draft.cst||{};TS.draft.cst[k]=v};
window.tplOr=v=>{TS.draft.or=v};
window.tplNum=v=>{TS.draft.nm=+v||0};
window.tplPg=i=>{TS.pg=i;TS.msg='';vPlace()};
window.tplPosSet=(i,k,v)=>{TS.draft.pos[i][k]=v;if(k==='al')vPlace()};
window.tplPosDel=i=>{TS.draft.pos.splice(i,1);vPlace()};
window.tplPreset=()=>{
 const d=TS.draft;if(!d||!d.pages||d.pages.length<2){alert('ارفع صفحتين الأول');return}
 Object.assign(d,{or:'l',nm:0,pos:PRESET_S2.pos.map(x=>({...x})),tbl:JSON.parse(JSON.stringify(PRESET_S2.tbl)),cst:Object.assign({},(d.cst||{}),PRESET_S2.cst)});
 if(!d.cst.c_name){const D=DD();if(D.decLH&&D.decLH.company)d.cst.c_name=D.decLH.company}
 TS.pg=0;TS.msg='تم تطبيق إعداد س2: صفحة الإقرار + صفحة النموذج. راجع الخانات بالماوس وعدّل اللي محتاج.';
 vPlace();
};
/* ===== حفظ / فتح / حذف ===== */
window.tplSave=async()=>{
 const d=TS.draft;if(!d)return;
 const nmEl=document.getElementById('tpn'),nm=((nmEl&&nmEl.value)||d.n||'').trim();
 if(!nm){alert('اكتب اسم النموذج');return}
 if(d.k!=='page'&&!(d.f||[]).length){alert('القالب مافيهوش علامات، مش هينفع يتملا');return}
 if(d.k==='page'&&!(d.pos||[]).length){alert('حدد مكان خانة واحدة على الأقل على الصفحة');return}
 TS.busy='جارٍ حفظ النموذج...';RENDER();
 const t={id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:nm,k:d.k,dt:(d.dt||'other'),nm:(+d.nm||0),or:d.or||'p',div:(+d.div>1?+d.div:1.3),f:d.f||[],pos:d.pos||[],tbl:d.tbl||null,cst:d.cst||{},fx:d.fx||{},dg:d.dg||[],pg:(d.pages||[]).length,data:d.data||'',pages:d.pages||[]};
 try{
  const r=await window.TPLIO.put(t);
  if(!r||!r.ok)throw new Error((r&&r.err)||'فشل الحفظ');
  TS.draft=null;TS.view='list';TS.items=null;TS.busy='';TS.msg='';
  await listLoad();
 }catch(e){TS.busy='';alert('تعذر حفظ النموذج: '+(e&&(e.code||e.message)||e));vList()}
};
window.tplDel=async(id,nm)=>{
 if(!canDel()){alert('حذف النماذج للمدير أو مين عنده صلاحية مرتبات كاملة');return}
 if(!confirm('حذف النموذج «'+nm+'»؟'))return;
 TS.busy='جارٍ الحذف...';vList();
 try{const r=await window.TPLIO.del(id);if(!r||!r.ok)throw new Error((r&&r.err)||'فشل الحذف');
  TS.items=null;TS.busy='';await listLoad()}
 catch(e){TS.busy='';alert('تعذر الحذف: '+(e&&(e.code||e.message)||e));vList()}
};
window.tplOpen=async(id)=>{
 TS.busy='جارٍ فتح النموذج...';TS.view='list';vList();
 try{
  const r=await window.TPLIO.get(id);
  if(!r||!r.ok)throw new Error((r&&r.err)||'مش موجود');
  TS.cur=r.tpl;TS.out=null;TS.busy='';TS.view='gen';
  const D=DD(),emps=(D.emp||[]).slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));
  if(!TS.emp&&emps.length)TS.emp=emps[0].id;
  if(!TS.mo)TS.mo=((PYM0()||String(TODAYV()).slice(0,7)));
  RENDER();
 }catch(e){TS.busy='';alert('تعذر فتح النموذج: '+(e&&(e.code||e.message)||e));vList()}
};
/* ===== شاشة الإنشاء ===== */
function vGen(){
 const t=TS.cur;if(!t)return window.tplBack();
 const D=DD(),emps=(D.emp||[]).slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));
 if(!TS.emp&&emps.length)TS.emp=emps[0].id;
 if(!TS.mo)TS.mo=((PYM0()||String(TODAYV()).slice(0,7)));
 const isPage=t.k==='page',multi=!!(t.tbl&&t.tbl.cols&&t.tbl.cols.length);
 const usesCo=!isPage&&(t.f||[]).some(x=>/^co_/.test(String(x.s||'')));
 const sel=TS.sel||[];
 /* لو المستند فيه أي علامة بتتحسب من المرتب، لازم يكون فيه صافي محسوب فعليًا */
 const payUsed=[].concat(t.f||[],t.pos||[],(t.tbl&&t.tbl.cols)||[]).map(x=>({s:String(x.s||''),n:String(x.p||FLABEL[x.s]||x.s||'')})).filter(x=>PAYSRC.indexOf(x.s)>=0);
 let payBad=[];
 if(payUsed.length){const ids=multi?sel:[TS.emp];payBad=ids.map(id=>emps.find(x=>x.id===id)).filter(Boolean).filter(e=>!payReady(e,TS.mo).ok)}
 if(!TS.dd&&!TS.dm&&!TS.dy){const p=String(TODAYV()).split('-');TS.dy=p[0].slice(2);TS.dm=p[1];TS.dd=p[2]}
 let h=`<div class="top"><h2>📄 ${E(t.n)}</h2><div class="noprint"><button class="btn g" onclick="tplBack()">رجوع للقائمة</button></div></div>`;
 if(TS.busy)h+=`<div class="al">${E(TS.busy)}</div>`;
 h+=`<div class="box noprint">`;
 if(multi){
  h+=`<h3>الموظفين اللي هيتطبعوا في الجدول (${sel.length} مختار)</h3>
  <p class="mut">الترتيب هنا هو ترتيب الصفوف. الصفحة بتاخد ${+t.tbl.rows||12} صف — لو اخترت أكتر، البرنامج يطلع صفحة إضافية بالباقي.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:start">
   <select id="tsel" multiple size="10" style="min-width:320px;height:auto" onchange="tplSelPick(this)">${emps.map(e=>`<option value="${e.id}" ${sel.indexOf(e.id)>=0?'selected':''}>${E(e.name)}${e.code?' — '+E(e.code):''}${e.insno?' — تأميني '+E(e.insno):''}</option>`).join('')}</select>
   <div style="display:flex;flex-direction:column;gap:6px">
    <button class="btn s" onclick="tplSelAll()">تحديد الكل</button>
    <button class="btn s g" onclick="tplSelNone()">مسح التحديد</button>
    <button class="btn s g" onclick="tplSelInsured()">اللي ليهم أجر تأميني بس</button>
   </div>
  </div>`;
 }else{
  h+=`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
   <label>الموظف<select id="tpe" onchange="tplEmp(this.value)">${emps.map(e=>`<option value="${e.id}" ${TS.emp===e.id?'selected':''}>${E(e.name)}${e.code?' — '+E(e.code):''}</option>`).join('')||'<option value="">مفيش موظفين</option>'}</select></label>`;
 }
 if(!isPage)h+=`<label>شهر المرتب<input type="month" id="tpm" value="${E(TS.mo)}" onchange="tplMo(this.value)"></label>`;
 h+=`</div>`;
 /* بيانات الشركة والتاريخ على شاشة العقد نفسها — نفس سجلات «الشركات» (hr_co) */
 if(!isPage){
  const showCo=usesCo||t.dt==='contract';
  let coPart='';
  if(showCo){
   const cos=TS.cos||[];
   if(TS.cos===null)coLoad().then(()=>{if(CURV()==='tpl')RENDER()});
   if(!TS.coSel&&cos.length)TS.coSel=cos[0].id;
   if(!TS.coDraft||TS.coDraftFor!==TS.coSel){const c=cos.find(x=>x.id===TS.coSel)||{};TS.coDraft={n:c.n||'',own:c.own||'',cr:c.cr||'',addr:c.addr||''};TS.coDraftFor=TS.coSel}
   const cd=TS.coDraft||{};
   coPart=`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-bottom:10px">
    <label>الشركة<select id="tpco" onchange="tplCo(this.value)">${cos.map(c=>`<option value="${c.id}" ${TS.coSel===c.id?'selected':''}>${E(c.n)}</option>`).join('')||'<option value="">مفيش شركات محفوظة</option>'}</select></label>
    <label>اسم الشركة<input id="cofn" value="${E(cd.n||'')}" oninput="tplCoF('n',this.value)"></label>
    <label>صاحب العمل / المدير المسؤول<input id="cofo" value="${E(cd.own||'')}" oninput="tplCoF('own',this.value)"></label>
    <label>السجل التجاري<input id="cofc" value="${E(cd.cr||'')}" oninput="tplCoF('cr',this.value)"></label>
    <label>عنوان الشركة<input id="cofa" value="${E(cd.addr||'')}" oninput="tplCoF('addr',this.value)"></label>
    <button class="btn s" onclick="tplCoSaveInline(0)">حفظ التعديلات</button>
    <button class="btn s g" onclick="tplCoSaveInline(1)">➕ إضافة كشركة جديدة</button>
   </div>`;
  }
  h+=`<div class="box noprint" style="margin-top:12px"><div class="top"><h3>بيانات الشركة والتاريخ</h3><span class="mut">${showCo?'بتتحفظ في «الشركات» وتتختار تلقائيًا':'بتتحط مكان العلامات في المستند'}</span></div>
  ${coPart}
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
   <label>تاريخ العقد<input type="date" id="tpd" value="${E(TS.docDate||LTODAY())}" onchange="tplDate(this.value)"></label>
   <label>معامل أجر الاشتراك<input type="number" step="0.01" min="1" value="${E(DIV())}" onchange="tplDiv(this.value)" style="max-width:90px"></label>
   <span class="mut">${E(WDAY(TS.docDate||LTODAY()))} — مكان {{التاريخ}} و{{اليوم}}</span>
  </div>
  ${TS.msg?`<p class="mut" style="color:var(--acc2)">${E(TS.msg)}</p>`:''}</div>`;
 }
 if(isPage){
  h+=`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-top:10px">
   <label>يوم التحرير<input type="number" min="1" max="31" value="${E(TS.dd)}" style="min-width:70px" onchange="tplDt('dd',this.value)"></label>
   <label>شهر التحرير<input type="number" min="1" max="12" value="${E(TS.dm)}" style="min-width:70px" onchange="tplDt('dm',this.value)"></label>
   <label>سنة التحرير (رقمين)<input type="number" min="0" max="99" value="${E(TS.dy)}" style="min-width:70px" onchange="tplDt('dy',this.value)"></label>
   <label>شهر المرتب<input type="month" value="${E(TS.mo)}" onchange="tplMo(this.value)"></label>
  </div>`;
 }
 if(payBad.length)h+=`<div class="al" style="color:var(--bad);border-color:var(--bad)">مش هينفع أطلع المستند: الصافي مش متاح لـ ${payBad.slice(0,5).map(e=>E(e.name)).join('، ')}${payBad.length>5?' وغيره':''} في شهر ${E(TS.mo||'—')} — المستند فيه علامات بتتحسب من المرتب (${payUsed.slice(0,5).map(x=>E(x.n)).join('، ')}). راجع بيانات المرتب أو اختار شهر تاني.</div>`;
 h+=`<div style="margin-top:10px"><button class="btn"${payBad.length?' disabled style="opacity:.45;cursor:not-allowed"':''} onclick="tplGen()">إنشاء المستند</button></div>
  <p class="mut" style="margin-top:6px">${isPage?'القيم بتترسم على صفحة النموذج في الأماكن اللي حددتها.':'القيم بتتحط مكان العلامات جوه القالب، والتنسيق زي ما هو في ملفك.'}</p></div>`;
 if(TS.out)h+=TS.out.html;
 $('#main').innerHTML=h;
}
const coObj=()=>(TS.cos||[]).find(c=>c.id===TS.coSel)||null;
window.tplCo=v=>{TS.coSel=v;TS.coDraft=null;TS.coDraftFor=null;TS.out=null;vGen()};
window.tplCoF=(k,v)=>{TS.coDraft=TS.coDraft||{};TS.coDraft[k]=v};
window.tplDate=v=>{TS.docDate=v||LTODAY();TS.out=null;vGen()};
window.tplDiv=async v=>{const t=TS.cur;if(!t)return;const d=+v>1?+v:1.3;t.div=d;
 try{const r=await window.TPLIO.put(t);TS.msg=(r&&r.ok)?'اتحفظ معامل أجر الاشتراك مع النموذج.':'المعامل اتطبق على المستند ده، بس مش قادر أحفظه مع النموذج (محتاج صلاحية تعديل الإعدادات).'}
 catch(e){TS.msg='المعامل اتطبق على المستند ده، بس مش قادر أحفظه مع النموذج.'}
 TS.out=null;vGen();};
/* حفظ الشركة من شاشة العقد — نفس سجل «الشركات» بالظبط، مفيش سجل تاني */
window.tplCoSaveInline=async nw=>{
 const d=TS.coDraft||{},n=String(d.n||'').trim();
 if(!n){alert('اكتب اسم الشركة');return}
 const cur=(TS.cos||[]).find(c=>c.id===TS.coSel);
 const rec={id:(!nw&&cur)?cur.id:('co'+Date.now().toString(36)+Math.random().toString(36).slice(2,4)),n:n,own:d.own||'',cr:d.cr||'',addr:d.addr||'',at:new Date().toISOString()};
 try{const r=await window.COIO.put(rec);if(!r||!r.ok)throw new Error((r&&r.err)||'فشل الحفظ');
  TS.coSel=rec.id;TS.out=null;await coLoad();
  const sc=(TS.cos||[]).find(x=>x.id===TS.coSel)||{};TS.coDraft={n:sc.n||'',own:sc.own||'',cr:sc.cr||'',addr:sc.addr||''};TS.coDraftFor=TS.coSel;
  TS.msg=nw?'اتضافت شركة جديدة.':'اتحفظت بيانات الشركة.';vGen();
 }catch(e){alert('تعذر حفظ الشركة: '+(e&&(e.code||e.message)||e))}
};
window.tplGoCo=()=>{TS.view='co';TS.coDraft=null;if(TS.cos===null)coLoad().then(()=>{if(CURV()==='tpl')RENDER()});RENDER()};
window.tplCoEdit=id=>{TS.coDraft=id?Object.assign({},(TS.cos||[]).find(c=>c.id===id)||{}):null;vCo()};
window.tplCoSave=async()=>{
 const g=k=>{const el=document.getElementById(k);return el?String(el.value||'').trim():''};
 const n=g('con');if(!n){alert('اكتب اسم الشركة');return}
 const d=TS.coDraft||{};
 const rec={id:d.id||('co'+Date.now().toString(36)+Math.random().toString(36).slice(2,4)),n:n,own:g('coo'),cr:g('coc'),addr:g('coa'),at:new Date().toISOString()};
 try{const r=await window.COIO.put(rec);
  if(!r||!r.ok)throw new Error((r&&r.err)||'فشل الحفظ');
  TS.coDraft=null;await coLoad();TS.coSel=rec.id;vCo();
 }catch(e){alert('تعذر حفظ الشركة: '+(e&&(e.code||e.message)||e))}
};
window.tplCoDel=async id=>{
 if(!canDel()){alert('حذف الشركات للمدير أو مين عنده صلاحية مرتبات كاملة');return}
 if(!confirm('حذف الشركة؟'))return;
 try{const r=await window.COIO.del(id);if(!r||!r.ok)throw new Error((r&&r.err)||'فشل الحذف');
  await coLoad();if(TS.coSel===id)TS.coSel='';vCo();
 }catch(e){alert('تعذر الحذف: '+(e&&(e.code||e.message)||e))}
};
function vCo(){
 if(!window.ME)return waitAcc();
 const items=TS.cos||[],d=TS.coDraft||null,can=canManage();
 let h=`<div class="top"><h2>🏢 شركات المستندات</h2><div class="noprint"><button class="btn g" onclick="tplBack()">رجوع للنماذج</button></div></div>`;
 h+=`<div class="box"><p class="mut">بيانات الشركة اللي بتتكتب في عقد العمل. تكتبها مرة واحدة هنا؛ ولو بتكتب عقود لأكتر من شركة، ضيف كل شركة واختارها وقت إنشاء العقد. العلامات في قالب Word: ${COF.map(f=>`<code>{{${f[1]}}}</code>`).join(' ')}</p>`;
 if(!can)h+=`<div class="al">إضافة أو تعديل الشركات لمين عنده صلاحية تعديل المرتبات (أو المدير). حسابك: ${E((window.ME&&window.ME.role)||'غير محدد')} · صلاحية المرتبات: ${E(payLvl())}</div>`;
 if(can)h+=`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
  <label>اسم الشركة<input id="con" value="${E(d?d.n:'')}" style="min-width:220px"></label>
  <label>اسم صاحب العمل أو المدير المسؤول<input id="coo" value="${E(d?d.own:'')}" style="min-width:240px"></label>
  <label>السجل التجاري<input id="coc" value="${E(d?d.cr:'')}"></label>
  <label>عنوان الشركة<input id="coa" value="${E(d?d.addr:'')}" style="min-width:260px"></label>
  <button class="btn" onclick="tplCoSave()">${d?'حفظ التعديل':'إضافة شركة'}</button>
  ${d?'<button class="btn g" onclick="tplCoEdit(\'\')">إلغاء</button>':''}
 </div>`;
 h+=`</div><div class="box"><div class="tw"><table><tr><th>الشركة</th><th>صاحب العمل / المدير</th><th>السجل التجاري</th><th>العنوان</th><th></th></tr>
 ${items.map(c=>`<tr><td><b>${E(c.n)}</b></td><td>${E(c.own||'')}</td><td>${E(c.cr||'')}</td><td>${E(c.addr||'')}</td>
  <td class="noprint">${can?`<button class="btn s" onclick="tplCoEdit('${c.id}')">تعديل</button> <button class="btn s r" onclick="tplCoDel('${c.id}')">حذف</button>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="mut">مفيش شركات محفوظة بعد.</td></tr>'}
 </table></div></div>`;
 $('#main').innerHTML=h;
}
window.tplFxEdit=async id=>{
 TS.busy='جارٍ فتح النموذج...';TS.view='list';vList();
 try{
  const r=await window.TPLIO.get(id);
  if(!r||!r.ok)throw new Error((r&&r.err)||'مش موجود');
  const t=r.tpl;t.fx=t.fx||{};
  const fxFields=(t.f||[]).filter(x=>x.s==='fixed');
  if(!fxFields.length){TS.busy='';alert('النموذج ده مافيهوش بيانات ثابتة — كل علاماته من بيانات الموظف أو الشركة.');vList();return}
  TS.fxDraft=t;TS.busy='';TS.view='fx';RENDER();
 }catch(e){TS.busy='';alert('تعذر فتح النموذج: '+(e&&(e.code||e.message)||e));vList()}
};
window.tplFxSet=(p,v)=>{if(TS.fxDraft){TS.fxDraft.fx=TS.fxDraft.fx||{};TS.fxDraft.fx[p]=v}};
window.tplFxSave=async()=>{
 const t=TS.fxDraft;if(!t)return;
 TS.busy='جارٍ الحفظ...';vFx();
 try{
  const r=await window.TPLIO.put(t);
  if(!r||!r.ok)throw new Error((r&&r.err)||'فشل الحفظ');
  TS.fxDraft=null;TS.busy='';TS.items=null;TS.view='list';await listLoad();TS.msg='اتحفظت البيانات الثابتة.';
 }catch(e){TS.busy='';alert('تعذر الحفظ: '+(e&&(e.code||e.message)||e));vFx()}
};
window.tplFxBack=()=>{TS.fxDraft=null;TS.view='list';RENDER()};
function vFx(){
 const t=TS.fxDraft;if(!t)return window.tplFxBack();
 const fxFields=(t.f||[]).filter(x=>x.s==='fixed'),fx=t.fx||{};
 const empty=fxFields.filter(x=>!String(fx[x.p]||'').trim()).length;
 let h=`<div class="top"><h2>🧾 البيانات الثابتة — ${E(t.n)}</h2><div class="noprint"><button class="btn g" onclick="tplFxBack()">رجوع</button></div></div>`;
 if(TS.busy)h+=`<div class="al">${E(TS.busy)}</div>`;
 h+=`<div class="box"><p class="mut">البيانات دي بتتحفظ مع النموذج وبتتكرر في كل مستند بتعمله منه. عدّلها هنا في أي وقت.</p>
 <div class="tw"><table><tr><th>البيان</th><th>القيمة</th></tr>
 ${fxFields.map(x=>`<tr><td><code>{{${E(x.p)}}}</code></td><td><input style="min-width:340px" value="${E(fx[x.p]||'')}" oninput="tplFxSet('${E(x.p).replace(/'/g,'')}',this.value)"></td></tr>`).join('')}
 </table></div>${empty?`<p class="mut" style="color:var(--warn)">${empty} بيان لسه فاضي — هيطلع فاضي في المستند.</p>`:''}
 </div><div class="noprint"><button class="btn" onclick="tplFxSave()">حفظ</button></div>`;
 $('#main').innerHTML=h;
}
window.tplEmp=v=>{TS.emp=v;TS.out=null;vGen()};
window.tplMo=v=>{TS.mo=v;TS.out=null;vGen()};
window.tplDt=(k,v)=>{TS[k]=v};
window.tplSelPick=sel=>{TS.sel=[...sel.selectedOptions].map(o=>o.value);vGen()};
window.tplSelAll=()=>{const D=DD();TS.sel=(D.emp||[]).map(e=>e.id);vGen()};
window.tplSelNone=()=>{TS.sel=[];vGen()};
window.tplSelInsured=()=>{const D=DD();TS.sel=(D.emp||[]).filter(e=>+e.ins>0).map(e=>e.id);vGen()};
const dlBlob=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)};
const safeName=s=>String(s||'').replace(/[\/:*?"<>|]+/g,'-').slice(0,80);
window.tplGen=async()=>{
 const t=TS.cur;if(!t)return;
 const D=DD(),all=D.emp||[];
 const mo=TS.mo||(PYM0()||String(TODAYV()).slice(0,7));
 TS.busy='جارٍ إنشاء المستند...';TS.out=null;vGen();
 try{
  const payUsed=[].concat(t.f||[],t.pos||[],(t.tbl&&t.tbl.cols)||[]).map(x=>({s:String(x.s||''),n:String(x.p||FLABEL[x.s]||x.s||'')})).filter(x=>PAYSRC.indexOf(x.s)>=0);
  if(payUsed.length){
   const ids=(t.k==='page'&&t.tbl&&t.tbl.cols&&t.tbl.cols.length)?(TS.sel||[]):[TS.emp];
   const list=ids.map(id=>all.find(x=>x.id===id)).filter(Boolean);
   if(!list.length)throw new Error('اختار موظف');
   const bad=list.filter(e=>!payReady(e,mo).ok);
   if(bad.length)throw new Error('الصافي مش متاح لـ '+bad.slice(0,5).map(e=>e.name).join('، ')+(bad.length>5?' وغيره':'')+' في شهر '+mo+'. المستند فيه علامات بتتحسب من المرتب: '+payUsed.slice(0,6).map(x=>x.n).join('، ')+'. راجع بيانات المرتب أو اختار شهر تاني.');
  }
  if(t.k==='docx'){
   const e=all.find(x=>x.id===TS.emp);if(!e)throw new Error('اختار موظف');
   if(typeof JSZip==='undefined'||typeof mammoth==='undefined')throw new Error('مكتبات Word مش محملة، اتأكد من الاتصال بالإنترنت');
   const blob=await docxFill(t.data,mapValues(t,e,mo,coObj())),buf=await blob.arrayBuffer();
   const html=(await mammoth.convertToHtml({arrayBuffer:buf})).value;
   TS.out={html:`<div class="box"><div class="top"><h3>المستند — ${E(e.name)}</h3><span class="noprint"><button class="btn s" onclick="tplDl()">⬇ تحميل Word</button><button class="btn s g" onclick="tplPrint()">🖨 طباعة / PDF</button></span></div>
    <div class="al" style="color:var(--warn)">الطباعة من هنا تقريبية. لو التنسيق مهم، حمّل ملف Word واطبع منه — هو نفس قالبك بالحرف.</div>
    <div class="tpprev" style="line-height:1.8">${html}</div></div>`,blob,fn:safeName(t.n+' - '+e.name)+'.docx',print:html};
  }else if(t.k==='xlsx'){
   const e=all.find(x=>x.id===TS.emp);if(!e)throw new Error('اختار موظف');
   if(typeof JSZip==='undefined')throw new Error('مكتبة Excel مش محمولة، اتأكد من الاتصال بالإنترنت');
   const vv=fieldValues(t,e,mo,coObj());
   const bad=dgIssues(t,vv).filter(x=>x.sev==='error');
   if(bad.length)throw new Error(bad.map(dgMsg).join(' · '));
   const res=await xlsxFillRaw(t.data,mapValues(t,e,mo,coObj()),vv,t.dg||[]);
   const bytes=res.bytes;
   const warns=(res.warnings||[]).map(dgMsg).join(' · ');
   const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
   const wb=XLSX.read(bytes,{type:'array'});
   let prev='';
   wb.SheetNames.forEach(n=>{const ws=wb.Sheets[n],aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
    prev+=`<h4 style="margin:10px 0 4px">${E(n)}</h4><div class="tw"><table>${aoa.slice(0,40).map(r=>`<tr>${r.slice(0,14).map(c=>`<td>${E(typeof c==='number'?NUM(c):c)}</td>`).join('')}</tr>`).join('')}</table></div>`});
   TS.out={html:`<div class="box"><div class="top"><h3>المستند — ${E(e.name)}</h3><span class="noprint"><button class="btn s" onclick="tplDl()">⬇ تحميل Excel</button><button class="btn s g" onclick="tplPrint()">🖨 طباعة / PDF</button></span></div>${warns?`<div class="al" style="color:var(--warn)">${E(warns)}</div>`:''}${prev}</div>`,blob,fn:safeName(t.n+' - '+e.name)+'.xlsx',print:prev};
  }else{
   const multi=!!(t.tbl&&t.tbl.cols&&t.tbl.cols.length);
   let sel=multi?(TS.sel||[]):[TS.emp];
   if(!sel.length)throw new Error('اختار موظف واحد على الأقل');
   const emps=sel.map(id=>all.find(x=>x.id===id)).filter(Boolean);
   if(!emps.length)throw new Error('الموظفين المختارين مش موجودين');
   const dt={d:TS.dd||'',m:TS.dm||'',y:TS.dy||''};
   const base=pageValues(t,emps[0],mo,dt);
   const rowsAll=emps.map(e=>values(e,mo,t.nm===1));
   const per=multi?Math.max(1,+t.tbl.rows||12):0;
   const batches=[];if(multi){for(let i=0;i<rowsAll.length;i+=per)batches.push(rowsAll.slice(i,i+per))}else batches.push([]);
   const sheets=[],n=t.pages||[];
   for(let p=0;p<n.length;p++){
    if(multi&&(t.tbl.pg==null?0:t.tbl.pg)===p){batches.forEach(b=>sheets.push({p:p,rows:b}))}
    else sheets.push({p:p,rows:[]});
   }
   const pages=[];
   for(const sh of sheets)pages.push(await compose(n[sh.p],t.pos,base,multi?t.tbl:null,sh.rows,sh.p));
   const html=pages.map(c=>`<div style="margin:8px 0"><img src="${c.toDataURL('image/jpeg',0.9)}" style="width:100%;max-width:760px;border:1px solid var(--line)"></div>`).join('');
   const over=multi&&rowsAll.length>per?`<div class="al" style="color:var(--warn)">الصفحة بتاخد ${per} صف — ${rowsAll.length} موظف طلعوا في ${batches.length} صفحة.</div>`:'';
   const who=multi?`${emps.length} موظف`:emps[0].name;
   TS.out={html:`<div class="box"><div class="top"><h3>المستند — ${E(who)}</h3><span class="noprint"><button class="btn s" onclick="tplDlImg()">⬇ تنزيل صور الصفحات</button><button class="btn s g" onclick="tplPrint()">🖨 طباعة / PDF</button></span></div>${over}${html}</div>`,pages,fn:safeName(t.n+' - '+who),print:'',or:t.or||'p'};
  }
  TS.busy='';vGen();
 }catch(x){TS.busy='';alert('تعذر إنشاء المستند: '+(x&&x.message||x));vGen()}
};
window.tplDl=()=>{if(TS.out&&TS.out.blob)dlBlob(TS.out.blob,TS.out.fn)};
window.tplDlImg=()=>{
 if(!TS.out||!TS.out.pages)return;
 TS.out.pages.forEach((c,i)=>{c.toBlob(b=>dlBlob(b,TS.out.fn+(TS.out.pages.length>1?' - '+(i+1):'')+'.jpg'),'image/jpeg',0.92)});
};
/* ===== الطباعة / PDF ===== */
window.tplPrint=()=>{
 if(!TS.out)return;
 const t=TS.cur||{};
 let o=document.getElementById('tpPv');
 if(!o){o=document.createElement('div');o.id='tpPv';document.body.appendChild(o)}
 if(!document.getElementById('tpCss')){
  const st=document.createElement('style');st.id='tpCss';st.textContent=`
  #tpPv{position:fixed;inset:0;background:#111827;z-index:9998;overflow:auto;padding:12px}
  #tpPv .tp-bar{display:flex;gap:8px;align-items:center;background:#1f2937;color:#e5e7eb;padding:8px 12px;border-radius:8px;margin-bottom:10px;font:14px Tahoma,Arial,sans-serif}
  #tpPv .tp-bar b{color:#fff}
  #tpPv .tp-sheet{background:#fff;width:210mm;min-height:297mm;margin:0 auto 12px;box-shadow:0 6px 24px #0009;box-sizing:border-box;overflow:hidden}
  #tpPv .tp-sheet img{display:block;width:210mm;height:297mm}
  #tpPv .tp-sheet.tp-l{width:297mm;min-height:210mm}
  #tpPv .tp-sheet.tp-l img{width:297mm;height:210mm}
  #tpPv .tp-in{padding:12mm 14mm;font:14px Tahoma,Arial,sans-serif;line-height:1.85;color:#000}
  #tpPv .tp-in table{width:100%;border-collapse:collapse}#tpPv .tp-in td,#tpPv .tp-in th{border:1px solid #999;padding:3px 5px;font-size:11px}
  @media print{
   html body>*:not(#tpPv){display:none!important}
   html body>#tpPv{display:block!important;position:static!important;background:#fff!important;padding:0!important;overflow:visible!important}
   #tpPv .tp-bar{display:none!important}
   #tpPv .tp-sheet{box-shadow:none!important;margin:0!important;width:210mm!important;min-height:297mm;page:tpdoc}
   #tpPv .tp-sheet.tp-l{width:297mm!important;height:210mm!important;page:tpdocl}
   @page tpdoc{size:A4 portrait;margin:0}
   @page tpdocl{size:A4 landscape;margin:0}
  }`;
  document.head.appendChild(st);
 }
 let pgSt=document.getElementById('tpPage');
 if(!pgSt){pgSt=document.createElement('style');pgSt.id='tpPage';document.head.appendChild(pgSt)}
 pgSt.textContent='@media print{@page{size:A4 '+(TS.out.or==='l'?'landscape':'portrait')+';margin:0}}';
 const body=TS.out.print||'';
 const pagesHtml=(TS.out.pages||[]).map(c=>`<div class="tp-sheet${TS.out.or==='l'?' tp-l':''}"><img src="${c.toDataURL('image/jpeg',0.92)}"></div>`).join('');
 o.innerHTML=`<div class="tp-bar"><b>معاينة الطباعة — A4</b><span style="color:#9ca3af">${E(t.n||'')}</span><span style="flex:1"></span>
  <button class="btn" onclick="window.print()">🖨 طباعة / حفظ PDF</button><button class="btn g" onclick="tplPrintClose()">إغلاق</button></div>
  <div class="tp-wrap">${pagesHtml||`<div class="tp-sheet"><div class="tp-in">${body}</div></div>`}</div>`;
 document.body.style.overflow='hidden';
};
window.tplPrintClose=()=>{const o=document.getElementById('tpPv');if(o)o.innerHTML='';document.body.style.overflow=''};
/* ===== واجهة برمجية للاختبار ===== */
try{window.addEventListener('me-ready',()=>{try{if(CURV()==='tpl')RENDER()}catch(e){}})}catch(e){}
try{window.addEventListener('me-state',()=>{if(!window.ME){try{if(CURV()==='tpl')RENDER()}catch(e){}}})}catch(e){}
window.tplPickDoc=tplPickDoc;window.tplPickPage=tplPickPage;window.TPL={FIELDS:FIELDS,COF:COF,DTYPES:DTYPES,DLABEL:DLABEL,autoSrc:autoSrc,values:values,payReady:payReady,PAYSRC:PAYSRC,mapValues:mapValues,scanXml:scanXml,fillXml:fillXml,docxScan:docxScan,docxFill:docxFill,xlsxScan:xlsxScanRaw,xlsxFill:xlsxFillRaw,fieldValues:fieldValues,xlsxScanRaw:xlsxScanRaw,xlsxFillRaw:xlsxFillRaw,compose:compose,pdfPageImages:pdfPageImages,imagePage:imagePage,DT:DT,NUM:NUM,MOAR:MOAR,birthOf:birthOf,state:TS};
})();
