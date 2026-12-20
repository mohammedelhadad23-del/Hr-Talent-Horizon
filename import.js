/* HR Talent Horizon v2.22.6 — استيراد بيانات الموظفين والمراتب (import.js)
   - يقرأ ملف الموظفين (بيانات_الموظفين) وملف مسير المرتبات ويعرض معاينة كاملة قبل أي حفظ.
   - مطابقة الأعمدة بأسامي العناوين بعد تطبيع العربي (أ/إ/آ = ا، ة = ه، ى = ي، التشكيل، المسافات، الشرطات)،
     ومفيش أي مطابقة بالموضع: العمود اللي عنوانه مش مفهوم بيتحفظ في «بيانات إضافية» ومش بيزحّف باقي الأعمدة.
   - يطابق الموظف بالكود (كود البصمة = كود العامل) ثم بالاسم، ويصلّح السجلات القديمة اللي اتسجلت غلط
     بدل ما يكررها (سجل الاسم متخزن في خانة الكود أو البصمة = نفس الشخص).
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
const arDig=s=>S(s).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776));
/* تطبيع العربي للمقارنة: يشيل التشكيل والتطويل، ويوحّد الهمزات والتاء المربوطة والياء، ويحوّل الأرقام العربية */
function HN(v){
 let s=S(v).replace(/_x000d_/gi,' ');
 s=s.replace(/[\u0610-\u061A\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g,'');
 s=arDig(s);
 s=s.replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ئ/g,'ي').replace(/ؤ/g,'و');
 s=s.replace(/[^\w\u0600-\u06FF]+/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
 return s;
}
const nk=v=>HN(v);
const num=v=>{if(typeof v==='number')return isFinite(v)?v:0;const s=arDig(S(v)).replace(/[^\d.\-]/g,'');const n=parseFloat(s);return isFinite(n)?n:0};
/* تواريخ: Date، رقم إكسل (سيريال)، 2024-01-21، 21/1/2024، 2024/1/21، 20240121 */
function dt(v){
 if(v==null||v==='')return '';
 if(v instanceof Date&&!isNaN(v)){
  /* التواريخ الخالية من الوقت: نختار التفسير الأقرب لمنتصف الليل (توقيت الجهاز أو UTC) */
  const lh=v.getHours()+v.getMinutes()/60, uh=v.getUTCHours()+v.getUTCMinutes()/60;
  const nearL=Math.min(lh,24-lh), nearU=Math.min(uh,24-uh);
  const y=nearL<=nearU?v.getFullYear():v.getUTCFullYear();
  const mo=nearL<=nearU?v.getMonth():v.getUTCMonth();
  const da=nearL<=nearU?v.getDate():v.getUTCDate();
  return y+'-'+p2(mo+1)+'-'+p2(da);
 }
 if(typeof v==='number'&&isFinite(v)){
  if(v>1000&&v<80000){const d=new Date(Date.UTC(1899,11,30)+Math.round(v)*864e5);if(!isNaN(d))return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())}
  const s0=String(Math.round(v));
  if(/^\d{8}$/.test(s0))return s0.slice(0,4)+'-'+s0.slice(4,6)+'-'+s0.slice(6,8);
  return '';
 }
 const s=txt(arDig(v));
 if(/^\d{4,6}$/.test(s)){const n0=+s;if(n0>1000&&n0<80000){const d=new Date(Date.UTC(1899,11,30)+n0*864e5);if(!isNaN(d))return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())}}
 let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if(m)return m[1]+'-'+p2(m[2])+'-'+p2(m[3]);
 m=s.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/); if(m)return m[1]+'-'+p2(m[2])+'-'+p2(m[3]);
 m=s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/); if(m)return m[3]+'-'+p2(m[2])+'-'+p2(m[1]);
 m=s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2})$/); if(m)return '20'+m[3]+'-'+p2(m[2])+'-'+p2(m[1]);
 m=s.match(/^(\d{8})$/); if(m)return m[1].slice(0,4)+'-'+m[1].slice(4,6)+'-'+m[1].slice(6,8);
 return '';
}
const isTrue=v=>v===true||/^(true|1|نعم|yes|موجود)$/i.test(txt(v));
const isNumCode=v=>{const s=txt(arDig(v));return /^\d{1,12}$/.test(s)};
const looksName=v=>{const s=txt(v);return s!==''&&!/^\d+$/.test(s)&&/[\u0600-\u06FF]{2,}/.test(s)};
const colLetter=j=>{let s='',n=j+1;while(n>0){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s};

/* ================= الإدارات ================= */
/* ================= الهيكل المعتمد من صاحب العمل (ديسمبر 2026) ================= */
/* [الاسم, يتبع, النوع] — الترتيب هو ترتيب العرض في الشجرة */
const ORGSPEC=[
 ['رئيس مجلس الإدارة','','قطاع'],
 ['المدير العام','رئيس مجلس الإدارة','إدارة'],
 ['مدير المصنع','المدير العام','إدارة'],
 ['مدير الانتاج','مدير المصنع','إدارة'],
 ['النجارة','مدير الانتاج','قسم'],
 ['الماكينات','مدير الانتاج','قسم'],
 ['الدهانات','مدير الانتاج','قسم'],
 ['التنجيد','مدير الانتاج','قسم'],
 ['العمالة','مدير الانتاج','قسم'],
 ['الجودة','مدير المصنع','قسم'],
 ['المالية','المدير العام','إدارة'],
 ['الحسابات','المالية','قسم'],
 ['المخازن','المالية','قسم'],
 ['الموارد البشرية','المدير العام','إدارة'],
 ['الحركة','الموارد البشرية','قسم'],
 ['البوفيه','الموارد البشرية','قسم'],
 ['المشتريات','المدير العام','قسم'],
 ['التركيبات','المدير العام','قسم'],
 ['المكتب الفني','المدير العام','قسم'],
 ['المبيعات','المدير العام','قسم'],
 ['التصميمات','رئيس مجلس الإدارة','إدارة'],
 ['الإدارة الهندسية','رئيس مجلس الإدارة','إدارة'],
 ['الديزاين','رئيس مجلس الإدارة','قسم']
];
const ORGTYPE={}; ORGSPEC.forEach(function(x){ORGTYPE[x[0]]=x[2]});
const ORGNAMES=ORGSPEC.map(function(x){return x[0]});
const ROOT='رئيس مجلس الإدارة';
const PARENT={}; ORGSPEC.forEach(function(x){PARENT[x[0]]=x[1]});
try{window.ORGSPEC=ORGSPEC}catch(e){}

/* أسماء الإدارات كما هي في ملفه -> اسم العقدة في الهيكل المعتمد */
const DEPT_ALIAS={
 'الادارة العليا':'المدير العام','ادارين المصنع':'مدير المصنع','ادارة المصنع':'مدير المصنع',
 'الانتاج':'الانتاج','انتاج':'الانتاج',
 'النجارة':'النجارة','الدهانات':'الدهانات','التنجيد':'التنجيد','الماكينات':'الماكينات','العمالة':'العمالة',
 'الجودة':'الجودة','التخطيط':'الجودة','التدريب المهني':'الموارد البشرية',
 'المالية':'المالية','مالية':'المالية','الادارة المالية':'المالية',
 'الحسابات':'الحسابات','حسابات التكاليف':'الحسابات','مخازن':'المخازن','المخازن':'المخازن',
 'الموراد البشرية':'الموارد البشرية','ادارة الموارد البشرية':'الموارد البشرية',
 'الحركة':'الحركة','البوفية عدلي المصنع':'البوفيه','البوفيه':'البوفيه','البوفية':'البوفيه',
 'المشريات':'المشتريات','المشتريات':'المشتريات',
 'التركبيات':'التركيبات','مشرف تركيبات':'التركيبات','التركيبات':'التركيبات',
 'مكتب فني صناعي':'المكتب الفني','مكتب فني صناعيonline':'المكتب الفني','مكتب فني صناعي online':'المكتب الفني','المكتب الفني':'المكتب الفني',
 'المبيعات':'المبيعات','المبيعات عدلي':'المبيعات',
 'التصميمات':'التصميمات','التصميمات عدلي':'التصميمات','المشروعات':'التصميمات',
 'الهندسية':'الإدارة الهندسية','الإدارة الهندسية':'الإدارة الهندسية','الهندسية عدلي':'الإدارة الهندسية',
 'جرافيك':'الديزاين','الديزاين':'الديزاين','ديزاين':'الديزاين'
};
const BUCKETS={'تصفية':'تصفية','انقطاع':'انقطاع','تقاعد':'تقاعد'};
function rekey(o){Object.keys(o).slice().forEach(function(k){const k2=nk(k);if(k2!==k){o[k2]=o[k];delete o[k]}});return o}
rekey(DEPT_ALIAS);rekey(BUCKETS);

/* لو الإدارة في الملف مش من الهيكل المعتمد: نستنتج القسم من المسمى الوظيفي */
function deptByTitle(title){
 const t=nk(title);
 if(!t)return '';
 if(/رييس مجلس/.test(t))return 'رئيس مجلس الإدارة';
 if(/مدير المصنع/.test(t))return 'مدير المصنع';
 if(/مدير.{0,3}انتاج/.test(t))return 'مدير الانتاج';
 if(/المدير العام|مدير عام|مدير الشركه/.test(t))return 'المدير العام';
 if(/نجار|نجاره/.test(t))return 'النجارة';
 if(/دهان/.test(t))return 'الدهانات';
 if(/منجد|تنجيد/.test(t))return 'التنجيد';
 if(/مكنجي|ماكين|خراط/.test(t))return 'الماكينات';
 if(/جوده/.test(t))return 'الجودة';
 if(/تركيب/.test(t))return 'التركيبات';
 if(/مشتريات|مشتري/.test(t))return 'المشتريات';
 if(/مخزن|مخازن|استورج/.test(t))return 'المخازن';
 if(/محاسب|حسابات/.test(t))return 'الحسابات';
 if(/موارد بشريه|شئون عاملين|شؤون عاملين/.test(t))return 'الموارد البشرية';
 if(/مبيعات|بيع/.test(t))return 'المبيعات';
 if(/تصميم|ديزاين|جرافيك/.test(t))return 'التصميمات';
 if(/هندس/.test(t))return 'الإدارة الهندسية';
 if(/بوفيه|بوفية/.test(t))return 'البوفيه';
 if(/حركه/.test(t))return 'الحركة';
 if(/فني|عامل|مساعد|سائق|خدمات|امن/.test(t))return 'العمالة';
 return '';
}
function deptOf(raw){
 const k=nk(raw);
 if(!k||k==='—'||k==='-')return 'بدون إدارة';
 if(DEPT_ALIAS[k])return DEPT_ALIAS[k];
 if(/ عدلي/.test(k)){const b=k.split(' عدلي')[0].trim();const base=DEPT_ALIAS[b]||txt(raw).split(/\s*-\s*عدلي/)[0].trim();return ORGNAMES.indexOf(base)>=0?base:'المبيعات'}
 const hit=ORGNAMES.filter(function(n){return nk(n)===k})[0];
 if(hit)return hit;
 return txt(raw);
}

/* ================= المستويات الوظيفية ================= */
const LV=['غير محدد','الإدارة العليا','مدير إدارة','رئيس قسم / مسؤول','مشرف','أخصائي / مهندس','فني / تنفيذي','عامل / مساعد'];
function lvlOf(title){
 const t=nk(title); if(!t)return 0;
 if(/رييس مجلس|المدير العام|مدير الشركه|مساعد المدير العام/.test(t))return 1;
 if(/^مساعد /.test(t))return 7;
 if(/^مدير|^مديره|^المدير /.test(t))return 2;
 if(/رييس |مسول|مسوول|تيم ليدر/.test(t))return 3;
 if(/مشرف/.test(t))return 4;
 if(/مهندس|اخصايي|محاسب|مصمم|مراقب|امين مخزن|امين مخازن/.test(t))return 5;
 if(/فني|نجار|منجد|مكنجي|استورجي|استرجي|كرسجي|قشرجي|حليجي|سائق|اوفيس بوي|ساعي|تغليف|خدمات/.test(t))return 6;
 if(/عامل|مساعد/.test(t))return 7;
 return 5;
}
/* ================= أعمدة الملفات ================= */
/* شهادات ومسوغات: عمود في الملف -> مستند في ملف الموظف */
const DOCMAP={'أصل شهادة الميلاد':'شهادة الميلاد','أصل شهادة المؤهل الدراسي':'شهادة المؤهل','أصل تأدية الخدمة أو الاعفاء':'شهادة أداء الخدمة العسكرية','كعب العمل':'كعب العمل','فيش وتشبيه قديم':'الفيش الجنائي','فيش وتشبيه للشركة':'الفيش الجنائي','ثلاث صورة شخصية':'الصورة الشخصية','صورة الرقم القومي':'صورة البطاقة','عقد عمل':'عقد العمل','صحيفة تدج الاجر':'تدرج الأجر','اقرار الحالة الاجتماعية':'الحالة الاجتماعية','اقرا استلام عمل':'إقرار استلام العمل','استمارة ستة':'س 1','اقرار محل الاقامه':'إقرار محل الإقامة'};
const DOCN={}; Object.keys(DOCMAP).forEach(k=>{DOCN[HN(k)]=DOCMAP[k]});

/* الحقول اللي البرنامج بيدوّر عليها في ملف الموظفين: [مفتاح, الاسم في البرنامج, أسماء محتملة للعمود] */
const MASTER_FIELDS=[
 ['fp','رقم البصمة',['كود البصمه','رقم البصمه','كود الحضور','البصمه','كود الجهاز','رقم البصمه بالجهاز','كود البصمه بالجهاز']],
 ['name','الاسم',['اسم الموظف','الاسم','اسم العامل','اسم الموظف رباعي','الاسم رباعي','اسم الموظف كامل','اسم']],
 ['nid','الرقم القومي',['رقم معرف الشخصيه','الرقم القومي','رقم البطاقه','رقم قومي','الرقم القومى']],
 ['nat','الجنسية',['الجنسيه','الجنسية','جنسيه']],
 ['nidIssue','تاريخ إصدار البطاقة',['تاريخ اصدار البطاقه','تاريخ الاصدار','اصدار البطاقه','تاريخ البطاقه']],
 ['nidPlace','جهة إصدار البطاقة',['جهه اصدار البطاقه','جهة الاصدار','جهه الاصدار','مصدر البطاقه']],
 ['insno','الرقم التأميني',['الرقم التاميني','رقم التامين','الرقم التامينى']],
 ['deptRaw','القسم / الإدارة',['اسم الاداره','الاداره','القسم','اسم القسم','الاداره التابع لها','الاداره او القسم']],
 ['title','الوظيفة',['الوظيفه بالشركه','الوظيفه','المسمي الوظيفي','الوظيفه الحاليه']],
 ['birth','تاريخ الميلاد',['تاريخ الميلاد','الميلاد']],
 ['start','تاريخ التعيين',['تاريخ استلام العمل','تاريخ التعيين','تاريخ المباشره','تاريخ بدء العمل','تاريخ الالتحاق']],
 ['ins','الراتب التأميني',['الراتب التاميني','الاجر التاميني','الراتب التامينى','الاجر التامينى']],
 ['basic','الراتب الحالي',['الراتب الحالي','الراتب الاساسي','الاساسي','الراتب']],
 ['phone','رقم الهاتف',['رقم الهاتف','الهاتف','رقم التليفون','التليفون','الموبايل','رقم الموبايل','الجوال','رقم الجوال']],
 ['addrD','العنوان التفصيلي',['العنوان التفصيلي','العنوان','العنوان بالتفصيل']],
 ['city','المدينة',['المدينه','المحافظه']]
];
/* حقول المسير */
const PAY_FIELDS=[
 ['code','كود العامل',['كود العامل','رقم الوظيفي','كود الموظف','رقم البصمه','كود البصمه','الكود']],
 ['name','اسم الموظف',['اسم الموظف','الاسم','اسم العامل']],
 ['deptRaw','القسم',['القسم','الاداره','اسم الاداره']],
 ['title','الوظيفة',['الوظيفه','المسمي الوظيفي']],
 ['start','تاريخ التعيين',['تاريخ التعيين','تاريخ المباشره','تاريخ استلام العمل']],
 ['insStatus','الحالة التأمينية',['الحاله التامينيه','الموقف التاميني']],
 ['ins','الراتب التأميني',['الراتب التاميني','الاجر التاميني','الراتب التامينى']],
 ['allow','البدلات',['بدلات اخري','البدلات','بدلات','بدل']],
 ['incent','الحافز',['حافز','الحافز','حوافز']],
 ['med','استقطاع تأمين طبي خاص',['التامين الطبي الخاص للموظف','استقطاع تامين طبي خاص','التامين الطبي','استقطاع تامين طبي خاص للموظف']],
 ['famMed','استقطاع تأمين الأسرة',['التامين الصحي الخاص باسر الموظف','استقطاع تامين الاسره','تامين الاسره','استقطاع تامين صحي خاص باسر الموظف']],
 ['ded','إجمالي الاستقطاعات',['اجمالي الاستقطاعات','الاستقطاعات']],
 ['dAbsPerm','غياب بإذن',['غياب بأذن','غياب باذن']],
 ['dAbs','غياب بدون إذن',['غياب بدون اذن']],
 ['dExit','تصريح إذن خروج',['تصريح اذن خروج','تصريح خروج']],
 ['dLate','تأخير',['تأخير','التاخير']],
 ['dPen','جزاءات',['الجزاءات كعقوبه','الجزاءات','جزاءات']],
 ['trans','بدل انتقال',['بدل انتقال','بدل الانتقال']],
 ['net','صافي الراتب',['صافي الراتب','الصافي']],
 ['note','ملاحظات',['ملاحظات','ملاحظه']],
 ['bank','البنك',['البنك','اسم البنك']],
 ['otH','عدد الساعات الإضافي',['عدد الساعات الاضافي','الساعات الاضافيه','الاضافي']]
];
/* أعمدة معروفة في المسير ومش محتاجين نقراها كخانة (بتتحسب في البرنامج) */
const PAY_SKIP=['الاجر الشامل','الراتب الشامل','اجمالي المستحقات','حصه العامل','ضريبه كسب العمل','الغياب باذن ناتج','اجمالي الاستقطاعات ناتج','الصافي ناتج'];

const MASTER_HINT=['تاريخ الميلاد','الرقم القومي','رقم معرف الشخصيه','الوظيفه بالشركه','المدينه','الرقم التاميني','اصل شهاده الميلاد','النوع','الحاله الاجتماعيه','المؤهل','تاريخ استلام العمل','الراتب التاميني'];
const PAY_HINT=['صافي الراتب','الاجر الشامل','بدل انتقال','اجمالي الاستقطاعات','عدد الساعات الاضافي','التامين الطبي الخاص للموظف','التامين الصحي الخاص باسر الموظف','حافز','بدلات اخري','تاريخ التعيين'];

function hintScore(nh,hints){let n=0;hints.forEach(h=>{const k=HN(h);if(nh.indexOf(k)>=0)n++});return n}
function hasNameCol(nh){return nh.some(x=>x==='اسم الموظف'||x==='الاسم'||x==='اسم العامل')}
/* دور على صف العناوين: أعلى درجة تطابق في أول ١٥ صف */
function findHeader(rows,kind){
 let best=-1e9,bi=-1;
 const max=Math.min(rows.length,15);
 for(let i=0;i<max;i++){
  const nh=(rows[i]||[]).map(HN);
  const cells=nh.filter(Boolean).length;
  if(cells<2)continue;
  let sc=hintScore(nh,kind==='pay'?PAY_HINT:MASTER_HINT)*10;
  if(hasNameCol(nh))sc+=8;
  if(kind==='pay'&&nh.some(x=>x==='كود العامل'||x==='رقم الوظيفي'||x==='كود البصمه'||x==='رقم البصمه'))sc+=3;
  if(kind==='master'&&nh.some(x=>x==='كود البصمه'||x==='رقم البصمه'))sc+=3;
  sc+=Math.min(cells,30)/100;
  if(sc>best){best=sc;bi=i}
 }
 return bi;
}
/* الصف اللي بعد العناوين: عناوين تانية ولا أول صف بيانات؟
   بنقبله كعناوين بس لو فيه خانتين على الأقل أسماؤهم أسماء أعمدة معروفة عندنا.
   كده صف بيانات أول مليان نصوص (نعم/لا، مسميات، عناوين) مش بيتقرا غلط كعنوان تاني. */
const LABELS=new Set();
MASTER_FIELDS.concat(PAY_FIELDS).forEach(function(f){f[2].forEach(function(a){LABELS.add(HN(a))})});
Object.keys(DOCN).forEach(function(k){LABELS.add(k)});
function labelRow(row){
 if(!row)return 0;
 let n=0;
 row.forEach(function(c){const s=txt(c);if(s&&LABELS.has(HN(s)))n++});
 return n;
}
/* مطابقة الأعمدة بالاسم بعد التطبيع — من غير أي مطابقة بالموضع */
function mapCols(labels,fields){
 const nh=labels.map(HN), used={}, cols={}, info=[];
 fields.forEach(f=>{
  const k=f[0],label=f[1],al=f[2].map(HN);
  let j=-1;
  for(let i=0;i<nh.length;i++){ if(used[i])continue; if(nh[i]&&al.indexOf(nh[i])>=0){j=i;break} }
  if(j>=0){used[j]=1;cols[k]=j;info.push({field:k,label:label,j:j,header:txt(labels[j])})}
 });
 return {cols:cols,used:used,info:info,nh:nh};
}
function sheetLabels(rows,hi){
 const h1=(rows[hi]||[]).map(txt);
 const two=hi+1<rows.length&&labelRow(rows[hi+1])>=2;
 const h2=two?(rows[hi+1]||[]).map(txt):[];
 const W=Math.max(h1.length,h2.length);
 const labels=[];
 for(let j=0;j<W;j++)labels.push(txt(h2[j])||txt(h1[j])||'');
 return {labels:labels,two:two,start:hi+(two?2:1),width:W};
}
/* ================= قراءة الملفات ================= */
function classify(rows){
 const mh=findHeader(rows,'master'), ph=findHeader(rows,'pay');
 if(mh<0&&ph<0)return null;
 const sc=(hi,kind)=>{const nh=(rows[hi]||[]).map(HN);let s=hintScore(nh,kind==='pay'?PAY_HINT:MASTER_HINT);if(hasNameCol(nh))s+=2;return s};
 const ms=mh>=0?sc(mh,'master'):-9, ps=ph>=0?sc(ph,'pay'):-9;
 return ps>ms?'pay':'master';
}
function sheetRows(wb){
 let master=null,pay=null;
 for(const name of wb.SheetNames){
  const ws=wb.Sheets[name];
  const rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:'',blankrows:true});
  if(!rows||!rows.length)continue;
  const k=classify(rows);
  if(k==='master'&&!master)master=rows;
  else if(k==='pay'&&!pay)pay=rows;
 }
 return {master:master,pay:pay};
}
function readFile(file){
 return new Promise((res,rej)=>{
  const fr=new FileReader();
  fr.onload=()=>{ try{
    const wb=XLSX.read(new Uint8Array(fr.result),{type:'array',cellDates:false});
    const s=sheetRows(wb);
    if(s.master)return res({kind:'master',rows:s.master,name:file.name});
    if(s.pay)return res({kind:'pay',rows:s.pay,name:file.name});
    rej(new Error('الملف «'+file.name+'» مش فيه لا بيانات موظفين ولا مسير مرتبات. لازم يكون فيه صف عناوين فيه «اسم الموظف» أو «الاسم».'));
  }catch(e){rej(e)} };
  fr.onerror=()=>rej(new Error('تعذر قراءة الملف'));
  fr.readAsArrayBuffer(file);
 });
}
/* ================= تحليل ملف الموظفين ================= */
function parseMaster(rows){
 const out={list:[],hi:-1,map:null,missing:[],colsCount:0,skipped:0,empty:0};
 if(!rows||!rows.length)return out;
 const hi=findHeader(rows,'master'); if(hi<0){out.missing=['name'];return out}
 const L=sheetLabels(rows,hi);
 const mm=mapCols(L.labels,MASTER_FIELDS);
 out.hi=hi;out.colsCount=L.labels.filter(Boolean).length;
 const cols=mm.cols;
 const missing=[];
 if(cols.name==null)missing.push('name');
 if(cols.fp==null&&cols.nid==null&&cols.phone==null)missing.push('fp');
 out.missing=missing;
 out.map={info:mm.info,used:mm.used,labels:L.labels,two:L.two,missing:missing};
 const g=(r,k)=>{const j=cols[k];return j==null?'':r[j]};
 for(let i=L.start;i<rows.length;i++){
  const r=rows[i]||[];
  let name=txt(g(r,'name'));
  let fp=txt(arDig(g(r,'fp')));
  if(!name&&looksName(fp)){name=fp;fp=''}
  if(!name||nk(name)==='الاجمالي'||name==='الإجمالي'){if(r.some(c=>txt(c)!==''))out.skipped++;continue}
  const rec={fp:fp,name:name,birth:dt(g(r,'birth')),phone:txt(arDig(g(r,'phone'))),
   title:txt(g(r,'title')),deptRaw:txt(g(r,'deptRaw')),insno:txt(arDig(g(r,'insno'))),
   start:dt(g(r,'start')),ins:num(g(r,'ins')),basic:num(g(r,'basic')),
   nid:txt(arDig(g(r,'nid'))),addr:[txt(g(r,'addrD')),txt(g(r,'city'))].filter(Boolean).join(' - '),
   extras:[],docs:{}};
  L.labels.forEach((h,j)=>{
   if(!h)return;
   if(mm.used[j])return;
   const v=r[j];
   const docName=DOCN[HN(h)];
   if(docName){ if(isTrue(v))rec.docs[docName]={name:'موجود في ملف الموظفين'}; return; }
   if(v===null||v===undefined||txt(v)===''||v===false)return;
   rec.extras.push([h,v===true?'✓':(dt(v)||txt(arDig(v)))]);
  });
  out.list.push(rec);
 }
 return out;
}
/* ================= تحليل مسير المرتبات ================= */
function parsePayroll(rows){
 if(!rows||!rows.length)return null;
 const hi=findHeader(rows,'pay'); if(hi<0)return null;
 const L=sheetLabels(rows,hi);
 const mm=mapCols(L.labels,PAY_FIELDS);
 const cols=mm.cols;
 if(cols.name==null&&cols.code==null)return null;
 const g=(r,k)=>{const j=cols[k];return j==null?'':r[j]};
 const list=[],raw=[];
 for(let i=L.start;i<rows.length;i++){
  const r=rows[i]||[];
  const name=txt(g(r,'name'));
  let code=txt(arDig(g(r,'code')));
  if(nk(name)==='الاجمالي'||name==='الإجمالي')continue;
  if(!name&&!code)continue;
  if(!name&&looksName(code)){/* الكود فيه اسم */ }
  const rec={code:code,name:name,deptRaw:txt(g(r,'deptRaw')),title:txt(g(r,'title')),
   start:dt(g(r,'start')),insStatus:txt(g(r,'insStatus')),
   ins:num(g(r,'ins')),allow:num(g(r,'allow')),incent:num(g(r,'incent')),
   med:num(g(r,'med')),famMed:num(g(r,'famMed')),
   ded:num(g(r,'ded')),dAbsPerm:num(g(r,'dAbsPerm')),dAbs:num(g(r,'dAbs')),
   dExit:num(g(r,'dExit')),dLate:num(g(r,'dLate')),dPen:num(g(r,'dPen')),
   trans:num(g(r,'trans')),net:num(g(r,'net')),note:txt(g(r,'note')),
   bank:txt(g(r,'bank')),otH:num(g(r,'otH')),extras:[]};
  if(!rec.name&&looksName(rec.code)){rec.name=rec.code;rec.code=''}
  L.labels.forEach((h,j)=>{
   if(!h||mm.used[j])return;
   if(PAY_SKIP.indexOf(HN(h))>=0)return;
   const v=r[j];
   if(v===null||v===undefined||txt(v)==='')return;
   rec.extras.push([h,txt(arDig(v))]);
  });
  list.push(rec);
  raw.push((r||[]).map(c=>c instanceof Date?dt(c):(typeof c==='number'?c:txt(arDig(c)))));
 }
 /* عرض الأعمدة الفعلي: آخر عمود فيه بيانات، وبلا أعمدة فاضية في الآخر */
 let last=0;
 raw.forEach(r=>{for(let j=r.length-1;j>=0;j--){if(txt(r[j])!==''){if(j>last)last=j;break}}});
 const W=Math.max(6,last+1);
 const seenL={}, L2=L.labels.slice(0,W).map(l=>{const b=l||'عمود';seenL[b]=(seenL[b]||0)+1;return seenL[b]>1?b+' '+(seenL[b]):b});
 const R2=raw.map(r=>{const a=r.slice(0,W);while(a.length<W)a.push('');return a});
 const kc=cols.code!=null?cols.code:(cols.name!=null?cols.name:0);
 return {list:list,labels:L2,raw:R2,kc:Math.max(0,kc),
  map:{info:mm.info,used:mm.used,labels:L.labels,two:L.two,missing:(cols.name==null?['name']:[])}};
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
 const MM=parseMaster(masterRows||[]), M=MM.list, P=parsePayroll(payRows||[]);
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
  /* رئيس مجلس الإدارة بيقعد في عقدة الهيكل العليا مهما كان اسم الإدارة في الملف */
  const isChair=/رييس مجلس/.test(nk(title));
  const finalDept=isChair?ROOT:dept;
  const e={
   id:(typeof uid==='function'?uid():('e'+Math.random().toString(36).slice(2,9))),
   code:(p&&p.code)||(m&&m.fp)||'', fp:(m&&m.fp)||(p&&p.code)||'',
   name:txt((p&&p.name)||(m&&m.name)||''), nid:(m&&m.nid)||'', nat:(m&&m.nat)||'', nidIssue:(m&&m.nidIssue)||'', nidPlace:(m&&m.nidPlace)||'', insno:(m&&m.insno)||'',
   dept:finalDept, title:title, mgr:'', type:'', shift:'', pol:'', proj:'',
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
 /* 3.5) الإدارات اللي مش في الهيكل المعتمد: تتحدد من المسمى الوظيفي */
 const deptFix={};
 emps.forEach(function(e){
  if(!e.dept||e.dept==='بدون إدارة')return;
  if(ORGNAMES.indexOf(e.dept)>=0)return;
  const d=deptByTitle(e.title);
  if(d){deptFix[e.dept+' -> '+d]=1;e.dept=d}
 });
 /* 4) الإدارات + المسؤولين */
 const cnt={}; emps.forEach(e=>{cnt[e.dept]=(cnt[e.dept]||0)+1});
 const heads={};
 const pr=t=>/رييس مجلس/.test(nk(t))?0:1, rank=e=>e.lvl*10+pr(e.title);
 emps.forEach(e=>{
  if(!e.dept||e.dept==='بدون إدارة')return;
  if(!e.lvl||e.lvl>5)return;
  const cur=heads[e.dept];
  if(!cur||rank(e)<rank(cur))heads[e.dept]=e;
 });
 const names=ORGNAMES.slice();
 Object.keys(cnt).forEach(function(n){if(n&&n!=='بدون إدارة'&&names.indexOf(n)<0){names.push(n);PARENT[n]='المدير العام';ORGTYPE[n]='قسم'}});
 const depts=[], idOf={};
 names.forEach(function(n,i){idOf[n]='dp'+(i+1)});
 names.forEach(function(n){
  const par=PARENT[n]||'';
  depts.push({id:idOf[n],name:n,cap:cnt[n]||0,mgr:heads[n]?heads[n].name:'',title:heads[n]?heads[n].title:'',
   par:par?(idOf[par]||''):'',axis:'رأسي',type:ORGTYPE[n]||'قسم'});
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
  masterCols:MM.colsCount, masterMapped:MM.map?MM.map.info.length:0, masterSkipped:MM.skipped,
  payRows:pay.length, payDup:payDup, payMatched:pay.filter(p=>p.m).length, payNew:pay.filter(p=>!p.m).length,
  payCols:P?(P.map?P.map.info.length:0):0,
  total:emps.length, onPay:emps.filter(e=>e.pstat==='على المسير').length,
  offPay:emps.filter(e=>e.pstat==='غير مدرج في المسير').length,
  buckets:{}, depts:names.length, deptFix:Object.keys(deptFix).length, noDept:emps.filter(function(e){return !e.dept||e.dept==='بدون إدارة'}).length, levels:[...new Set(emps.map(e=>e.lvl).filter(Boolean))].length
 };
 emps.forEach(e=>{if(['تصفية','انقطاع','تقاعد'].includes(e.pstat))stats.buckets[e.pstat]=(stats.buckets[e.pstat]||0)+1});
 const chairEmp=emps.filter(e=>/رييس مجلس/.test(nk(e.title))).sort((a,b)=>(b.basic||0)-(a.basic||0))[0]||null;
 const chair={title:chairEmp?chairEmp.title:'رئيس مجلس الإدارة',name:chairEmp?chairEmp.name:''};
 const mapInfo={
  master:MM.map?{info:MM.map.info.map(x=>({header:x.header,label:x.label,letter:colLetter(x.j),j:x.j})),
   missing:MM.missing,labels:MM.map.labels,used:MM.map.used}:null,
  pay:P&&P.map?{info:P.map.info.map(x=>({header:x.header,label:x.label,letter:colLetter(x.j),j:x.j})),missing:P.map.missing,labels:P.map.labels,used:P.map.used}:null
 };
 return {emps:emps,depts:depts,stats:stats,chair:chair,map:mapInfo,
  pay:P?{labels:P.labels,raw:P.raw,kc:P.kc}:null};
};
HRIMP.readFile=readFile;
HRIMP.HN=HN;
if(typeof window!=='undefined')window.HRIMP=HRIMP; else if(typeof module!=='undefined')module.exports=HRIMP;
})();

/* ===== تبويب «⬆ استيراد وتنظيم» (الاستيراد من ملفات Excel) ===== */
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
