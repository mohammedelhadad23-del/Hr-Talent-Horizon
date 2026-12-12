/* HR Talent Horizon v2.7.0 — القرارات الإدارية والمذكرات (memo.js)
   - جدول بالقرارات والمذكرات: فلتر بالسنوات + بحث + عرض/تعديل/طباعة/حذف
   - إنشاء الصياغة العربية من قوالب جاهزة، أو تحسينها بالذكاء الاصطناعي (مفتاح Google AI Studio اختياري)
   - طباعة على ترويسة الشركة (صورة أو PDF) بمقاس A4 مع معاينة قبل الطباعة
   البيانات تُحفظ مع إعدادات البرنامج (settings/main) فلا تحتاج تعديل قواعد Firestore. */
(function(){
'use strict';
const LSAI='hr_dec_ai';
const E=s=>esc(s);
const ORD=['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة','الحادية عشرة','الثانية عشرة'];
const TYPES=['قرار إداري','مذكرة داخلية','خطاب','إنذار','إخطار جزاء','تكليف بمهمة','إفادة / شهادة','خطاب ترحيب','شكر وتقدير'];
const HINTS={'قرار إداري':'ديباجة قصيرة ثم «قرر:» ثم مواد مرقمة (المادة الأولى: ...) ثم سطر التنفيذ.','مذكرة داخلية':'«تحية طيبة وبعد،» ثم فقرة تمهيدية قصيرة ثم النقاط ثم طلب الإحاطة واتخاذ اللازم.','خطاب':'المخاطبة «السيد/ ...» ثم «تحية طيبة وبعد،» ثم المتن ثم «وتفضلوا بقبول فائق الاحترام والتقدير.»','إنذار':'الإشارة إلى المخالفة ثم وصف موجز لها ثم التحذير من التكرار ثم الخاتمة الرسمية.','إخطار جزاء':'المخالفة والتحقيق ثم «قررت الإدارة توقيع الجزاء الآتي:» ثم الجزاء ثم التحذير من التكرار.','تكليف بمهمة':'«يُكلَّف السيد/ ... بـ ...» ثم المهام المطلوبة ثم مدة التكليف.','إفادة / شهادة':'«تشهد الشركة بأن السيد/ ...» ثم البيانات المطلوبة ثم «دون أدنى مسؤولية على الشركة».','خطاب ترحيب':'ترحيب رسمي ثم بيانات الوظيفة وبداية العمل ثم الإرشادات ثم التمنيات.','شكر وتقدير':'شكر رسمي محدد ثم وصف الجهد وأثره على العمل ثم التمنيات.'};
const STS=['مسودة','معتمد'];
const memos=()=>{if(!Array.isArray(D.dec))D.dec=[];return D.dec};
const LH=()=>{if(!D.decLH||typeof D.decLH!=='object')D.decLH={company:'',name:'',data:'',mt:42,mb:30,mr:18,ml:18,fs:15};return D.decLH};
const ro=()=>document.body.classList.contains('ro');
const R=s=>'<bdi dir="ltr">'+E(s)+'</bdi>';
const arDate=d=>{if(!d)return '—';const x=new Date(d);if(isNaN(x))return String(d);return x.toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})};
const yOf=m=>String(m&&m.date||today).slice(0,4);
const S=()=>window._dm||(window._dm={v:'list',q:'',yr:'',id:null,f:null});

/* ===== الأنواع ===== */
function blank(type){return{id:null,type:type||TYPES[0],no:'',ref:'',date:today,emp:'',job:'',dept:'',to:'',from:'إدارة الموارد البشرية',cc:'',subject:'',level:'',points:'',body:'',st:'مسودة',start:'',scan:null}}
function nextNo(type,date){const y=String(date||today).slice(0,4),L=memos().filter(m=>m.type===type&&yOf(m)===y);let mx=0;L.forEach(m=>{const n=parseInt(String(m.no||'').replace(/\D/g,''),10);if(n>mx)mx=n});return String(mx+1)}
function autoRef(m){const pre={'قرار إداري':'ق','مذكرة داخلية':'م','خطاب':'خ','إنذار':'إن','إخطار جزاء':'ج','تكليف بمهمة':'ت','إفادة / شهادة':'إف','خطاب ترحيب':'تر','شكر وتقدير':'ش'}[m.type]||'و';return pre+'/'+yOf(m)+'/'+String(m.no||'').padStart(3,'0')}

