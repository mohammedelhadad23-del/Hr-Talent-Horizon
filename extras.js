;(function(){var V='2.34.0';['import.js','hrimport.js'].forEach(function(f){try{if(document.querySelector('script[src^="'+f+'"]'))return;var s=document.createElement('script');s.src=f+'?v='+V;s.async=false;document.body.appendChild(s)}catch(e){}})})();/* HR Talent Horizon v2.0: التقارير، العهد، الإعلانات، البحث السريع، المناسبات */
const APP_VERSION='2.37.0',APP_DATE='2026-12-20';
(function(){
const E=s=>esc(s);
const CHANGES=['القرارات والمذكرات بقت محفوظة في مكانها المستقل بدل ما تكون جوه الإعدادات العامة، فمش أي حساب موظف يقدر يقرا نص القرار — ولما تحذف قرار أو تشيل السكان المرفق بيه صور السكان بتتشال معاه','لما تحذف قرار أو مذكرة، أو تشيل السكان المرفق بيها، صور السكان بتتشال من السحابة معاها بدل ما تفضل متخزنة — وكذلك مرفقات الترويسة لما تتشال','سكان القرار / المذكرة: ترفع صورة أو PDF للمستند الموقّع والمختوم، وتختار يطلع جنب نص القرار في نفس الورقة أو في صفحة لوحدها بعده، ويظهر في المعاينة والطباعة على الترويسة','شجرة الهيكل التنظيمي بقت بتتظبط على عرض الشاشة وتلف المستويات الواسعة تحت بعضها — الشجرة كلها باينة من غير سحب أفقي، والقائمة والتعديل زي ما هي','بناء الهيكل المعتمد: بيوريك قبل التنفيذ عدد العقد اللي هتتضاف واللي هتتحدّث واللي هتتمسح بأسمائها، وبيحفظ نسخة من الهيكل القديم مع زرار «استرجاع الهيكل القديم» — وبيحافظ على العقد الموجودة بنفس معرّفاتها فربط الموظفين مايتأثرش','صلاحية مدير النظام بقت كاملة (تعديل وحذف) — زرار «بناء الهيكل المعتمد» كان بيقول «ليس لديك صلاحية: الحذف من الهيكل التنظيمي» لأنه كان بيتحسب صلاحية تعديل بس، وزرار بناء الهيكل بيعيد استخدام العقد الموجودة بدل ما يمسحها كلها','إضافة موظف بقت تبويب مستقل بره شؤون العاملين، وشؤون العاملين بقت جدول العاملين بس','الاستيراد بقى بيطابق الأعمدة بأسمائها بعد توحيد الإملاء العربي (بصمه/بصمة، اداره/إدارة، مسافات وشرطات زيادة) بدل المطابقة الحرفية، وبيعرض جدول مطابقة الأعمدة قبل الحفظ، ومبيحفظش خالص لو عمود الاسم مش موجود','الاستيراد بيمسك السجلات القديمة اللي اتسجلت غلط (الاسم في خانة رقم البصمة أو الكود) ويصلّحها بدل ما يكررها','شاشة شؤون العاملين: الاسم كان بيتكتب فوق خانة رقم البصمة في الجدول — اتصلّح','قالب المرتبات الفاضي: عمود تاريخ التعيين بعد القسم، والبرنامج بيقراه عند الرفع (تاريخ أو نص)، وملفات القالب القديمة بتفضل شغالة','قالب المرتبات الفاضي بقى بأعمدة صاحب العمل: رقم الوظيفي، رقم البصمة، الاسم، الوظيفة، القسم، الراتب التأميني، البدلات، الحافز، الأجر الشامل، استقطاع تأمين طبي خاص، استقطاع تأمين الأسرة، بدل الانتقال — والأجر الشامل = التأميني + البدلات + الحافز، وبدل الانتقال بيتضاف على الصافي بره الأجر الشامل','القرارات الإدارية والمذكرات: جدول بفلتر السنوات وبحث، وصياغة رسمية جاهزة للطباعة من قالب أو بالذكاء الاصطناعي، وطباعة على ترويسة الشركة (صورة أو PDF) بمقاس A4','لوحة تحليلات البيانات: فلاتر (الفترة، الإدارة، التعاقد، النوع)، مؤشرات مع مقارنة بالفترة السابقة، ورسوم تفاعلية (اتجاه العاملين، تعيينات ومغادرات، حضور يومي، خريطة حرارية، أجور، أداء)، والضغط على أي رسم يصفّي البيانات','حالة الاستخدام في الإعدادات (القراءات والكتابة والتخزين مقابل حدود Firebase المجانية) وخيارات شكل وموضع التابات','الإجازات الرسمية: تُسجل مرة وتسري على كل الموظفين ولا تُحسب غيابًا في الحضور والمرتبات ولا من رصيد الإجازة السنوية','تقارير وتحليلات (تركيبة العاملين، دوران العمل، التكلفة، الإجازات، الحضور، التدريب، القانونية، الأداء) مع تصدير Excel','سجل العهد والأصول (تسليم واستلام العهدة لكل موظف)','لوحة إعلانات داخلية تظهر في لوحة التحكم','بحث سريع عن الموظفين من القائمة الجانبية','مناسبات قادمة: أعياد الميلاد وسنوات الخدمة','تصميم جديد: أيقونات، بطاقات ملونة، رسوم بيانية، وشريط جانبي أوضح'];
Object.assign(M,{
 ast:{t:'العهد والأصول',cols:[['emp','الموظف','sel',EM],['item','الصنف (لابتوب، هاتف، مفاتيح...)'],['serial','الرقم التسلسلي / الكود'],['date','تاريخ التسليم','date'],['st','الحالة','sel',['مع الموظف','تم الاستلام','مفقود','تالف']],['note','ملاحظات']],
  acts:[['استلام',r=>r.st='تم الاستلام']]},
 ann:{t:'الإعلانات الداخلية',cols:[['title','العنوان'],['date','التاريخ','date'],['det','التفاصيل'],['st','الحالة','sel',['نشط','مؤرشف']]],
  acts:[['أرشفة',r=>r.st='مؤرشف']]}
});
const ICON={dash:'📊',emp:'👥',empadd:'➕',rec:'🎯',att:'⏱️',payroll:'💰',lv:'🌴',perf:'⭐',trn:'🎓',dept:'🏢',ben:'🛡️',leg:'⚖️',tpl:'📄',rep:'📈',ast:'💼',ann:'📣',settings:'⚙️',memo:'📜'};
const at=NAV.findIndex(x=>x[0]==='settings');
NAV.splice(at,0,['rep','التقارير والتحليلات'],['ast'],['ann']);

/* ===== v2.2: حالة الاستخدام + شكل التابات ===== */
const LK='hr_look',UK='hr_use';
const LOOK=()=>{try{return Object.assign({shape:'pill',pos:'side'},JSON.parse(localStorage.getItem(LK)||'{}'))}catch(e){return{shape:'pill',pos:'side'}}};
window.applyLook=()=>{const l=LOOK();document.body.dataset.navs=l.shape;document.body.dataset.navp=l.pos};
window.setLook=(k,v)=>{const l=LOOK();l[k]=v;localStorage.setItem(LK,JSON.stringify(l));applyLook();nav();render()};
applyLook();

/* ===== 2.16.0: المظهر (خط + لون الصفحة + لون النص) — إعداد لكل جهاز ===== */
const SKINK='hr_skin_v1';
const SKIN_BGS=[['#ffffff','أبيض'],['#fdf8ee','عاجي'],['#f2f4f8','رمادي فاتح'],['#eaf1fb','أزرق فاتح'],['#eaf6ee','أخضر فاتح'],['#f0eefb','بنفسجي فاتح'],['#fdeff3','وردي فاتح']];
const SKIN_INKS=[['#1b2437','كحلي (الافتراضي)'],['#111827','أسود'],['#374151','رمادي داكن'],['#4a3728','بني داكن'],['#14532d','أخضر داكن'],['#5b1f2b','نبيتي']];
const SKIN_FONTS=[['','النظام الافتراضي (Cairo/Tahoma)'],["'Segoe UI',Tahoma,Arial,sans-serif",'سيجو'],['Tahoma,Arial,sans-serif','تاهوما'],['Arial,Helvetica,sans-serif','أريال'],["'Dubai','Segoe UI',Tahoma,sans-serif",'دبي'],["'Sakkal Majalla','Traditional Arabic',Tahoma,serif",'سكّل مجلة']];
const skinHex=h=>{h=String(h||'').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16)||0;return[(n>>16)&255,(n>>8)&255,n&255]};
const skinLum=c=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])};
window.skinRatio=(a,b)=>{const la=skinLum(skinHex(a)),lb=skinLum(skinHex(b));return (Math.max(la,lb)+0.05)/(Math.min(la,lb)+0.05)};
const skinMix=(a,b,t)=>{const A=skinHex(a),B=skinHex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const skinDerive=(bg,ink)=>{const card=skinMix(bg,'#ffffff',0.6);
 let mut=skinMix(ink,card,0.5),n=0;while(skinRatio(mut,card)<4.5&&n<25){n++;mut=skinMix(ink,card,0.5+n*0.02)}
 return {card,mut:skinRatio(mut,card)>=4.5?mut:ink,line:skinMix(ink,card,0.16),accb:skinMix(ink,card,0.07)}};
window.skinLoad=()=>{try{const t=JSON.parse(localStorage.getItem(SKINK)||'null');if(t&&t.bg&&t.ink)return t}catch(e){}return null};
window.skinApply=t=>{const R=document.documentElement,B=document.body;
 if(!t||!t.bg||!t.ink){R.removeAttribute('data-theme');['--bg','--card','--ink','--mut','--line','--accb'].forEach(k=>R.style.removeProperty(k));B.style.fontFamily='';B.style.backgroundImage='';return}
 const d=skinDerive(t.bg,t.ink);
 R.setAttribute('data-theme','light');
 R.style.setProperty('--bg',t.bg);R.style.setProperty('--card',d.card);R.style.setProperty('--ink',t.ink);
 R.style.setProperty('--mut',d.mut);R.style.setProperty('--line',d.line);R.style.setProperty('--accb',d.accb);
 B.style.backgroundImage='none';B.style.fontFamily=t.font||'';
};
window.skinPick=(k,v)=>{const d=window._sk||skinLoad()||{bg:'#f2f4f8',ink:'#1b2437',font:''};d[k]=v;window._sk=d;skinApply(d);render()};
window.skinSave=()=>{const d=window._sk||skinLoad();if(!d)return;
 const r=skinRatio(d.bg,d.ink);
 if(r<4.5){alert('التباين بين لون النص ولون الصفحة ضعيف ('+r.toFixed(2)+':1). اختار لون نص أغمق أو خلفية أفتح.');return}
 try{localStorage.setItem(SKINK,JSON.stringify(d))}catch(e){alert('مش قادر أحفظ المظهر على الجهاز ده.');return}
 skinApply(d);window._sk=null;render()};
window.skinReset=()=>{if(!confirm('إرجاع المظهر الافتراضي؟'))return;try{localStorage.removeItem(SKINK)}catch(e){}window._sk=null;skinApply(null);render()};
window.themeBox=()=>{const saved=skinLoad(),d=window._sk||saved||{bg:'#f2f4f8',ink:'#1b2437',font:''};
 const r=skinRatio(d.bg,d.ink),ok=r>=4.5,dd=skinDerive(d.bg,d.ink);
 const sw=(k,list)=>list.map(([v,l])=>`<button class="btn ${d[k]===v?'':'g'}" onclick="skinPick('${k}','${v}')" style="margin:0 4px 6px 0">${k==='font'?'':`<i style="display:inline-block;width:13px;height:13px;border-radius:4px;border:1px solid #0003;background:${v};vertical-align:-2px;margin-inline-end:6px"></i>`}${l}</button>`).join('');
 const fst=d.font?'font-family:'+d.font:'';
 return `<div class="box"><h3>المظهر</h3>
 <p class="mut">التحكم ده على الجهاز ده بس. الطباعة دايمًا ورق أبيض ونص أسود مهما اختارت.</p>
 <p><b>الخط</b></p><p>${sw('font',SKIN_FONTS)}</p>
 <p><b>لون الصفحة</b></p><p>${sw('bg',SKIN_BGS)}</p>
 <p><b>لون النص</b></p><p>${sw('ink',SKIN_INKS)}</p>
 <div style="margin:14px 0;padding:16px;border-radius:12px;border:1px solid ${dd.line};background:${d.bg};color:${d.ink};${fst}">
  <div style="font-size:19px;font-weight:800;margin-bottom:6px">معاينة المظهر</div>
  <div style="font-size:13.5px;line-height:1.7">ده شكل النص العادي في البرنامج. جدول العاملين والمذكرات والقرارات هيطلعوا بنفس الشكل.</div>
  <div style="font-size:12.5px;margin-top:6px;color:${dd.mut}">وده النص الرمادي (المسؤول: محمود سمير | العاملون: ٢ / ٤٠).</div>
  <div style="margin-top:10px"><span style="display:inline-block;padding:6px 12px;border-radius:8px;background:#4f46e5;color:#fff;font-size:12.5px">زر تجريبي</span> <span style="display:inline-block;padding:5px 10px;border:1px solid ${dd.line};border-radius:8px;font-size:12px">إدارة</span></div>
 </div>
 <div style="margin-bottom:10px;padding:10px 12px;border-radius:10px;${ok?'background:#16a34a1a;border:1px solid #16a34a55;color:#15803d':'background:#dc26261a;border:1px solid #dc262655;color:#b91c1c'}">
 ${ok?`التباين بين النص والخلفية: <b>${r.toFixed(2)}:1</b> — مقروء (الحد الأدنى 4.5:1).`:`<b>⚠️ التباين ضعيف: ${r.toFixed(2)}:1</b> — النص ممكن يكون مش مقروء. اختار لون نص أغمق أو خلفية أفتح، والحفظ متوقف لحد ما توصل 4.5:1.`}
 </div>
 <p><button class="btn" ${ok?'':'disabled style="opacity:.45;cursor:not-allowed"'} onclick="skinSave()">حفظ</button> <button class="btn g" onclick="skinReset()">إرجاع الافتراضي</button></p>
 ${saved?'<p class="mut">فيه مظهر محفوظ على الجهاز ده.</p>':'<p class="mut">مفيش مظهر محفوظ — البرنامج على الشكل الافتراضي.</p>'}
 </div>`};
skinApply(skinLoad());
const pacDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date());
function useLoad(){let u;try{u=JSON.parse(localStorage.getItem(UK)||'{}')}catch(e){u={}}if(!u.days)u.days={};return u}
function useAdd(f,n){if(!(n>0))return;const u=useLoad(),d=pacDay(),x=u.days[d]||(u.days[d]={r:0,w:0,d:0});x[f]+=n;
 Object.keys(u.days).sort().slice(0,-7).forEach(k=>delete u.days[k]);try{localStorage.setItem(UK,JSON.stringify(u))}catch(e){}}
