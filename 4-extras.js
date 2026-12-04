/* HR Talent Horizon v2.0: التقارير، العهد، الإعلانات، البحث السريع، المناسبات */
const APP_VERSION='2.0.0',APP_DATE='2026-12-04';
(function(){
const E=s=>esc(s);
const CHANGES=['تقارير وتحليلات (تركيبة العاملين، دوران العمل، التكلفة، الإجازات، الحضور، التدريب، القانونية، الأداء) مع تصدير Excel','سجل العهد والأصول (تسليم واستلام العهدة لكل موظف)','لوحة إعلانات داخلية تظهر في لوحة التحكم','بحث سريع عن الموظفين من القائمة الجانبية','مناسبات قادمة: أعياد الميلاد وسنوات الخدمة','تصميم جديد: أيقونات، بطاقات ملونة، رسوم بيانية، وشريط جانبي أوضح'];
Object.assign(M,{
 ast:{t:'العهد والأصول',cols:[['emp','الموظف','sel',EM],['item','الصنف (لابتوب، هاتف، مفاتيح...)'],['serial','الرقم التسلسلي / الكود'],['date','تاريخ التسليم','date'],['st','الحالة','sel',['مع الموظف','تم الاستلام','مفقود','تالف']],['note','ملاحظات']],
  acts:[['استلام',r=>r.st='تم الاستلام']]},
 ann:{t:'الإعلانات الداخلية',cols:[['title','العنوان'],['date','التاريخ','date'],['det','التفاصيل'],['st','الحالة','sel',['نشط','مؤرشف']]],
  acts:[['أرشفة',r=>r.st='مؤرشف']]}
});
const ICON={dash:'📊',emp:'👥',rec:'🎯',att:'⏱️',payroll:'💰',lv:'🌴',perf:'⭐',trn:'🎓',dept:'🏢',ben:'🛡️',leg:'⚖️',rep:'📈',ast:'💼',ann:'📣',settings:'⚙️'};
const at=NAV.findIndex(x=>x[0]==='settings');
NAV.splice(at,0,['rep','التقارير والتحليلات'],['ast'],['ann']);
/* التنقل */
nav=function(){
 const items=NAV.filter(([k])=>window.canView?canView(k):k!=='settings');
 $('#nav').innerHTML=`<div class="brand"><img src="icon-192.png" alt=""><div><b>الموارد البشرية</b><small>Talent Horizon</small></div></div>
 <div class="nsearch"><input id="gs" type="search" placeholder="🔍 بحث عن موظف..." autocomplete="off" oninput="gSearch(this.value)"><div id="gsr"></div></div>`
 +items.map(([k,t])=>`<button class="${k===cur?'on':''}" onclick="go('${k}')"><i>${ICON[k]||'•'}</i><span>${t||M[k].t}</span></button>`).join('')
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
  gen:cnt(A,gender),typ:cnt(A,e=>e.type),dep:cnt(A,e=>e.dept),age:cnt(ages,a=>band(a,AB)),ten:cnt(ten,t=>band(t,TB)),lvT:Object.entries(lvT),att:cnt(att,a=>a.st),cost,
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
 return L.sort((a,b)=>a[0]-b[0]).map(([n,t])=>`<div class="al ev">${t} <small>${n===0?'اليوم':n===1?'غدًا':'بعد '+n+' يوم'}</small></div>`).join('')}
/* لوحة التحكم */
const od=dash;
dash=function(){od();const m=$('#main'),ICN={'عدد العاملين':'👥','وظائف شاغرة':'🪑','مرشحون':'🎯','تم تعيينهم':'✅','إجازات':'🌴','صافي مرتبات':'💰','متوسط تقييم':'⭐'};
 m.querySelectorAll('.k').forEach(k=>{const t=k.querySelector('span').textContent,key=Object.keys(ICN).find(x=>t.includes(x));k.insertAdjacentHTML('afterbegin',`<em class="ki">${ICN[key]||'📌'}</em>`)});
 const h=m.querySelector('h2');if(h)h.insertAdjacentHTML('afterend',`<p class="mut hello">${new Date().toLocaleDateString('ar-EG',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>`);
 const an=(D.ann||[]).filter(a=>a.st!=='مؤرشف').sort((a,b)=>a.date<b.date?1:-1).slice(0,5),ev=events();
 m.insertAdjacentHTML('beforeend',`<div class="two"><div class="box"><h3>📣 الإعلانات</h3>${an.length?an.map(a=>`<div class="ann"><b>${E(a.title)}</b> <small>${E(a.date)}</small><p>${E(a.det)}</p></div>`).join(''):'<p class="mut">لا توجد إعلانات. أضفها من قسم الإعلانات الداخلية.</p>'}</div><div class="box"><h3>🎉 مناسبات خلال 30 يوم</h3>${ev||'<p class="mut">لا توجد مناسبات قريبة.</p>'}</div></div>`)};
/* التوجيه */
const orr=render;
render=function(){if(cur==='rep'){if(window.guardRender&&guardRender())return;return repV()}
 if(cur==='ast'||cur==='ann'){if(!D[cur])D[cur]=[]}return orr()};
})();