/* ===== بناء نص الوثيقة ===== */
function buildDoc(m){
 const t=m.type||TYPES[0];
 const pts=String(m.points||'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
 const company=(LH().company||'').trim()||'الشركة';
 const sig={title:(D.chair&&D.chair.title)||'رئيس مجلس الإدارة',name:(D.chair&&D.chair.name)||''};
 const ref=m.ref||autoRef(m),dt=arDate(m.date);
 const who='السيد/ '+(m.emp||'—')+(m.job?' — '+m.job:'');
 let title='',sub='',meta=[],paras=[],ack='';
 if(t==='قرار إداري'){
  title='قرار إداري رقم ('+(m.no||'—')+') لسنة '+yOf(m);
  if(m.subject)sub='بشأن: '+m.subject;
  meta=[['الرقم',ref],['التاريخ',dt]];
  paras.push('بعد الاطلاع على قانون العمل رقم 12 لسنة 2003 ولائحته التنفيذية، وعلى لائحة العمل الداخلية بالشركة، وعلى الصلاحيات الممنوحة، وبناءً على ما تقتضيه مصلحة العمل،');
  paras.push('قرر:');
  pts.forEach((p,i)=>paras.push('المادة '+(ORD[i]||('رقم '+(i+1)))+': '+p));
  paras.push('يُعمل بهذا القرار من تاريخ صدوره، ويُبلَّغ إلى جميع الإدارات والأقسام للتنفيذ كل فيما يخصه.');
 }else if(t==='مذكرة داخلية'){
  title='مذكرة داخلية';
  meta=[['إلى',m.to||'—'],['من',m.from||'إدارة الموارد البشرية'],['التاريخ',dt],['الموضوع',m.subject||'—'],['الرقم',ref]];
  if(m.cc)meta.push(['نسخة إلى',m.cc]);
  paras.push('تحية طيبة وبعد،');
  if(m.subject)paras.push('بالإشارة إلى الموضوع الموضح أعلاه، نفيدكم بالآتي:');
  pts.forEach(p=>paras.push(p));
  paras.push('برجاء التكرم بالاطلاع واتخاذ اللازم في ضوء ما ورد، وإفادتنا بما يتم.');
  sig.title='مقدم المذكرة';
 }else if(t==='خطاب'){
  title='خطاب';
  meta=[['الرقم',ref],['التاريخ',dt],['الموضوع',m.subject||'—']];
  paras.push('السيد/ '+(m.to||'—'));
  paras.push('تحية طيبة وبعد،');
  if(m.subject)paras.push('بخصوص '+m.subject+':');
  pts.forEach(p=>paras.push(p));
  paras.push('وتفضلوا بقبول فائق الاحترام والتقدير.');
 }else if(t==='إنذار'){
  title='إنذار كتابي'+(m.level?' ('+m.level+')':'');
  meta=[['الموظف',m.emp||'—'],['الوظيفة',m.job||'—'],['الرقم',ref],['التاريخ',dt]];
  paras.push(who);
  paras.push('تحية طيبة وبعد،');
  paras.push('بالإشارة إلى '+(m.subject||'المخالفة الموضحة أدناه')+'، وبعد إحاطتكم بها والاستماع إلى أقوالكم،');
  pts.forEach(p=>paras.push(p));
  paras.push('وإذ نوجه إليكم هذا الإنذار، فإننا نأمل الالتزام بلوائح العمل الداخلية والتعليمات المنظمة للعمل. ونحيطكم علمًا بأن تكرار المخالفة سيُعرضكم للمساءلة التأديبية المقررة قانونًا.');
  paras.push('وتفضلوا بقبول فائق الاحترام.');
  ack='توقيع الموظف باستلام صورة من الإنذار';
 }else if(t==='إخطار جزاء'){
  title='إخطار بتوقيع جزاء';
  meta=[['الموظف',m.emp||'—'],['الوظيفة',m.job||'—'],['الرقم',ref],['التاريخ',dt]];
  paras.push(who);
  paras.push('تحية طيبة وبعد،');
  paras.push('بالإشارة إلى '+(m.subject||'المخالفة المنسوبة إليكم')+'، وبعد إجراء التحقيق اللازم وإحاطتكم بالمخالفة والاستماع إلى أقوالكم،');
  paras.push('قررت الإدارة توقيع الجزاء الآتي:');
  pts.forEach(p=>paras.push(p));
  paras.push('ويُطبَّق هذا الجزاء اعتبارًا من تاريخه، مع حفظ حق الشركة في توقيع جزاء أشد في حالة تكرار المخالفة.');
  paras.push('وتفضلوا بقبول فائق الاحترام.');
  ack='توقيع الموظف بالعلم';
 }else if(t==='تكليف بمهمة'){
  title='تكليف بمهمة';
  meta=[['الموظف',m.emp||'—'],['الوظيفة',m.job||'—'],['الرقم',ref],['التاريخ',dt]];
  paras.push('يُكلَّف '+(m.emp?'السيد/ '+m.emp:'الموظف')+(m.job?' ('+m.job+')':'')+(m.subject?' بـ'+m.subject+'،':' بالآتي،'));
  pts.forEach(p=>paras.push(p));
  if(m.start)paras.push('ويُعمل بهذا التكليف من تاريخ '+arDate(m.start)+'، ويستمر لحين انتهاء المهمة أو صدور تكليف آخر.');
  paras.push('وعلى الجهات المعنية تسهيل أداء المهمة، وتفضلوا بقبول فائق الاحترام.');
  ack='توقيع الموظف بالعلم';
 }else if(t==='إفادة / شهادة'){
  title='إفادة';
  meta=[['الرقم',ref],['التاريخ',dt]];
  paras.push('تشهد '+company+' بأن السيد/ '+(m.emp||'—')+(m.job?' يعمل لديها بوظيفة '+m.job:' يعمل لديها')+(m.start?' منذ '+arDate(m.start):'')+' وحتى تاريخه،');
  pts.forEach(p=>paras.push(p));
  paras.push('وأُعطيت له هذه الإفادة بناءً على طلبه لتقديمها إلى '+(m.to||'الجهة المختصة')+'، دون أدنى مسؤولية على '+company+'.');
 }else if(t==='خطاب ترحيب'){
  title='خطاب ترحيب';
  meta=[['إلى',m.emp||'—'],['الرقم',ref],['التاريخ',dt]];
  paras.push('السيد/ '+(m.emp||'—'));
  paras.push('تحية طيبة وبعد،');
  paras.push('يسرنا أن نرحب بكم في '+company+(m.job?' بوظيفة '+m.job:'')+(m.dept?' بإدارة '+m.dept:'')+(m.start?'، على أن تكون بداية العمل بتاريخ '+arDate(m.start):'')+'، متمنين لكم التوفيق والسداد.');
  if(m.subject)paras.push('وبخصوص '+m.subject+':');
  pts.forEach(p=>paras.push(p));
  paras.push('وسيتم تعريفكم خلال الأيام الأولى على الإدارات ولوائح العمل الداخلية ونظام الحضور والانصراف، ونرجو الالتزام بمواعيد العمل والتعليمات المنظمة له.');
  paras.push('ونتمنى لكم مسيرة موفقة معنا، وتفضلوا بقبول فائق الاحترام.');
 }else{
  title='خطاب شكر وتقدير';
  meta=[['إلى',m.emp||m.to||'—'],['الرقم',ref],['التاريخ',dt]];
  paras.push('السيد/ '+(m.emp||m.to||'—')+(m.job?' — '+m.job:''));
  paras.push('تحية طيبة وبعد،');
  paras.push('يسرنا أن نتقدم إليكم بخالص الشكر والتقدير على '+(m.subject||'جهودكم المخلصة في العمل')+'،');
  pts.forEach(p=>paras.push(p));
  paras.push('وإن هذا الجهد محل تقدير الإدارة، ونرجو أن يستمر هذا العطاء لما فيه مصلحة العمل.');
  paras.push('وتفضلوا بقبول فائق الاحترام والتقدير.');
 }
 return {title,sub,meta,paras,sig,ack,company};
}

/* ===== CSS ===== */
function css(){
 if(document.getElementById('dcCss'))return;
 const st=document.createElement('style');st.id='dcCss';st.textContent=`
.dc-tags{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 14px}
.drow{flex:1 1 100%;display:flex;gap:10px;flex-wrap:wrap;align-items:end}
.drow>label{flex:1 1 190px;min-width:140px}
.drow>label>input,.drow>label>select{max-width:none;width:100%}
.dc-w{flex:1 1 100%;display:block;margin-top:8px}
.dc-w>span{display:block;font-size:12px;color:var(--mut);font-weight:600;margin-bottom:4px}
.dc-w textarea{max-width:none;width:100%;min-width:0;font:inherit;line-height:1.9;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
.dc-toolbar{display:flex;gap:6px;flex-wrap:wrap}
.dc-note{background:#4f46e50f;border-inline-start:3px solid var(--acc);padding:10px 14px;border-radius:10px;font-size:13.5px;margin:10px 0}
.dc-steps{margin:8px 0 0;padding-inline-start:20px;font-size:13.5px;line-height:2}
.dc-steps code{background:#0f172a0d;padding:2px 6px;border-radius:6px;direction:ltr;display:inline-block}
#dcPv{position:fixed;inset:0;background:#0b1220e6;z-index:9998;display:none;overflow:auto}
#dcPv.on{display:block}
#dcPv .dc-bar{position:sticky;top:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 16px;background:#0f172a;color:#fff;z-index:2;font-size:13px}
#dcPv .dc-bar .sp{margin-inline-start:auto}
#dcPv .dc-wrap{padding:20px 10px 40px;display:flex;justify-content:center;flex-wrap:wrap;gap:18px}
.dc-sheet{width:210mm;min-height:297mm;background:#fff;color:#111;position:relative;box-shadow:0 14px 46px #000a;background-repeat:no-repeat;background-position:top center;background-size:210mm 297mm;transform-origin:top center;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:15px;line-height:1.95}
.dc-sheet .dc-inner{position:relative;z-index:1}
.dc-sheet .dc-top{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:#333;margin-bottom:18px}
.dc-sheet h1{font-size:19px;text-align:center;margin:0 0 6px;letter-spacing:0}
.dc-sheet .dc-sub{text-align:center;font-size:15px;font-weight:700;margin-bottom:16px}
.dc-sheet .dc-meta{display:grid;grid-template-columns:1fr 1fr;gap:2px 18px;font-size:13.5px;margin:0 0 16px;border:1px solid #d8dbe6;border-radius:8px;padding:10px 14px;background:#f7f8fc}
.dc-sheet .dc-meta div{display:flex;gap:6px}.dc-sheet .dc-meta b{min-width:64px;color:#334155}
.dc-sheet p{margin:0 0 10px;text-align:justify}
.dc-sheet .dc-sig{margin-top:34px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px}
.dc-sheet .dc-sig .nm{font-weight:700}
.dc-sheet .dc-sig .stamp{border:1px dashed #94a3b8;color:#94a3b8;border-radius:8px;padding:16px 26px;font-size:12px}
.dc-sheet .dc-foot{margin-top:26px;border-top:1px solid #d8dbe6;padding-top:8px;font-size:11.5px;color:#64748b;display:flex;justify-content:space-between}
.dc-ack{display:flex;gap:10px;align-items:flex-end;margin-top:26px;font-size:12.5px;color:#334155}
.dc-ack .ln{flex:1;border-bottom:1px dotted #94a3b8;height:16px}
.dc-thumb{border:1px solid var(--line);border-radius:10px;overflow:hidden;max-width:100%;background:#fff}
.dc-thumb img{display:block;width:100%;max-width:520px;height:auto}
.dc-scanprev{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.dc-scanprev img{max-width:150px;max-height:190px;border:1px solid var(--line);border-radius:8px;background:#fff}
.dc-sheet .dc-two{display:flex;gap:5mm;align-items:flex-start}
.dc-sheet .dc-two>.dc-txt{flex:1 1 0;min-width:0}
.dc-sheet .dc-two>.dc-scan{flex:0 0 45%}
.dc-scan{border:1px solid #d8dbe6;border-radius:6px;padding:3px;background:#fff}
.dc-scan img{display:block;width:100%;height:auto;max-height:150mm;object-fit:contain;margin:0 0 3px}
.dc-scan .cap{font-size:10.5px;color:#64748b;text-align:center;padding:1px 0 2px}
.dc-sheet.dc-scanpage{display:block;padding:6mm;box-sizing:border-box;text-align:center}
.dc-sheet.dc-scanpage img{display:block;margin:0 auto;width:auto;height:285mm;max-width:198mm;object-fit:contain}
@media print{
 @page dcmemo{size:A4 portrait;margin:0}
 body>*:not(#dcPv){display:none!important}
 html,body{background:#fff!important;margin:0!important;padding:0!important}
 #dcPv{display:block!important;position:static!important;inset:auto!important;background:#fff!important;overflow:visible!important;padding:0!important}
 #dcPv .dc-bar{display:none!important}
 #dcPv .dc-wrap{padding:0!important;display:block!important}
 .dc-sheet{page:dcmemo;transform:none!important;box-shadow:none!important;margin:0!important;width:210mm!important;min-height:297mm}
}`;
 document.head.appendChild(st);
}

/* ===== صورة الترويسة ===== */
let _lhu=null,_lhk='';
async function lhURL(){
 const L=LH();if(!L.fid&&!L.data)return '';
 const k=(L.fid||'local')+'|'+(L.data?String(L.data).length:0);
 if(_lhu!==null&&_lhk===k)return _lhu;
 let u='';
 if(L.data)u=L.data;else if(window.fbFile){try{u=await window.fbFile(L)||''}catch(e){u=''}}
 _lhu=u;_lhk=k;return u;
}
function loadPdfJs(){
 if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
 return new Promise((res,rej)=>{
  const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  s.onload=()=>{try{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'}catch(e){}res(window.pdfjsLib)};
  s.onerror=()=>rej(new Error('pdfjs'));document.head.appendChild(s)});
}
function canvasShot(im){
 const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,s=Math.min(1,1700/w);
 const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c;
}
function imgFromSrc(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('img'));im.src=src})}
function readAsDataURL(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('read'));r.readAsDataURL(f)})}
async function pdfFirstPage(f){
 const lib=await loadPdfJs(),buf=await f.arrayBuffer(),pdf=await lib.getDocument({data:buf}).promise,p=await pdf.getPage(1);
 const vp0=p.getViewport({scale:1}),scale=Math.min(2.2,1700/vp0.width),vp=p.getViewport({scale});
 const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
 await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return c;
}
async function pdfPages(f,max){
 const lib=await loadPdfJs(),buf=await f.arrayBuffer(),pdf=await lib.getDocument({data:buf}).promise;
 const n=Math.min(pdf.numPages,max||4),out=[];
 for(let i=1;i<=n;i++){
  const p=await pdf.getPage(i),vp0=p.getViewport({scale:1}),scale=Math.min(2.2,1700/vp0.width),vp=p.getViewport({scale});
  const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
  await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;out.push(c);
 }
 return{pages:out,total:pdf.numPages};
}
/* صور السكان المحفوظة مع المستند (صفحة أو أكتر) */
async function scanURLs(m){
 const s=m&&m.scan;if(!s||!Array.isArray(s.pages))return[];
 const out=[];
 for(const p of s.pages){let u='';if(p&&p.data)u=p.data;else if(p&&p.fid&&window.fbFile){try{u=await window.fbFile(p)||''}catch(e){u=''}}if(u)out.push(u)}
 return out;
}