window.hrUse={r:n=>useAdd('r',n),w:n=>useAdd('w',n),d:n=>useAdd('d',n)};
const LIM={r:50000,w:20000,d:20000,s:1024*1024*1024};
const fmtB=b=>b>=1048576?(b/1048576).toFixed(2)+' MB':(b/1024).toFixed(1)+' KB';
const nf=n=>Number(n).toLocaleString('en-US');
function useBar(label,v,lim,txt,lt){const p=Math.min(100,v/lim*100),c=p>=80?'#dc2626':p>=50?'#d97706':'#10b981';
 return`<div class="ub"><div class="top"><b>${label}</b><span><bdi>${txt||nf(v)}</bdi> من <bdi>${lt||nf(lim)}</bdi> (<bdi>${p<0.1&&v>0?'<0.1':p.toFixed(1)}%</bdi>)</span></div><div class="ubt"><i style="width:${Math.max(p,v>0?1:0)}%;background:${c}"></i></div></div>`}
window.useBox=()=>{const u=useLoad(),d=pacDay(),t=u.days[d]||{r:0,w:0,d:0};
 const sb=window.hrStoreBytes?hrStoreBytes():0,L=LOOK();
 const hist=Object.keys(u.days).sort().reverse().map(k=>`<tr><td>${k}</td><td>${nf(u.days[k].r)}</td><td>${nf(u.days[k].w)}</td><td>${nf(u.days[k].d)}</td></tr>`).join('');
 return`<div class="box"><h3>📊 حالة الاستخدام (الخطة المجانية في Firebase)</h3>
 <p class="mut">اليوم بتوقيت Firebase (يبدأ منتصف الليل بتوقيت المحيط الهادئ، حوالي 10 صباحًا بتوقيت القاهرة): ${d}</p>
 ${useBar('قراءات المستندات اليوم',t.r,LIM.r)}${useBar('كتابات المستندات اليوم',t.w,LIM.w)}${useBar('حذف المستندات اليوم',t.d,LIM.d)}${useBar('التخزين (تقدير)',sb,LIM.s,fmtB(sb),'1 GB')}
 <div class="al" style="margin-top:14px"><b>ما اللي متقاس وما اللي تقديري:</b><br>• القراءات والكتابة والحذف: <b>معدودة من هذا الجهاز ومن هذا المتصفح فقط</b> من وقت تحديث البرنامج. استخدام الأجهزة التانية والمستخدمين التانيين مش داخل في الرقم، فالاستخدام الكلي لكل المشروع ممكن يكون أكبر.<br>• التخزين: <b>تقدير</b> من حجم البيانات والملفات اللي محملة في البرنامج، من غير الفهارس.<br>• البرنامج مقدرش يقرا العدّاد الرسمي من Firebase. للرقم الرسمي افتح Firebase Console، Firestore، تبويب Usage.<br>• حدود الخطة المجانية: 50,000 قراءة، 20,000 كتابة، 20,000 حذف يوميًا، و1 جيجابايت تخزين (<a href="https://firebase.google.com/docs/firestore/quotas" target="_blank" rel="noopener">المصدر</a>).</div>
 <div class="tw"><table><tr><th>اليوم</th><th>قراءات</th><th>كتابات</th><th>حذف</th></tr>${hist||'<tr><td colspan="4" class="mut">لا توجد بيانات بعد.</td></tr>'}</table></div>
 <p class="mut">آخر 7 أيام على هذا الجهاز. <a href="https://console.firebase.google.com/project/hr-talent-horizon/overview" target="_blank" rel="noopener">فتح Firebase Console</a></p></div>`};