/* ===== المعاينة والطباعة ===== */
function sheetHTML(m,url,scans){
 const d=buildDoc(m),L=LH(),pad=`padding:${+L.mt||42}mm ${+L.mr||18}mm ${+L.mb||30}mm ${+L.ml||18}mm`;
 const bg=url?` style="background-image:url('${url}')"`:'';
 const sc=Array.isArray(scans)?scans:[];
 const pose=(m.scan&&m.scan.pose)||'beside';
 const two=sc.length&&pose==='beside';
 const meta=d.meta.length?`<div class="dc-meta">${d.meta.map(([k,v])=>`<div><b>${E(k)}</b><span>${String(v).indexOf('/')>=0?R(v):E(v)}</span></div>`).join('')}</div>`:'';
 const top=url?'':`<div class="dc-top"><span>${E(d.company)}</span><span>${R(m.ref||autoRef(m))}</span></div>`;
 const txt=`${top}
  <h1>${E(d.title)}</h1>${d.sub?`<div class="dc-sub">${E(d.sub)}</div>`:''}
  ${meta}
  ${d.paras.map(p=>`<p>${E(p)}</p>`).join('')}
  ${d.ack?`<div class="dc-ack"><span>${E(d.ack)}:</span><span class="ln"></span></div>`:''}
  <div class="dc-sig"><div><div class="nm">${E(d.sig.name||'')}</div><div>${E(d.sig.title||'')}</div></div><div class="stamp">الختم</div></div>
  <div class="dc-foot"><span>${E(d.company)}</span><span>${E(m.type||'')} — ${R(m.ref||autoRef(m))}</span></div>`;
 const scanCol=two?`<div class="dc-scan">${sc.map(u=>`<img src="${u}" alt="سكان المستند">`).join('')}<div class="cap">صورة المستند الموقّع — ${E(m.ref||autoRef(m))}</div></div>`:'';
 const inner=two?`<div class="dc-txt">${txt}</div>${scanCol}`:txt;
 const more=(sc.length&&pose==='page')?sc.map(u=>`<div class="dc-sheet dc-scanpage"><img src="${u}" alt="سكان المستند"></div>`).join(''):'';
 return `<div class="dc-sheet"${bg}><div class="dc-inner${two?' dc-two':''}" style="${pad};font-size:${+L.fs||15}px">${inner}</div></div>`+more;
}
async function openPrev(m){
 css();
 const url=await lhURL();
 const pose=(m.scan&&m.scan.pose)||'beside';
 const scans=pose==='none'?[]:await scanURLs(m);
 let o=document.getElementById('dcPv');
 if(!o){o=document.createElement('div');o.id='dcPv';document.body.appendChild(o)}
 const scNote=scans.length?`<span style="color:#93c5fd">📎 سكان مرفق (${scans.length} صفحة) — ${pose==='page'?'في صفحة بعد القرار':'جنب نص القرار'}</span>`:'';
 o.innerHTML=`<div class="dc-bar"><b>معاينة الطباعة — A4</b><span class="mut" style="color:#cbd5e1">${LH().fid||LH().data?'الترويسة مفعّلة':'مفيش ترويسة مرفوعة — تقدر ترفعها من «ترويسة الشركة»'}</span>${scNote}<span class="sp"></span><button class="btn" onclick="window.print()">🖨 طباعة / PDF</button><button class="btn g" onclick="dcClose()">إغلاق</button></div><div class="dc-wrap">${sheetHTML(m,url,scans)}</div>`;
 o.classList.add('on');document.body.style.overflow='hidden';
 fit();window.addEventListener('resize',fit);
}
function fit(){const o=document.getElementById('dcPv');if(!o)return;const shs=[...o.querySelectorAll('.dc-sheet')];if(!shs.length)return;
 const avail=o.clientWidth-40,sc=Math.min(1,avail/794);
 shs.forEach(sh=>{sh.style.transform='scale('+sc.toFixed(4)+')';sh.style.marginBottom=(-(1-sc)*sh.offsetHeight)+'px'});}
window.dcClose=()=>{const o=document.getElementById('dcPv');if(o){o.classList.remove('on');o.innerHTML=''}document.body.style.overflow='';window.removeEventListener('resize',fit)};

/* ===== القائمة ===== */
function listV(){
 const s=S(),all=memos().slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||(parseInt(b.no,10)||0)-(parseInt(a.no,10)||0));
 const years=[...new Set(all.map(yOf))].sort().reverse();
 const q=String(s.q||'').trim().toLowerCase(),yr=s.yr||'';
 const L=all.filter(m=>(!yr||yOf(m)===yr)&&(!q||[m.subject,m.emp,m.to,m.body,m.type,m.ref,m.no].some(x=>String(x||'').toLowerCase().includes(q))));
 const ed=!ro(),cnt={};
 all.forEach(m=>{cnt[m.type]=(cnt[m.type]||0)+1});
 $('#main').innerHTML=`<div class="top"><h2>${E(M.memo.t)}</h2>
  <div class="noprint" style="display:flex;gap:6px;flex-wrap:wrap">
   ${ed?`<button class="btn" onclick="dmNew()">+ قرار / مذكرة جديدة</button>`:''}
   <button class="btn g" onclick="_dm.v='lh';render()">🏢 ترويسة الشركة</button>
   <button class="btn g" onclick="_dm.v='ai';render()">✨ إعداد الذكاء الاصطناعي</button>
  </div></div>
 <div class="box noprint"><form onsubmit="return false"><div class="drow">
  <label>السنة<select onchange="_dm.yr=this.value;render()"><option value="">كل السنوات</option>${years.map(y=>`<option value="${y}" ${y===yr?'selected':''}>${y}</option>`).join('')}</select></label>
  <label>بحث (موضوع، موظف، نص، رقم)<input id="df_q" value="${E(s.q||'')}" placeholder="اكتب كلمة..." oninput="_dm.q=this.value;dmSearch()"></label>
 </div></form></div>
 <div class="box"><div class="tw"><table><tr><th>النوع</th><th>الرقم</th><th>التاريخ</th><th>الموضوع</th><th>الموظف / الجهة</th><th>الحالة</th><th class="noprint"></th></tr>
 ${L.length?L.map(m=>`<tr><td><span class="tag">${E(m.type||'')}</span>${(m.scan&&Array.isArray(m.scan.pages)&&m.scan.pages.length)?` <span title="فيه سكان مرفق">📎</span>`:''}</td><td>${E(m.no||'—')}</td><td>${E(m.date||'')}</td><td style="white-space:normal;min-width:200px">${E(m.subject||'(بدون موضوع)')}</td><td>${E(m.emp||m.to||'—')}</td><td><span class="tag ${m.st==='معتمد'?'':'w'}">${E(m.st||'مسودة')}</span></td>
  <td class="noprint"><button class="btn s" onclick="dmShow('${m.id}')">عرض / طباعة</button>${ed?`<button class="btn s g" onclick="dmEdit('${m.id}')">تعديل</button><button class="btn s r" onclick="dmDel('${m.id}')">حذف</button>`:''}</td></tr>`).join(''):`<tr><td colspan="7" class="mut">لا توجد قرارات أو مذكرات ${yr?'في سنة '+E(yr):''}${q?'مطابقة للبحث':''}. ${ed?'اضغط «+ قرار / مذكرة جديدة» واكتب اللي انت عايزه، والبرنامج يطلعلك الصيغة الرسمية جاهزة للطباعة.':''}</td></tr>`}
 </table></div>
 <p class="mut" style="margin-top:10px">${all.length?Object.keys(cnt).map(k=>E(k)+': '+cnt[k]).join(' — ')+' (الإجمالي '+all.length+')':'لسه مفيش مستندات محفوظة.'}</p></div>`;
}
window.dmSearch=()=>{clearTimeout(window._dmT);window._dmT=setTimeout(()=>{const a=document.activeElement;const id=a&&a.id;render();if(id){const n=document.getElementById(id);if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}}},350)};