window.lookBox=()=>{const l=LOOK(),opt=(k,v,t)=>`<button class="btn ${l[k]===v?'':'g'}" onclick="setLook('${k}','${v}')">${t}</button> `;
 return`<div class="box"><h3>🎨 شكل التابات</h3><p class="mut">الاختيار بيتحفظ على هذا الجهاز فقط.</p>
 <p><b>الشكل</b></p><p>${opt('shape','pill','بيضاوي')}${opt('shape','circle','دائري')}${opt('shape','square','مربعات')}</p>
 <p><b>المكان</b></p><p>${opt('pos','side','جانبي')}${opt('pos','top','فوق')}${opt('pos','bottom','تحت')}</p>
 <p><button class="btn g" onclick="localStorage.removeItem('${LK}');applyLook();nav();render()">رجوع للشكل الأصلي</button></p></div>`};
/* التنقل */
nav=function(){
 const items=NAV.filter(([k])=>window.canView?canView(k):k!=='settings');
 $('#nav').innerHTML=`<div class="brand"><img src="icon-192.png" alt=""><div><b>HR Talent Horizon</b><small>نظام إدارة الموارد البشرية</small></div></div>
 <div class="nsearch"><input id="gs" type="search" placeholder="🔍 بحث عن موظف..." autocomplete="off" oninput="gSearch(this.value)"><div id="gsr"></div></div>`
 +items.map(([k,t])=>`<button class="${k===cur?'on':''}" onclick="go('${k}')" title="${t||M[k].t}"><i aria-hidden="true" style="pointer-events:none">${ICON[k]||'•'}</i><span>${t||M[k].t}</span></button>`).join('')
 +(window.navExtra?navExtra():'')+`<div class="ver">الإصدار ${APP_VERSION}</div>`};