/* ===== المحرر ===== */
function formV(){
 const s=S(),m=s.f||(s.f=blank());
 if(!m.no)m.no=nextNo(m.type,m.date);
 if(!m.ref)m.ref=autoRef(m);
 const ed=!ro();
 const empOpt=`<option value="">—</option>${(D.emp||[]).map(e=>`<option value="${E(e.name)}" ${e.name===m.emp?'selected':''}>${E(e.name)}</option>`).join('')}`;
 const inp=(k,l,ph,type)=>`<label>${l}<input id="df_${k}" value="${E(m[k]||'')}" placeholder="${E(ph||'')}" ${type?`type="${type}"`:''} oninput="_dm.f.${k}=this.value${k==='date'||k==='no'?';dmRef()':''}"></label>`;
 $('#main').innerHTML=`<div class="top"><h2>${m.id?'تعديل مستند':'مستند جديد'}</h2><div class="noprint dc-toolbar">
  <button class="btn g" onclick="_dm.v='list';_dm.f=null;render()">رجوع للقائمة</button>
  ${ed?`<button class="btn g" onclick="dmGen()">📝 توليد الصياغة من القالب</button>
  <button class="btn g" onclick="dmAI()">✨ تحسين بالذكاء الاصطناعي</button>
  <button class="btn" onclick="dmPrev()">👁 معاينة وطباعة</button>
  <button class="btn" onclick="dmSave()">💾 حفظ</button>`:''}
 </div></div>
 <div class="box"><div class="dc-tags">${TYPES.map(t=>`<button class="btn s ${t===m.type?'':'g'}" onclick="dmType('${E(t)}')">${E(t)}</button>`).join('')}</div>
 <form onsubmit="return false">
 <div class="drow">
  <label>النوع<select onchange="dmType(this.value)">${TYPES.map(t=>`<option ${t===m.type?'selected':''}>${E(t)}</option>`).join('')}</select></label>
  ${inp('no','الرقم','12')}
  ${inp('date','التاريخ','', 'date')}
  ${inp('ref','الرقم المرجعي','HR/2026/012')}
  <label>الحالة<select onchange="_dm.f.st=this.value">${STS.map(x=>`<option ${x===m.st?'selected':''}>${E(x)}</option>`).join('')}</select></label>
 </div>
 <div class="drow">
  <label>الموظف<select onchange="dmPickEmp(this.value)">${empOpt}</select></label>
  ${inp('job','الوظيفة','')}
  ${inp('dept','الإدارة','')}
 </div>
 <div class="drow">
  ${inp('to','إلى / الجهة','اسم الشخص أو الجهة')}
  ${inp('from','من','إدارة الموارد البشرية')}
  ${inp('cc','نسخة إلى','اختياري')}
 </div>
 <div class="drow">
  ${inp('subject','الموضوع','مثال: ترقية / مخالفة تأخير / إفادة راتب')}
  <label>مستوى الإنذار<select onchange="_dm.f.level=this.value">${['','أول','ثاني','ثالث','نهائي'].map(x=>`<option value="${x}" ${x===(m.level||'')?'selected':''}>${x||'—'}</option>`).join('')}</select></label>
  ${inp('start','تاريخ المباشرة / بداية التكليف','','date')}
 </div>
 <div class="dc-w"><span>اكتب اللي انت عايزه بكلامك (كل سطر = نقطة أو مادة)</span><textarea id="df_points" style="height:140px" oninput="_dm.f.points=this.value" placeholder="مثال:&#10;ترقية السيد/ محمد إلى وظيفة مدير إدارة بدرجة أخصائي أول&#10;زيادة الراتب الأساسي بنسبة 15% اعتبارًا من أول الشهر القادم">${E(m.points||'')}</textarea></div>
 <div class="dc-w"><span>النص النهائي (تعدّله براحتك قبل الطباعة)</span><textarea id="df_body" style="height:280px" oninput="_dm.f.body=this.value">${E(m.body||'')}</textarea></div>
 ${scanV(m)}
 </form>
 <p class="mut">«توليد الصياغة من القالب» بيكتب النص الرسمي من النقاط اللي كتبتها. لو ركّبت مفتاح الذكاء الاصطناعي، «تحسين بالذكاء الاصطناعي» بيعيد الصياغة بصيغة أقوى، والاتنين اختياريين — البرنامج شغال من غير نت.</p>
 ${!aiKey()?`<div class="dc-note">الذكاء الاصطناعي مش مفعّل. لو عايزه: <a href="#" onclick="_dm.v='ai';render();return false">إعداد المفتاح في دقيقة</a> (اختياري).</div>`:''}
 </div>`;
 scanFill(m);
}
/* ===== سكان المستند (القرار / المذكرة) ===== */
function scanV(m){
 const s=(m.scan&&Array.isArray(m.scan.pages)&&m.scan.pages.length)?m.scan:null;
 const pose=(m.scan&&m.scan.pose)||'beside';
 return `<div class="dc-w"><span>سكان القرار / المذكرة الموقّع (اختياري — صورة أو PDF)</span>
 <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">
  <label class="btn" style="flex-direction:row;cursor:pointer">📎 إرفاق سكان<input type="file" hidden accept="image/*,.pdf" multiple onchange="dmPickScan(this)"></label>
  ${s?`<label style="flex:0 1 300px">مكان السكان في الطباعة<select onchange="_dm.f.scan.pose=this.value"><option value="beside" ${pose==='beside'?'selected':''}>جنب نص القرار في نفس الصفحة</option><option value="page" ${pose==='page'?'selected':''}>في صفحة لوحدها بعد القرار</option><option value="none" ${pose==='none'?'selected':''}>من غير سكان في الطباعة</option></select></label>
  <button class="btn g" onclick="dmPrev()">👁 معاينة بالطباعة</button>
  <button class="btn r" onclick="dmDelScan()">حذف السكان</button>`:''}
 </div>
 <div id="scMsg" class="mut" style="margin-top:6px">${s?('مرفق '+s.pages.length+' صفحة'+(s.name?' — '+E(s.name):'')):'مفيش سكان مرفق. لو القرار موقّع ومختوم على ورق، صوّره أو اعمله PDF وارفعه هنا — هيطلع مع القرار في نفس الورقة وقت الطباعة.'}</div>
 <div class="dc-scanprev" id="scPrev"></div></div>`;
}
async function scanFill(m){
 const box=document.getElementById('scPrev');if(!box||!m||!m.scan)return;
 const us=await scanURLs(m);if(!us.length)return;
 box.innerHTML=us.map((u,i)=>`<img src="${u}" alt="سكان ${i+1}">`).join('');
}
window.dmPickScan=async input=>{
 const fs=[...((input&&input.files)||[])];if(!fs.length)return;
 const m=S().f;if(!m)return;
 const msg=document.getElementById('scMsg');const say=t=>{if(msg)msg.textContent=t};
 m.scan=(m.scan&&Array.isArray(m.scan.pages))?m.scan:{pose:'beside',pages:[]};
 let left=8-m.scan.pages.length;
 for(const f of fs){
  if(left<=0){say('الحد الأقصى 8 صفحات سكان للمستند الواحد.');break}
  if(f.size>12e6){say('الملف '+f.name+' كبير ('+Math.round(f.size/1048576)+' ميجا). خليه أقل من 12 ميجا.');continue}
  say('جارٍ تجهيز '+f.name+'...');
  try{
   if(/pdf$/i.test(f.name)||f.type==='application/pdf'){
    const r=await pdfPages(f,left);
    r.pages.forEach(c=>m.scan.pages.push({name:f.name,data:c.toDataURL('image/jpeg',0.84)}));
    if(r.total>r.pages.length)say('ملف الـPDF فيه '+r.total+' صفحة — اتاخد أول '+r.pages.length+' صفحة بس.');
   }else{
    const src=await readAsDataURL(f),im=await imgFromSrc(src),c=canvasShot(im);
    m.scan.pages.push({name:f.name,data:c.toDataURL('image/jpeg',0.84)});
   }
   left=8-m.scan.pages.length;
  }catch(e){say(e&&e.message==='pdfjs'?'مش قادر أحمّل قارئ PDF من الإنترنت. حوّل السكان لصورة JPG وارفعه.':'مش قادر أقرأ الملف '+f.name+'. جرّب صورة JPG أو PNG.')}
 }
 input.value='';
 if(!m.scan.pages.length)m.scan=null;
 render();
 toastMsg(m.scan?'تم إرفاق السكان — هيظهر مع القرار في المعاينة والطباعة':'مفيش سكان اتضاف');
};
/* حذف صفحات السكان: كلها في دفعة واحدة — يا كله يا مفيش حاجة */
async function dmDropPages(pages){
 const list=(pages||[]).filter(p=>p&&p.fid);
 if(!list.length)return null;
 if(!window.fbDelFiles){
  if(!window.fbDelFile)return null;
  const bad=[];
  for(const p of list){try{const r=await window.fbDelFile(p);if(r&&r.ok===false)bad.push(r.error||'unknown')}catch(e){bad.push((e&&(e.code||e.message))||'unknown')}}
  return bad.length?bad[0]:null;
 }
 try{const r=await window.fbDelFiles(list);return (r&&r.ok===false)?(r.error||'unknown'):null}
 catch(e){return (e&&(e.code||e.message))||'unknown'}}
window.dmDelScan=async()=>{const m=S().f;if(!m)return;if(!confirm('حذف سكان المستند؟'))return;
 const pages=((m.scan&&Array.isArray(m.scan.pages))?m.scan.pages:[]).slice();
 const say=t=>{const el=document.getElementById('scMsg');if(el)el.textContent=t};
 say('جارٍ حذف السكان من السحابة...');
 const err=await dmDropPages(pages);
 if(err){say('');alert('مش قادر أحذف السكان من السحابة ('+err+'). المرفق زي ما هو ولسه مربوط بالمستند — جرّب تاني.');return}
 m.scan=null;
 if(m.id){const L=memos();const i=L.findIndex(x=>x.id===m.id);if(i>=0)L[i]=Object.assign({},L[i],{scan:null});save()}
 render();toastMsg('تم حذف السكان من المستند ومن السحابة')};
window.dmType=t=>{const m=S().f;if(!m)return;m.type=t;if(!m.id){m.no=nextNo(t,m.date)}m.ref=autoRef(m);render()};
window.dmRef=()=>{const m=S().f;if(!m)return;m.ref=autoRef(m);const e=document.getElementById('df_ref');if(e)e.value=m.ref};
window.dmPickEmp=n=>{const m=S().f;if(!m)return;m.emp=n;const e=(D.emp||[]).find(x=>x.name===n);if(e){m.job=e.title||'';m.dept=e.dept||'';if(!m.start)m.start=e.start||''}render()};
window.dmNew=()=>{const s=S();s.v='form';s.f=blank();s.f.no=nextNo(s.f.type,today);s.f.ref=autoRef(s.f);render()};
window.dmEdit=id=>{const m=memos().find(x=>x.id===id);if(!m)return;const s=S();s.v='form';s.f=JSON.parse(JSON.stringify(m));render()};
window.dmGen=()=>{const m=S().f;if(!m)return;const d=buildDoc(m);m.body=d.paras.join('\n\n');const t=document.getElementById('df_body');if(t)t.value=m.body;toastMsg('تم توليد الصياغة — راجعها وعدّلها براحتك')};
window.dmSave=()=>{const m=S().f;if(!m)return;
 if(!String(m.subject||'').trim()&&!String(m.points||'').trim()){alert('اكتب الموضوع أو النقاط المطلوبة الأول');return}
 if(!String(m.body||'').trim()){dmGen()}
 const L=memos();
 if(m.id){const i=L.findIndex(x=>x.id===m.id);if(i>=0)L[i]=Object.assign({},L[i],m)}else{m.id=uid();m.created=new Date().toISOString();L.push(m)}
 save();S().v='list';S().f=null;render();toastMsg('تم الحفظ')};
window.dmDel=async id=>{const m=memos().find(x=>x.id===id);if(!m)return;
 /* حذف المستند نهائيًا محتاج صلاحية «كاملة» — بنتأكد قبل ما نلمس أي جزء من السكان */
 if(window.fbLevel){const lv=window.fbLevel('leg');
  if(lv!=='full'){alert('حذف المستند نهائيًا محتاج صلاحية «كاملة» على القرارات. صلاحيتك الحالية: '+(lv==='edit'?'تعديل بس':'قراءة')+'. مفيش أي حاجة اتلمست — لا المستند ولا السكان.');return}}
 if(!confirm('حذف «'+(m.subject||m.type)+'» نهائيًا؟'))return;
 const pages=((m.scan&&Array.isArray(m.scan.pages))?m.scan.pages:[]).slice();
 const err=await dmDropPages(pages);
 if(err){alert('مش قادر أحذف سكان المستند من السحابة ('+err+'). المستند لسه موجود زي ما هو — جرّب تاني.');return}
 D.dec=memos().filter(x=>x.id!==id);save();render();toastMsg('تم حذف المستند وسكانه')};