window.gSearch=v=>{const q=String(v||'').trim().toLowerCase(),box=document.getElementById('gsr');if(!box)return;if(!q){box.innerHTML='';return}
 const L=D.emp.filter(e=>[e.name,e.code,e.phone,e.dept,e.title,e.nid].some(x=>String(x||'').toLowerCase().includes(q))).slice(0,8);
 box.innerHTML=L.length?L.map(e=>`<a href="#" onclick="window._from='';_de='${e.id}';cur='docs';render();nav();return false"><b>${E(e.name)}</b><small>${E(e.title||'')} ${e.dept?'، '+E(e.dept):''}</small></a>`).join(''):'<p>لا توجد نتائج</p>'};
/* الرسم */
const PAL=['#4f46e5','#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#64748b'];
function donut(rows){const T=rows.reduce((s,r)=>s+r[1],0);if(!T)return'<p class="mut">لا توجد بيانات</p>';let a=0;const g=rows.map((r,i)=>{const s=a;a+=r[1]/T*100;return`${PAL[i%8]} ${s}% ${a}%`}).join(',');
 return`<div class="dn"><div class="donut" style="background:conic-gradient(${g})"><span>${T}</span></div><ul>${rows.map((r,i)=>`<li><i style="background:${PAL[i%8]}"></i>${E(r[0])}<b>${r[1]}</b></li>`).join('')}</ul></div>`}