window.dmShow=id=>{const m=memos().find(x=>x.id===id);if(!m)return;openPrev(m)};
window.dmPrev=()=>{const m=S().f;if(!m)return;if(!String(m.body||'').trim())dmGen();openPrev(m)};
function toastMsg(t){try{if(window.toastMsg2)return toastMsg2(t)}catch(e){}const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;inset-inline:0;bottom:22px;margin:auto;width:fit-content;background:#0f172a;color:#fff;padding:10px 18px;border-radius:12px;z-index:9999;font-size:14px;box-shadow:0 10px 30px #0006';document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}

/* ===== الترويسة ===== */
function lhV(){
 const L=LH(),has=L.fid||L.data;
 $('#main').innerHTML=`<div class="top"><h2>ترويسة الشركة</h2><div class="noprint"><button class="btn g" onclick="_dm.v='list';render()">رجوع للقائمة</button></div></div>
 <div class="box"><h3>🏢 رفع الترويسة</h3>
 <p class="mut">ارفع ترويسة الشركة (صورة PNG/JPG أو ملف PDF — الصفحة الأولى بس). البرنامج بيستخدمها خلفية لكل ورقة A4، والنص بيتكتب فوقها في المساحة اللي تحددها تحت.</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
  <label class="btn" style="flex-direction:row;cursor:pointer">📤 اختيار ملف الترويسة<input type="file" hidden accept="image/*,.pdf" onchange="dmPickLH(this)"></label>
  ${has?`<button class="btn r" onclick="dmDelLH()">حذف الترويسة</button>`:''}
 </div>
 <div id="lhMsg" class="mut" style="margin-top:8px"></div>
 ${has?`<div style="margin-top:14px" class="dc-thumb"><img id="lhImg" alt="الترويسة"></div>`:''}
 </div>
 <div class="box"><h3>⚙️ إعدادات الصفحة</h3><div style="display:flex;gap:10px;flex-wrap:wrap">
  <label>اسم الشركة<input value="${E(L.company||'')}" oninput="_dmLH('company',this.value)"></label>
  <label>مسافة فوق (مم)<input type="number" value="${+L.mt||42}" oninput="_dmLH('mt',this.value)"></label>
  <label>مسافة تحت (مم)<input type="number" value="${+L.mb||30}" oninput="_dmLH('mb',this.value)"></label>
  <label>مسافة يمين (مم)<input type="number" value="${+L.ml||18}" oninput="_dmLH('ml',this.value)"></label>
  <label>مسافة يسار (مم)<input type="number" value="${+L.mr||18}" oninput="_dmLH('mr',this.value)"></label>
  <label>حجم الخط<input type="number" value="${+L.fs||15}" oninput="_dmLH('fs',this.value)"></label>
 </div>
 <p style="margin-top:10px"><button class="btn" onclick="dmSaveLH()">حفظ الإعدادات</button> <button class="btn g" onclick="dmTestPrev()">معاينة نموذج</button></p>
 <p class="mut">لو الترويسة فيها شعار فوق وعنوان تحت، خلّي «مسافة فوق» و«مسافة تحت» كافيين عشان النص مايتداخلش معاهم.</p></div>`;
 const img=document.getElementById('lhImg');
 if(img)lhURL().then(u=>{if(u)img.src=u;else img.replaceWith(Object.assign(document.createElement('p'),{className:'mut',textContent:'مش قادر أحمّل صورة الترويسة — ارفعها تاني.'}))});
}
window._dmLH=(k,v)=>{const L=LH();L[k]=(k==='company')?v:(+v||0)};
window.dmSaveLH=()=>{save();toastMsg('تم حفظ إعدادات الترويسة');render()};
window.dmDelLH=()=>{if(!confirm('حذف الترويسة؟ الطباعة هتبقى على ورق فاضي من غير ترويسة.'))return;D.decLH=Object.assign(LH(),{name:'',data:'',fid:''});_lhu=null;_lhk='';save();render()};
window.dmTestPrev=()=>openPrev(Object.assign(blank(),{no:'1',ref:'نموذج/2026/001',subject:'نموذج لمعاينة الترويسة',emp:(D.emp&&D.emp[0]&&D.emp[0].name)||'محمد',job:(D.emp&&D.emp[0]&&D.emp[0].title)||'',points:'هذا نموذج لمعاينة شكل الورقة على الترويسة. اكتب هنا نقاط المستند الحقيقي.',body:'هذا نموذج لمعاينة شكل الورقة على الترويسة قبل الطباعة.\n\nعدّل المسافات من الإعدادات لحد ما النص يبقى في مكانه الصح.'}));
window.dmPickLH=async input=>{
 const f=input.files&&input.files[0];if(!f){return}
 const msg=document.getElementById('lhMsg');const say=t=>{if(msg)msg.textContent=t};
 if(f.size>8e6){say('الملف كبير ('+Math.round(f.size/1048576)+' ميجا). اختار ملف أصغر من 8 ميجا.');input.value='';return}
 say('جارٍ التجهيز...');
 try{
  let c;
  if(/pdf$/i.test(f.name)||f.type==='application/pdf'){say('جارٍ تحويل PDF لصورة...');c=await pdfFirstPage(f)}
  else{const src=await readAsDataURL(f);const im=await imgFromSrc(src);c=canvasShot(im)}
  const data=c.toDataURL('image/jpeg',0.86);
  const L=LH();L.name=f.name;L.data=data;L.fid='';_lhu=null;_lhk='';
  say('تم تجهيز الترويسة ('+Math.round(data.length/1024)+' كيلوبايت). اضغط حفظ الإعدادات لو عدّلت المسافات.');
  save();render();toastMsg('تم حفظ الترويسة');
 }catch(e){say(e&&e.message==='pdfjs'?'مش قادر أحمّل قارئ PDF من الإنترنت. حوّل الترويسة لصورة PNG أو JPG وارفعها.':'مش قادر أقرأ الملف ده. جرّب صورة PNG أو JPG.')}
 input.value='';
};

/* ===== الذكاء الاصطناعي ===== */
const aiKey=()=>{try{return localStorage.getItem(LSAI)||''}catch(e){return ''}};
const MODELS=['gemini-4-hydrogen','gemini-3.8-flash','gemini-3.5-flash-lite'];
const RETRY_MS=1500,RETRY_STATUS=[429,500,502,503,504];
const BUSY=/high demand|overloaded|try again|unavailable|temporar|capacity|RESOURCE_EXHAUSTED|rate.?limit|quota|exhausted/i;
function aiV(){
 const k=aiKey(),masked=k?k.slice(0,4)+'••••'+k.slice(-4):'';
 $('#main').innerHTML=`<div class="top"><h2>إعداد الذكاء الاصطناعي (اختياري)</h2><div class="noprint"><button class="btn g" onclick="_dm.v='list';render()">رجوع للقائمة</button></div></div>
 <div class="box"><h3>✨ إيه اللي بيحصل هنا؟</h3>
 <p class="mut">من غير أي إعداد، البرنامج بيكتب القرار أو المذكرة من القوالب الجاهزة اللي جواه. لو عايز صياغة أذكى وأقرب لكلامك، بتجيب مفتاح مجاني من Google AI Studio مرة واحدة وتحطه هنا، وبعد كده زر «تحسين بالذكاء الاصطناعي» بيعيد صياغة النص بصيغة رسمية.</p>
 <ol class="dc-steps">
  <li>افتح صفحة المفاتيح: <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a></li>
  <li>سجّل دخول بحساب Google بتاعك (أي حساب Gmail).</li>
  <li>اضغط <code>Create API key</code> واختار أي مشروع (أو «Create project» لو مفيش).</li>
  <li>انسخ المفتاح اللي بيبدأ بـ <code>AIza...</code>.</li>
  <li>الصقه في الخانة تحت واضغط «حفظ المفتاح».</li>
 </ol>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-top:12px">
  <label style="min-width:320px">مفتاح Google AI Studio<input id="aiK" type="password" value="${E(k)}" placeholder="AIza..." autocomplete="off"></label>
  <button class="btn" onclick="dmSaveKey()">حفظ المفتاح</button>
  <button class="btn g" onclick="dmTestKey()">اختبار المفتاح</button>
  ${k?`<button class="btn r" onclick="dmDelKey()">حذف المفتاح</button>`:''}
 </div>
 <p class="mut" id="aiMsg" style="margin-top:8px">${k?'المفتاح محفوظ على الجهاز ده بس ('+E(masked)+').':'مفيش مفتاح محفوظ.'}</p>
 <div class="dc-note"><b>ملاحظات مهمة:</b><br>• المفتاح بيتحفظ في متصفح الجهاز ده لوحده، ومش بيتبعت للسحابة ولا لباقي المستخدمين.<br>• الخطة المجانية من Google بتسمح باستخدام مجاني بحدود يومية، وممكن تستخدم النص لتحسين خدماتها — فلو المستند فيه بيانات حساسة جدًا استخدم القوالب الجاهزة أو احذف الأسماء قبل التحسين.<br>• لو المفتاح وقف أو الحد اليومي خلص، البرنامج هيقولك والقالب الجاهز هيفضل شغال عادي.</div>
 </div>`;
}
window.dmSaveKey=()=>{const v=(document.getElementById('aiK').value||'').trim();if(!v){alert('الصق المفتاح الأول');return}
 if(!/^AIza[0-9A-Za-z_\-]{20,}$/.test(v)){if(!confirm('الشكل مش زي مفاتيح Google المعتادة (بتبدأ بـ AIza). تحفظه زي ما هو؟'))return}
 try{localStorage.setItem(LSAI,v)}catch(e){alert('المتصفح مش سامح بالحفظ');return}
 render();toastMsg('تم حفظ المفتاح')};
window.dmDelKey=()=>{if(!confirm('حذف المفتاح من الجهاز؟'))return;try{localStorage.removeItem(LSAI)}catch(e){}render()};
window.dmTestKey=async()=>{const v=(document.getElementById('aiK').value||'').trim()||aiKey();const msg=document.getElementById('aiMsg');
 if(!v){alert('الصق المفتاح الأول');return}msg.textContent='جارٍ الاختبار...';
 try{const t=await gemini(v,'اكتب جملة واحدة قصيرة بالعربي تقول: الاتصال شغال.',(n,tot)=>{msg.textContent='جارٍ الاختبار... ('+n+'/'+tot+')'});msg.textContent='✅ المفتاح شغال: '+t.slice(0,120)}catch(e){msg.textContent='❌ '+(e.message||e)}};
function aiKind(status,em){
 const m=String(em||'');
 if(/API key not valid|API_KEY_INVALID|invalid api key|api key expired|invalid authentication credentials|UNAUTHENTICATED/i.test(m))return 'key';
 if(/PERMISSION_DENIED|SERVICE_DISABLED|has not been used in project|is not enabled for|API has not been used|does not have permission|caller does not have|not found for API version|is not found|NOT_FOUND|unsupported model|not supported for/i.test(m))return 'model';
 if(status===401)return 'key';
 if(status===403||status===404)return 'model';
 if(RETRY_STATUS.indexOf(status)>=0||BUSY.test(m))return 'outage';
 return 'other';
}
async function aiOnce(key,mdl,prompt){
 let r,j;
 try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+mdl+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.35,maxOutputTokens:4096}})});j=await r.json().catch(()=>null)}
 catch(e){throw {net:true,msg:'مش قادر أوصل لخدمة Google. اتأكد من الإنترنت.'}}
 if(r.ok){
  const t=((j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).map(p=>p.text||'').join('').trim();
  if(t)return t;
  throw {retry:true,msg:'رد فاضي من الموديل'};
 }
 const em=(j&&j.error&&j.error.message)||('HTTP '+r.status);
 /* تصنيف الخطأ: مفتاح غلط / صلاحية موديل أو مشروع / انقطاع حقيقي — تلات حالات مختلفة، وكل واحدة ليها رسالة */
 const kind=aiKind(r.status,em);
 throw {kind,msg:em,status:r.status};
}
/* بيجرّب كل الموديلات بالترتيب: لو واحد مشغول أو واقع، بينتقل للي بعده.
   ولو كلهم فشلوا، بيستنى لحظة ويعيد الدورة مرة واحدة قبل ما يطلع رسالة خطأ. */
async function gemini(key,prompt,onTry){
 const total=MODELS.length*2;let n=0,net=false,last='',sawModel=false,sawOutage=false,sawOther=false;
 for(let pass=0;pass<2;pass++){
  for(const mdl of MODELS){
   n++;if(onTry){try{onTry(n,total)}catch(e){}}
   try{return await aiOnce(key,mdl,prompt)}
   catch(e){
    if(e&&e.net){net=true;last=e.msg||String(e);continue}
    const k=(e&&e.kind)||'other';
    if(k==='key')throw new Error('المفتاح غير صحيح أو منتهي. انسخه تاني من aistudio.google.com/apikey');
    if(k==='model')sawModel=true;else if(k==='outage')sawOutage=true;else sawOther=true;
    last=(e&&e.msg)||String(e);
   }
  }
  if(pass===0)await new Promise(r=>setTimeout(r,RETRY_MS));
 }
 if(sawModel&&!sawOutage)throw new Error('المفتاح شغال، بس مش مسموح له يستخدم الموديلات دي. يا إما خدمة الذكاء الاصطناعي (Generative Language API) مش مفعّلة في المشروع اللي المفتاح بتاعه، يا إما المفتاح مالوش صلاحية على الموديلات دي. افتح aistudio.google.com/apikey واعمل مفتاح من مشروع مفعّل فيه الخدمة، أو جرّب مفتاح تاني.');
 if(sawOutage)throw new Error('الخدمة مشغولة دلوقتي وكل الموديلات تحت ضغط. جرّب تاني بعد دقيقة، أو استخدم «توليد الصياغة من القالب» لحد ما تهدى.');
 if(net)throw new Error('مش قادر أوصل لخدمة Google. اتأكد من الإنترنت وجرّب تاني.');
 if(sawOther)throw new Error('حصل خطأ غير متوقع في خدمة الذكاء الاصطناعي: '+(last||'بدون تفاصيل'));
 throw new Error('الخدمة مش ردّت بأي نتيجة. جرّب تاني بعد لحظة.');
}
window.dmAI=async()=>{
 const m=S().f;if(!m)return;
 const key=aiKey();
 if(!key){if(confirm('مفيش مفتاح ذكاء اصطناعي محفوظ. تفتح صفحة الإعداد دلوقتي؟')){S().v='ai';render()}return}
 const b=document.getElementById('df_body'),btnTxt='جارٍ الصياغة...';
 const old=b?b.value:'';
 if(b)b.placeholder=btnTxt;
 const prompt=[
 'أنت كاتب مراسلات إدارية محترف في شركة مصرية، وتكتب بالعربية الفصحى الرسمية المستخدمة في الخطابات والمستندات الإدارية.',
 'اكتب نص المستند التالي جاهزًا للطباعة على ورق الشركة، بأسلوب رسمي واضح ومباشر، بدون أي شرح أو تعليق أو رموز تنسيق (لا ماركداون ولا نجوم ولا عناوين بين أقواس).',
 'اكتب فقط متن المستند: التحية، والموضوع، والنقاط أو المواد، والخاتمة. لا تكتب التاريخ ولا الرقم المرجعي ولا التوقيع لأنهم مطبوعين بالفعل.',
 '',
 'نوع المستند: '+m.type,
 'الهيكل المطلوب لهذا النوع: '+((HINTS||{})[m.type]||''),
 m.subject?'الموضوع: '+m.subject:'',
 m.emp?'الموظف: '+m.emp:'',
 m.job?'الوظيفة: '+m.job:'',
 m.dept?'الإدارة: '+m.dept:'',
 m.to?'الجهة/المرسل إليه: '+m.to:'',
 m.level?'مستوى الإنذار: '+m.level:'',
 m.date?'التاريخ: '+m.date:'',
 '',
 'المطلوب بالمضمون (بكلام المسؤول):',
 String(m.points||m.body||'').trim()||'(بدون تفاصيل — اكتب صيغة عامة مناسبة)'
 ].filter(x=>x!=='').join('\n');
 try{
  const t=await gemini(key,prompt,(n,tot)=>{if(b)b.placeholder='جارٍ الصياغة... ('+n+'/'+tot+')'});
  m.body=t.replace(/^```[a-z]*\n?|```$/g,'').trim();
  if(b){b.value=m.body;b.placeholder=''}
  toastMsg('تم تحسين الصياغة بالذكاء الاصطناعي');
 }catch(e){if(b){b.placeholder='';if(old)b.value=old}alert('الذكاء الاصطناعي مش شغال دلوقتي: '+(e.message||e)+'\n\nممكن تستخدم «توليد الصياغة من القالب» عادي.')}
};

/* ===== التسجيل في البرنامج ===== */
Object.assign(M,{memo:{t:'القرارات الإدارية والمذكرات'}});
try{const i=NAV.findIndex(x=>x[0]==='leg');NAV.splice(i<0?NAV.length:i,0,['memo'])}catch(e){}
const _rv=render;
render=function(){
 if(cur==='memo'){if(window.guardRender&&guardRender())return;return memoView()}
 return _rv.apply(this,arguments)
};
function memoView(){const s=S();if(s.v==='form')return formV();if(s.v==='lh')return lhV();if(s.v==='ai')return aiV();return listV()}
if(!Array.isArray(D.dec))D.dec=[];
css();
try{nav()}catch(e){}
})();