function hbars(rows,fmt){const mx=Math.max(1,...rows.map(r=>r[1]));return rows.length?rows.map(r=>`<div class="bar"><em>${E(r[0])}</em><i style="width:${r[1]/mx*58+2}%"></i>${fmt?fmt(r[1]):r[1]}</div>`).join(''):'<p class="mut">لا توجد بيانات</p>'}
const cnt=(L,fn)=>{const m={};L.forEach(x=>{const k=fn(x)||'غير محدد';m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const gender=e=>{const n=String(e.nid||'');if(/^[23][0-9]{13}$/.test(n))return(+n[12])%2?'ذكور':'إناث';return e.gender||'غير محدد'};
const yrs=d=>d?(new Date(today)-new Date(d))/(365.25*864e5):0;
function reportData(){
 const A=D.emp.filter(e=>!e.exit),X=D.emp.filter(e=>e.exit);
 const ex12=X.filter(e=>e.exit>=addDays(today,-365)).length,avgHc=Math.max(1,(A.length+A.length+ex12)/2);
 const ages=A.map(e=>ageOf(e,new Date(today))).filter(a=>a!=null),ten=A.map(e=>yrs(e.start)).filter(t=>t>=0);
 const band=(v,B)=>{for(const[l,m]of B)if(v<m)return l;return B[B.length-1][0]};
 const AB=[['أقل من 25',25],['25-34',35],['35-44',45],['45+',999]],TB=[['أقل من سنة',1],['1-3 سنوات',3],['3-5 سنوات',5],['5+ سنوات',999]];
 const yr=String(new Date().getFullYear());
 const lvT={};D.lv.filter(l=>l.st==='معتمدة'&&String(l.from).startsWith(yr)).forEach(l=>{lvT[l.type]=(lvT[l.type]||0)+lvDays(l)});
 const att=D.att.filter(a=>a.date>=addDays(today,-30));
 const cost=D.dept.map(d=>[d.name,D.emp.filter(e=>!e.exit&&e.dept===d.name).reduce((s,e)=>s+(+e.basic||0)+(+e.allow||0),0)]).filter(r=>r[1]>0);
 const pf=D.perf.map(r=>Math.round((+r.prod+ +r.qual+ +r.disc)/3));
 return{A,X,ex12,turn:Math.round(ex12/avgHc*1000)/10,avgAge:ages.length?Math.round(ages.reduce((a,b)=>a+b,0)/ages.length):0,avgTen:ten.length?Math.round(ten.reduce((a,b)=>a+b,0)/ten.length*10)/10:0,
  gen:cnt(A,gender),typ:cnt(A,e=>e.type),dep:cnt(A,e=>e.dept),age:cnt(ages,a=>band(a,AB)),ten:cnt(ten,t=>band(t,TB)),lvT:Object.entries(lvT),att:cnt(att,a=>(a.st==='غياب'||a.st==='إذن')&&isHol(a.date)?'عطلة رسمية':a.st),cost,
  trn:{n:D.trn.length,done:D.trn.filter(t=>t.st==='مكتمل').length,hrs:D.trn.reduce((s,t)=>s+(+t.hrs||0),0),cost:D.trn.reduce((s,t)=>s+(+t.cost||0),0)},
  leg:cnt(D.leg.filter(l=>l.st==='مفتوح'),l=>l.type),pf:cnt(pf,s=>s>=85?'ممتاز':s>=70?'جيد':s>=50?'مقبول':'ضعيف'),
  ast:D.ast?D.ast.filter(a=>a.st==='مع الموظف').length:0}}
function repV(){const r=reportData(),pay=!window.canView||canView('payroll');
 const K=(i,b,s)=>`<div class="k"><em class="ki">${i}</em><b>${b}</b><span>${s}</span></div>`;
 $('#main').innerHTML=`<div class="top"><h2>التقارير والتحليلات</h2><span class="noprint"><button class="btn g" onclick="window.print()">🖨️ طباعة</button> <button class="btn" onclick="repXls()">⬇ تصدير Excel</button></span></div>
 <div class="grid">${K('👥',r.A.length,'عدد العاملين الحاليين')}${K('🔄',r.turn+'%','دوران العمل خلال 12 شهر ('+r.ex12+' ترك العمل)')}${K('🕒',r.avgTen,'متوسط سنوات الخدمة')}${K('🎂',r.avgAge||'-','متوسط العمر')}${K('💼',r.ast,'عهد مع الموظفين')}</div>
 <div class="two"><div class="box"><h3>النوع</h3>${donut(r.gen)}</div><div class="box"><h3>نوع التعاقد</h3>${donut(r.typ)}</div>
 <div class="box"><h3>الفئات العمرية</h3>${hbars(r.age)}</div><div class="box"><h3>مدة الخدمة</h3>${hbars(r.ten)}</div>
 <div class="box"><h3>العاملون حسب الإدارة</h3>${hbars(r.dep)}</div>
 ${pay?`<div class="box"><h3>تكلفة الأجور الشهرية (أساسي + بدلات) حسب الإدارة</h3>${hbars(r.cost,f)}</div>`:''}
 <div class="box"><h3>الإجازات المعتمدة هذا العام (أيام)</h3>${hbars(r.lvT)}</div><div class="box"><h3>الحضور آخر 30 يوم</h3>${hbars(r.att)}</div>
 <div class="box"><h3>توزيع تقييمات الأداء</h3>${donut(r.pf)}</div><div class="box"><h3>القضايا المفتوحة</h3>${hbars(r.leg)}</div>
 <div class="box"><h3>التدريب</h3><div class="bar"><em>البرامج</em>${r.trn.n} (مكتمل ${r.trn.done})</div><div class="bar"><em>الساعات</em>${r.trn.hrs}</div>${pay?`<div class="bar"><em>التكلفة</em>${f(r.trn.cost)} ج.م</div>`:''}</div></div>
 <p class="mut">الحسابات مبنية على بيانات البرنامج الحالية. النوع يُستخرج من الرقم القومي عند توفره. دوران العمل = من تركوا العمل خلال 12 شهرًا ÷ متوسط العدد.</p>`}
window.repXls=()=>{if(typeof XLSX==='undefined'){alert('مكتبة Excel غير محمّلة، تأكد من الإنترنت');return}const r=reportData(),wb=XLSX.utils.book_new(),add=(n,h,rows)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([h,...rows]),n);
 add('ملخص',['المؤشر','القيمة'],[['العاملون',r.A.length],['دوران العمل %',r.turn],['متوسط الخدمة (سنة)',r.avgTen],['متوسط العمر',r.avgAge]]);
 add('النوع',['النوع','العدد'],r.gen);add('التعاقد',['النوع','العدد'],r.typ);add('الإدارات',['الإدارة','العدد'],r.dep);add('الإجازات',['النوع','أيام'],r.lvT);add('الحضور',['الحالة','عدد'],r.att);
 if(!window.canView||canView('payroll'))add('التكلفة',['الإدارة','أساسي + بدلات'],r.cost);XLSX.writeFile(wb,'hr-reports-'+today+'.xlsx')};
/* مناسبات */
function birthOf(e){const n=String(e.nid||'');if(/^[23][0-9]{13}$/.test(n))return[+n.slice(3,5),+n.slice(5,7)];if(e.birth){const d=new Date(e.birth);if(!isNaN(d))return[d.getMonth()+1,d.getDate()]}return null}
function nextOcc(m,d){const t=new Date(today);let x=new Date(t.getFullYear(),m-1,d);if(x<new Date(t.getFullYear(),t.getMonth(),t.getDate()))x=new Date(t.getFullYear()+1,m-1,d);return Math.round((x-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5)}
function events(){const L=[];D.emp.filter(e=>!e.exit).forEach(e=>{const b=birthOf(e);if(b){const n=nextOcc(b[0],b[1]);if(n<=30)L.push([n,`🎂 عيد ميلاد ${E(e.name)}`])}
 if(e.start){const s=new Date(e.start);if(!isNaN(s)){const n=nextOcc(s.getMonth()+1,s.getDate()),y=new Date(today).getFullYear()-s.getFullYear()+(n>300?1:0);if(n<=30&&y>=1)L.push([n,`🏅 ${E(e.name)} يكمل ${y} سنة خدمة`])}}});
 (D.hol||[]).forEach(h=>{const n=Math.round((new Date(h.from)-new Date(today))/864e5);if(n>=0&&n<=30)L.push([n,`🎌 إجازة رسمية: ${E(h.name)}`])});
 return L.sort((a,b)=>a[0]-b[0]).map(([n,t])=>`<div class="al ev">${t} <small>${n===0?'اليوم':n===1?'غدًا':'بعد '+n+' يوم'}</small></div>`).join('')}
/* لوحة التحكم */
const od=dash;
dash=function(){od();const m=$('#main'),ICN={'عدد العاملين':'👥','وظائف شاغرة':'🪑','مرشحون':'🎯','تم تعيينهم':'✅','إجازات':'🌴','صافي مرتبات':'💰','متوسط تقييم':'⭐'};
 m.querySelectorAll('.k').forEach(k=>{const t=k.querySelector('span').textContent,key=Object.keys(ICN).find(x=>t.includes(x));k.insertAdjacentHTML('afterbegin',`<em class="ki">${ICN[key]||'📌'}</em>`)});
 const h=m.querySelector('h2');if(h)h.insertAdjacentHTML('afterend',`<p class="mut hello">${new Date().toLocaleDateString('ar-EG',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>`);
 const an=(D.ann||[]).filter(a=>a.st!=='مؤرشف').sort((a,b)=>a.date<b.date?1:-1).slice(0,5),ev=events();
 m.insertAdjacentHTML('beforeend',`<div class="two"><div class="box"><h3>📣 الإعلانات</h3>${an.length?an.map(a=>`<div class="ann"><b>${E(a.title)}</b> <small>${E(a.date)}</small><p>${E(a.det)}</p></div>`).join(''):'<p class="mut">لا توجد إعلانات. أضفها من قسم الإعلانات الداخلية.</p>'}</div><div class="box"><h3>🎉 مناسبات خلال 30 يوم</h3>${ev||'<p class="mut">لا توجد مناسبات قريبة.</p>'}</div></div>`)};

/* الإجازات الرسمية (تسري على كل الموظفين، لا تُحسب غيابًا ولا من رصيد الإجازة) */
const FIXH=[['01-07','عيد الميلاد المجيد'],['01-25','عيد الشرطة وثورة 25 يناير'],['04-25','عيد تحرير سيناء'],['05-01','عيد العمال'],['06-30','ذكرى ثورة 30 يونيو'],['07-23','ذكرى ثورة 23 يوليو'],['10-06','عيد القوات المسلحة']];
const EST27=[['2027-03-09','2027-03-10','عيد الفطر (تقديري)'],['2027-05-03','','شم النسيم'],['2027-05-15','2027-05-17','وقفة عرفات وعيد الأضحى (تقديري)'],['2027-06-06','','رأس السنة الهجرية (تقديري)'],['2027-08-14','','المولد النبوي (تقديري)']];
const HF=[['name','اسم المناسبة'],['from','من تاريخ','date'],['to','إلى تاريخ (اتركه فاضي لو يوم واحد)','date'],['note','ملاحظات']];
const hcan=()=>window.canEditCur?canEditCur():true;
const hlist=()=>(D.hol||[]).slice().sort((a,b)=>a.from<b.from?-1:1);
const hdays=h=>Math.round((new Date(h.to||h.from)-new Date(h.from))/864e5)+1;
const hadd=(name,from,to)=>{if(!D.hol)D.hol=[];if(D.hol.some(x=>x.from===from&&x.name===name))return 0;D.hol.push({id:uid(),name,from,to:to||'',note:''});return 1};
window.holFix=()=>{const y=prompt('أضف الإجازات الرسمية ثابتة التاريخ لأي سنة؟',String(new Date().getFullYear()+(new Date().getMonth()>8?1:0)));if(!y||!/^20[0-9]{2}$/.test(y))return;let n=0;FIXH.forEach(([d,t])=>n+=hadd(t,y+'-'+d));save();alert('تمت إضافة '+n+' إجازة. راجع التواريخ لأن الوزارة قد تنقل بعضها ليوم الخميس.');render()};
window.holEst=()=>{if(!confirm('هتضاف مناسبات 2027 المتغيرة (الأعياد وشم النسيم) بتواريخ تقديرية. لازم تراجعها وتعدلها بعد إعلان وزارة العمل. متابعة؟'))return;let n=0;EST27.forEach(([a,b,t])=>n+=hadd(t,a,b));save();alert('تمت إضافة '+n+' مناسبة، راجعها وعدّل التواريخ عند الإعلان الرسمي.');render()};
window.holAdd=()=>editForm('إجازة رسمية جديدة',HF,{name:'',from:today,to:'',note:''},v=>{if(!v.name.trim()||!v.from){alert('الاسم والتاريخ مطلوبان');return}if(v.to&&v.to<v.from){alert('تاريخ النهاية قبل البداية');return}if(!D.hol)D.hol=[];D.hol.push({id:uid(),name:v.name.trim(),from:v.from,to:v.to||'',note:v.note||''});save();render()},()=>render());
window.holEdit=id=>{const h=D.hol.find(x=>x.id===id);if(!h)return;editForm('تعديل إجازة رسمية',HF,h,v=>{if(!v.name.trim()||!v.from){alert('الاسم والتاريخ مطلوبان');return}if(v.to&&v.to<v.from){alert('تاريخ النهاية قبل البداية');return}Object.assign(h,{name:v.name.trim(),from:v.from,to:v.to||'',note:v.note||''});save();render()},()=>render())};
window.holDel=id=>{if(!confirm('حذف هذه الإجازة الرسمية؟ الأيام دي هترجع تتحسب غياب لو مفيش حضور.'))return;D.hol=D.hol.filter(x=>x.id!==id);save();render()};
function holBox(){const L=hlist(),ed=hcan(),y=new Date().getFullYear();
 return`<div class="box"><div class="top"><h3>الإجازات الرسمية</h3>${ed?`<span class="noprint"><button class="btn s" onclick="holAdd()">+ إضافة</button> <button class="btn s g" onclick="holFix()">إضافة الثابتة لسنة</button> <button class="btn s g" onclick="holEst()">مقترح 2027 المتغير</button></span>`:''}</div>
 <p class="mut">الإجازة الرسمية بتسري على كل الموظفين تلقائيًا: لا تُحسب غيابًا في تقرير الحضور ولا خصم غياب في المرتبات، ولا تُخصم من رصيد الإجازة السنوية أو العارضة لو وقعت داخلها. لو موظف اشتغل في اليوم ده وسُجل حضوره يفضل حضور كما هو (أجر الإضافي بيتراجع يدويًا).</p>
 <div class="tw"><table><tr><th>المناسبة</th><th>من</th><th>إلى</th><th>الأيام</th><th>اليوم</th><th>ملاحظات</th><th class="noprint"></th></tr>${L.map(h=>`<tr><td><b>${E(h.name)}</b></td><td>${E(h.from)}</td><td>${E(h.to||h.from)}</td><td>${hdays(h)}</td><td>${WD[new Date(h.from).getDay()]}</td><td>${E(h.note||'')}</td><td class="noprint">${ed?`<button class="btn s" onclick="holEdit('${h.id}')">تعديل</button><button class="btn s r" onclick="holDel('${h.id}')">حذف</button>`:''}</td></tr>`).join('')||`<tr><td colspan="7" class="mut">لا توجد إجازات رسمية مسجلة. اضغط «إضافة الثابتة لسنة» لإضافة ${y} ثم أضف الأعياد المتغيرة (الفطر، الأضحى، شم النسيم، المولد) بعد إعلان التواريخ.</td></tr>`}</table></div></div>`}
const olv=lvV;
lvV=function(){
 if(window._ls!=='hol'){olv();const bar=$('#main').querySelector('h2')?.nextElementSibling;if(bar)bar.insertAdjacentHTML('beforeend',`<button class="btn g" onclick="_ls='hol';render()">الإجازات الرسمية</button>`);return}
 const tabs=[['pending','المنتظرة'],['approved','المعتمدة'],['rejected','المرفوضة'],['all','الكل'],['bal','الأرصدة المتبقية'],['pol','سياسات الإجازات'],['hol','الإجازات الرسمية']];
 $('#main').innerHTML=`<h2>${M.lv.t}</h2><div class="noprint" style="margin-bottom:12px;display:flex;gap:6px;flex-wrap:wrap">${tabs.map(([k,l])=>`<button class="btn ${k==='hol'?'':'g'}" onclick="_ls='${k}';render()">${l}</button>`).join('')}</div>`+holBox()};
const olD=lvDays;
lvDays=function(r){let d=olD(r);if(r&&['سنوية','عارضة'].includes(r.type)&&r.from&&r.to&&D.hol&&D.hol.length){const a=new Date(r.from),b=new Date(r.to);let k=0;for(let t=new Date(a),i=0;t<=b&&i<400;t.setDate(t.getDate()+1),i++){const ds=t.getFullYear()+'-'+p2(t.getMonth()+1)+'-'+p2(t.getDate());if(isHol(ds))k++}return Math.max(0,d-k)}return d};
/* التوجيه */
const orr=render;
render=function(){if(cur==='rep'){if(window.guardRender&&guardRender())return;return repV()}
 if(cur==='ast'||cur==='ann'){if(!D[cur])D[cur]=[]}return orr()};
})();

/* v2.2.2: عند الضغط على تاب تظهر الصفحة نفسها قدامك (تمرير لأول الصفحة) */
(function(){const g=window.go;if(g&&!g._sc){window.go=function(k){const nv=document.querySelector('nav'),sl=nv?nv.scrollLeft:0,st=nv?nv.scrollTop:0;const r=g.apply(this,arguments);if(nv){nv.scrollLeft=sl;nv.scrollTop=st}const m=document.querySelector('#main')||document.querySelector('main');if(m){m.scrollTop=0;const go=()=>{const t=m.getBoundingClientRect().top+window.pageYOffset;window.scrollTo(0,Math.max(0,t-8))};go();setTimeout(go,60)}return r};window.go._sc=1}})();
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
