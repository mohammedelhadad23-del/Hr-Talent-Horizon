/* HR Talent Horizon v2.3: لوحة تحليلات البيانات (Data Analytics) تفاعلية */
(function(){
const fm=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:0}),E=s=>esc(s),nf=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:1});
const PAL=['#4f46e5','#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#64748b'];
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const PER=[['30','آخر 30 يوم'],['90','آخر 90 يوم'],['365','آخر 12 شهر'],['ytd','هذا العام'],['all','الكل']];
const FK=['dept','type','gen'];
const FL={dept:'الإدارة',type:'التعاقد',gen:'النوع'};
const AF=()=>(window._af=window._af||{per:'90',dept:'',type:'',gen:''});
const gender=e=>{const n=String(e.nid||'');if(/^[23][0-9]{13}$/.test(n))return(+n[12])%2?'ذكور':'إناث';return e.gender||'غير محدد'};
const pay=()=>!window.canView||canView('payroll');
const d2=n=>String(n).padStart(2,'0');
const ym=d=>d.slice(0,7);
const yrsF=d=>d?(new Date(today)-new Date(d))/(365.25*864e5):0;
function range(){const a=AF();let from;if(a.per==='all')from='0000-01-01';else if(a.per==='ytd')from=today.slice(0,4)+'-01-01';else from=addDays(today,-(+a.per));
 const days=a.per==='all'?0:Math.max(1,Math.round((new Date(today)-new Date(from))/864e5));return{from,to:today,days,pf:days?addDays(from,-days):null,pt:days?addDays(from,-1):null}}
function pick(){const a=AF(),R=range();
 const EMP=D.emp.filter(e=>(!a.dept||e.dept===a.dept)&&(!a.type||e.type===a.type)&&(!a.gen||gender(e)===a.gen));
 const names=new Set(EMP.map(e=>e.name));
 const inR=(d,f,t)=>d&&d>=f&&d<=t;
 const attAll=(D.att||[]).filter(x=>names.has(x.emp));
 const lvAll=(D.lv||[]).filter(x=>names.has(x.emp));
 return{a,R,EMP,names,inR,
  A:EMP.filter(e=>!e.exit||e.exit>today),
  att:attAll.filter(x=>inR(x.date,R.from,R.to)),attP:R.pf?attAll.filter(x=>inR(x.date,R.pf,R.pt)):[],
  lv:lvAll.filter(x=>x.st==='معتمدة'&&inR(x.from,R.from,R.to)),
  perf:(D.perf||[]).filter(x=>names.has(x.emp)),trn:(D.trn||[]).filter(x=>names.has(x.emp)&&(a.per==='all'||inR(x.date,R.from,'9999'))),
  leg:(D.leg||[]).filter(x=>names.has(x.emp))}}
const cnt=(L,fn)=>{const m={};L.forEach(x=>{const k=fn(x)||'غير محدد';m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const isP=s=>s==='حضور'||s==='مأمورية';
function attStat(L){const x=L.filter(a=>!((a.st==='غياب'||a.st==='إذن')&&isHol(a.date)));const p=x.filter(a=>isP(a.st)).length,ab=x.filter(a=>a.st==='غياب').length;return{n:x.length,p,ab,rate:x.length?p/x.length*100:null,abr:x.length?ab/x.length*100:null}}
function months(n){const o=[],t=new Date(today);for(let i=n-1;i>=0;i--){const d=new Date(t.getFullYear(),t.getMonth()-i,1);const k=d.getFullYear()+'-'+d2(d.getMonth()+1);const last=new Date(d.getFullYear(),d.getMonth()+1,0);const end=i===0?today:last.getFullYear()+'-'+d2(last.getMonth()+1)+'-'+d2(last.getDate());o.push({k,l:MN[d.getMonth()],end})}return o}
function trend(P){const ms=months(12);return ms.map(m=>({...m,hc:P.EMP.filter(e=>e.start&&e.start<=m.end&&(!e.exit||e.exit>m.end)).length,hi:P.EMP.filter(e=>e.start&&ym(e.start)===m.k).length,ex:P.EMP.filter(e=>e.exit&&ym(e.exit)===m.k).length}))}
/* ===== الرسم ===== */
const tip=(t)=>` data-tip="${E(t)}"`;
const dr=(k,v)=>` data-k="${k}" data-v="${E(v)}" style="cursor:pointer"`;
function lineChart(T){const W=620,H=210,pl=34,pr=10,pt=14,pb=26,mx=Math.max(4,...T.map(t=>t.hc)),n=T.length,X=i=>pl+i*(W-pl-pr)/(n-1||1),Y=v=>pt+(H-pt-pb)*(1-v/mx);
 const pts=T.map((t,i)=>[X(i),Y(t.hc)]),path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
 const grid=[0,.5,1].map(g=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(mx*g)}" y2="${Y(mx*g)}" stroke="#e2e8f0"/><text x="${pl-6}" y="${Y(mx*g)+4}" text-anchor="end" font-size="10" fill="#94a3b8">${Math.round(mx*g)}</text>`).join('');
 return`<svg viewBox="0 0 ${W} ${H}" class="an-svg"><defs><linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f46e5" stop-opacity=".35"/><stop offset="1" stop-color="#4f46e5" stop-opacity="0"/></linearGradient></defs>${grid}
 <path d="${path} L${X(n-1)},${H-pb} L${X(0)},${H-pb} Z" fill="url(#lg1)"/><path d="${path}" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round"/>
 ${T.map((t,i)=>`<text x="${X(i)}" y="${H-8}" text-anchor="middle" font-size="9.5" fill="#64748b">${t.l.slice(0,4)}</text><circle cx="${X(i)}" cy="${Y(t.hc)}" r="5" fill="#fff" stroke="#4f46e5" stroke-width="2"${tip(t.l+': '+t.hc+' عامل')}/>`).join('')}</svg>`}
function groupBars(T){const W=620,H=210,pl=30,pr=10,pt=14,pb=26,mx=Math.max(3,...T.flatMap(t=>[t.hi,t.ex])),n=T.length,bw=(W-pl-pr)/n,Y=v=>pt+(H-pt-pb)*(1-v/mx);
 return`<svg viewBox="0 0 ${W} ${H}" class="an-svg">${[0,.5,1].map(g=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(mx*g)}" y2="${Y(mx*g)}" stroke="#e2e8f0"/><text x="${pl-5}" y="${Y(mx*g)+4}" text-anchor="end" font-size="10" fill="#94a3b8">${Math.round(mx*g)}</text>`).join('')}
 ${T.map((t,i)=>{const x=pl+i*bw+bw*.14,w=bw*.34;return`<rect x="${x}" y="${Y(t.hi)}" width="${w}" height="${H-pb-Y(t.hi)}" rx="3" fill="#10b981"${tip(t.l+': تعيين '+t.hi)}/><rect x="${x+w+2}" y="${Y(t.ex)}" width="${w}" height="${H-pb-Y(t.ex)}" rx="3" fill="#ef4444"${tip(t.l+': ترك العمل '+t.ex)}/><text x="${pl+i*bw+bw/2}" y="${H-8}" text-anchor="middle" font-size="9.5" fill="#64748b">${t.l.slice(0,4)}</text>`}).join('')}</svg>`}
function donut(rows,key){const T=rows.reduce((s,r)=>s+r[1],0);if(!T)return'<p class="mut">لا توجد بيانات</p>';const R=52,C=2*Math.PI*R;let off=0;const act=key?AF()[key]:'';
 const segs=rows.map((r,i)=>{const len=r[1]/T*C,s=`<circle r="${R}" cx="70" cy="70" fill="none" stroke="${PAL[i%8]}" stroke-width="${act&&act===r[0]?26:20}" stroke-dasharray="${len.toFixed(2)} ${(C-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"${tip(r[0]+': '+r[1]+' ('+Math.round(r[1]/T*100)+'%)')}${key?dr(key,r[0]):''} opacity="${act&&act!==r[0]?.35:1}"/>`;off+=len;return s}).join('');
 return`<div class="dn"><svg viewBox="0 0 140 140" width="140" height="140" style="flex:none">${segs}<text x="70" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">${T}</text><text x="70" y="86" text-anchor="middle" font-size="10" fill="#94a3b8">الإجمالي</text></svg>
 <ul>${rows.map((r,i)=>`<li${key?dr(key,r[0]):''}><i style="background:${PAL[i%8]}"></i>${E(r[0])}<b>${r[1]}</b></li>`).join('')}</ul></div>`}
function hb(rows,o={}){const mx=Math.max(1,...rows.map(r=>r[1])),act=o.key?AF()[o.key]:'';return rows.length?rows.map((r,i)=>`<div class="bar an-bar"${tip(r[0]+': '+(o.fmt?o.fmt(r[1]):r[1]))}${o.key?dr(o.key,r[0]):''}><em>${E(r[0])}</em><i style="width:${r[1]/mx*58+2}%;${act&&act===r[0]?'outline:2px solid #4f46e5;':''}${o.col?'background:'+o.col(r[0],i):''}"></i>${o.fmt?o.fmt(r[1]):r[1]}</div>`).join(''):'<p class="mut">لا توجد بيانات</p>'}
function stack(L,R){const days=[];let n=Math.min(R.days||30,30);for(let i=n-1;i>=0;i--)days.push(addDays(today,-i));
 const rows=days.map(d=>{const x=L.filter(a=>a.date===d&&!((a.st==='غياب'||a.st==='إذن')&&isHol(a.date)));return{d,p:x.filter(a=>isP(a.st)).length,ab:x.filter(a=>a.st==='غياب').length,pm:x.filter(a=>a.st==='إذن').length}});
 const mx=Math.max(1,...rows.map(r=>r.p+r.ab+r.pm)),W=620,H=190,pl=26,pb=24,pt=10,bw=(W-pl-8)/rows.length,Y=v=>pt+(H-pt-pb)*(1-v/mx);
 if(!rows.some(r=>r.p+r.ab+r.pm))return'<p class="mut">لا توجد سجلات حضور في الفترة</p>';
 return`<svg viewBox="0 0 ${W} ${H}" class="an-svg">${[0,.5,1].map(g=>`<line x1="${pl}" x2="${W-8}" y1="${Y(mx*g)}" y2="${Y(mx*g)}" stroke="#e2e8f0"/><text x="${pl-4}" y="${Y(mx*g)+4}" text-anchor="end" font-size="10" fill="#94a3b8">${Math.round(mx*g)}</text>`).join('')}
 ${rows.map((r,i)=>{const x=pl+i*bw+bw*.12,w=bw*.76;let y=H-pb,o='';[[r.p,'#10b981','حضور'],[r.pm,'#f59e0b','إذن'],[r.ab,'#ef4444','غياب']].forEach(([v,c,l])=>{if(v){const h=(H-pt-pb)*v/mx;y-=h;o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${tip(r.d+' - '+l+': '+v)}/>`}});return o+(i%Math.ceil(rows.length/8)===0?`<text x="${x+w/2}" y="${H-8}" text-anchor="middle" font-size="9" fill="#64748b">${r.d.slice(5)}</text>`:'')}).join('')}</svg>
 <div class="an-lg"><span><i style="background:#10b981"></i>حضور</span><span><i style="background:#f59e0b"></i>إذن</span><span><i style="background:#ef4444"></i>غياب</span></div>`}
function heat(L){const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],S=['حضور','غياب','إذن'];const m={};L.forEach(a=>{const w=new Date(a.date).getDay();const k=w+'|'+(isP(a.st)?'حضور':a.st);m[k]=(m[k]||0)+1});
 const mx=Math.max(1,...Object.values(m));if(!L.length)return'<p class="mut">لا توجد بيانات</p>';
 return`<table class="an-heat"><tr><th></th>${S.map(s=>`<th>${s}</th>`).join('')}</tr>${WD.map((w,i)=>`<tr><th>${w}</th>${S.map(s=>{const v=m[i+'|'+s]||0,c=s==='حضور'?'16,185,129':s==='غياب'?'239,68,68':'245,158,11';return`<td style="background:rgba(${c},${(v/mx*.85+(v?.08:0)).toFixed(2)})"${tip(w+' - '+s+': '+v)}>${v||''}</td>`}).join('')}</tr>`).join('')}</table>`}
function delta(cur,prev,inv,suf){if(prev==null||cur==null||prev===0&&cur===0)return'';const d=cur-prev;if(Math.abs(d)<.05)return'<small class="an-d">= ثابت</small>';const up=d>0,good=inv?!up:up;return`<small class="an-d ${good?'g':'b'}">${up?'▲':'▼'} ${nf(Math.abs(d))}${suf||''} عن الفترة السابقة</small>`}
function K(ic,v,l,dl,col){return`<div class="k an-k" style="border-top-color:${col||'#4f46e5'}"><em class="ki">${ic}</em><b>${v}</b><span>${l}</span>${dl||''}</div>`}
/* ===== الصفحة ===== */
function dashV(){const P=pick(),a=P.a,R=P.R,T=trend(P),pr=pay();
 const hiR=P.EMP.filter(e=>e.start&&P.inR(e.start,R.from,R.to)).length,exR=P.EMP.filter(e=>e.exit&&P.inR(e.exit,R.from,R.to)).length;
 const hiP=R.pf?P.EMP.filter(e=>e.start&&P.inR(e.start,R.pf,R.pt)).length:null,exP=R.pf?P.EMP.filter(e=>e.exit&&P.inR(e.exit,R.pf,R.pt)).length:null;
 const as=attStat(P.att),ap=R.pf?attStat(P.attP):{};
 const hcPrev=R.pf?P.EMP.filter(e=>e.start&&e.start<=R.pt&&(!e.exit||e.exit>R.pt)).length:null;
 const avgHc=Math.max(1,(P.A.length+(P.A.length+exR))/2),turn=exR/avgHc*100*(R.days?365/R.days:1);
 const cost=P.A.reduce((s,e)=>s+(+e.basic||0)+(+e.allow||0),0);
 const pf=P.perf.map(r=>(+r.prod+ +r.qual+ +r.disc)/3),avgPf=pf.length?pf.reduce((x,y)=>x+y,0)/pf.length:null;
 const lvD=P.lv.reduce((s,l)=>s+lvDays(l),0),trH=P.trn.reduce((s,t)=>s+(+t.hrs||0),0),open=P.leg.filter(l=>l.st==='مفتوح').length;
 const deps=cnt(P.A,e=>e.dept),typs=cnt(P.A,e=>e.type),gens=cnt(P.A,gender);
 const ages=P.A.map(e=>ageOf(e,new Date(today))).filter(x=>x!=null),ten=P.A.map(e=>yrsF(e.start)).filter(t=>t>=0);
 const band=(v,B)=>{for(const[l,m]of B)if(v<m)return l;return B[B.length-1][0]};
 const ageB=['أقل من 25','25-34','35-44','45+'].map(l=>[l,cnt(ages,x=>band(x,[['أقل من 25',25],['25-34',35],['35-44',45],['45+',999]])).find(r=>r[0]===l)?.[1]||0]);
 const tenB=['أقل من سنة','1-3 سنوات','3-5 سنوات','5+ سنوات'].map(l=>[l,cnt(ten,x=>band(x,[['أقل من سنة',1],['1-3 سنوات',3],['3-5 سنوات',5],['5+ سنوات',999]])).find(r=>r[0]===l)?.[1]||0]);
 const lvT={};P.lv.forEach(l=>{lvT[l.type]=(lvT[l.type]||0)+lvDays(l)});
 const costD=D.dept.map(d=>[d.name,P.A.filter(e=>e.dept===d.name).reduce((s,e)=>s+(+e.basic||0)+(+e.allow||0),0)]).filter(r=>r[1]>0).sort((x,y)=>y[1]-x[1]);
 const pfB=cnt(pf,s=>s>=85?'ممتاز':s>=70?'جيد':s>=50?'مقبول':'ضعيف');
 const abs={};P.att.filter(x=>x.st==='غياب'&&!isHol(x.date)).forEach(x=>abs[x.emp]=(abs[x.emp]||0)+1);
 const topAbs=Object.entries(abs).sort((x,y)=>y[1]-x[1]).slice(0,5);
 const exp=P.A.filter(e=>e.end&&e.end>=today&&e.end<=addDays(today,90)).sort((x,y)=>x.end>y.end?1:-1).slice(0,5);
 const opt=(k,L)=>`<select onchange="anSet('${k}',this.value)"><option value="">${FL[k]}: الكل</option>${L.map(v=>`<option${a[k]===v?' selected':''}>${E(v)}</option>`).join('')}</select>`;
 const chips=FK.filter(k=>a[k]).map(k=>`<span class="an-chip" onclick="anSet('${k}','')">${FL[k]}: ${E(a[k])} ✕</span>`).join('');
 return`<div class="top"><h2>لوحة تحليلات البيانات</h2><span class="noprint"><button class="btn g" onclick="_rv='old';render()">📋 التقارير التفصيلية</button> <button class="btn g" onclick="window.print()">🖨️ طباعة</button> <button class="btn" onclick="anXls()">⬇ تصدير Excel</button></span></div>
 <div class="box an-filters noprint"><div class="an-seg">${PER.map(([k,l])=>`<button class="${a.per===k?'on':''}" onclick="anSet('per','${k}')">${l}</button>`).join('')}</div>
  <div class="an-sel">${opt('dept',D.dept.map(d=>d.name))}${opt('type',[...new Set(D.emp.map(e=>e.type).filter(Boolean))])}${opt('gen',['ذكور','إناث'])}${chips?'<button class="btn g" onclick="anSet(\'reset\')">مسح الفلاتر</button>':''}</div>
  ${chips?`<div class="an-chips">${chips}</div>`:''}<small class="mut">اضغط على أي شريحة أو شريط في الرسوم لتصفية البيانات بها. الفترة: ${R.days?R.from+' إلى '+R.to:'كل البيانات'}.</small></div>
 <div class="grid an-grid">${K('👥',P.A.length,'العاملون الحاليون',R.pf?delta(P.A.length,hcPrev,false):'')}${K('🟢',hiR,'تعيينات في الفترة',delta(hiR,hiP,false),'#10b981')}${K('🔴',exR,'تركوا العمل في الفترة',delta(exR,exP,true),'#ef4444')}${K('🔄',nf(turn)+'%','دوران العمل (سنوي)','','#f59e0b')}
 ${K('✅',as.rate==null?'-':nf(as.rate)+'%','نسبة الحضور',as.rate!=null&&ap.rate!=null?delta(as.rate,ap.rate,false,'%'):'','#06b6d4')}${K('🚫',as.abr==null?'-':nf(as.abr)+'%','نسبة الغياب',as.abr!=null&&ap.abr!=null?delta(as.abr,ap.abr,true,'%'):'','#ef4444')}
 ${pr?K('💰',fm(cost),'تكلفة الأجور الشهرية (أساسي + بدلات)','','#8b5cf6'):''}${K('⭐',avgPf==null?'-':Math.round(avgPf)+'%','متوسط تقييم الأداء','','#f59e0b')}${K('🌴',lvD,'أيام إجازات معتمدة','','#10b981')}${K('🎓',trH,'ساعات التدريب','','#4f46e5')}${K('⚖️',open,'قضايا مفتوحة','','#64748b')}${K('📄',P.A.filter(e=>e.end&&e.end>=today&&e.end<=addDays(today,60)).length,'عقود تنتهي خلال 60 يوم','','#ef4444')}</div>
 <div class="two an-two"><div class="box"><h3>تطور عدد العاملين (12 شهر)</h3>${lineChart(T)}</div><div class="box"><h3>التعيينات والمغادرات شهريًا</h3>${groupBars(T)}<div class="an-lg"><span><i style="background:#10b981"></i>تعيين</span><span><i style="background:#ef4444"></i>ترك العمل</span></div></div>
 <div class="box"><h3>العاملون حسب الإدارة</h3>${donut(deps,'dept')}</div><div class="box"><h3>نوع التعاقد</h3>${donut(typs,'type')}</div>
 <div class="box"><h3>النوع</h3>${donut(gens,'gen')}</div><div class="box"><h3>الفئات العمرية</h3>${hb(ageB)}<h3 style="margin-top:14px">مدة الخدمة</h3>${hb(tenB)}</div>
 <div class="box" style="grid-column:1/-1"><h3>الحضور اليومي (آخر ${Math.min(R.days||30,30)} يوم)</h3>${stack(P.att,R)}</div>
 <div class="box"><h3>الحضور حسب أيام الأسبوع</h3>${heat(P.att)}</div><div class="box"><h3>الإجازات المعتمدة (أيام)</h3>${hb(Object.entries(lvT).sort((x,y)=>y[1]-x[1]))}</div>
 ${pr?`<div class="box"><h3>الأجور الشهرية حسب الإدارة (ج.م)</h3>${hb(costD,{fmt:fm,key:'dept'})}</div>`:''}<div class="box"><h3>توزيع تقييمات الأداء</h3>${donut(pfB)}</div>
 <div class="box"><h3>الأكثر غيابًا في الفترة</h3>${topAbs.length?`<table class="an-t">${topAbs.map(r=>`<tr><td>${E(r[0])}</td><td><b>${r[1]}</b> يوم</td></tr>`).join('')}</table>`:'<p class="mut">لا توجد حالات غياب</p>'}</div>
 <div class="box"><h3>عقود تنتهي خلال 90 يوم</h3>${exp.length?`<table class="an-t">${exp.map(e=>`<tr><td>${E(e.name)}</td><td>${e.end} <small class="mut">(${Math.round((new Date(e.end)-new Date(today))/864e5)} يوم)</small></td></tr>`).join('')}</table>`:'<p class="mut">لا توجد عقود قريبة الانتهاء</p>'}</div></div>
 <p class="mut">الحسابات من بيانات البرنامج الحالية وتتغير مع الفلاتر. النسب السابقة تقارن بفترة بنفس الطول قبل الفترة المختارة. دوران العمل محسوب على أساس سنوي.</p>`}
window.anSet=(k,v)=>{const a=AF();if(k==='reset'){a.dept=a.type=a.gen=''}else a[k]=a[k]===v&&k!=='per'?'':v;render()};
window.anXls=()=>{if(typeof XLSX==='undefined'){alert('مكتبة Excel غير محمّلة، تأكد من الإنترنت');return}const P=pick(),wb=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['الاسم','الإدارة','التعاقد','النوع','تاريخ التعيين','الحالة'],...P.EMP.map(e=>[e.name,e.dept||'',e.type||'',gender(e),e.start||'',e.exit?'ترك العمل':'على رأس العمل'])]),'العاملون');
 const T=trend(P);XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['الشهر','العدد','تعيينات','مغادرات'],...T.map(t=>[t.k,t.hc,t.hi,t.ex])]),'الاتجاه');XLSX.writeFile(wb,'hr-analytics-'+today+'.xlsx')};
/* تلميحات وضغط للتصفية */
let tp;document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){if(tp)tp.style.display='none';return}
 if(!tp){tp=document.createElement('div');tp.id='an-tip';document.body.appendChild(tp)}tp.textContent=t.getAttribute('data-tip');tp.style.display='block';const w=tp.offsetWidth;tp.style.left=Math.max(4,Math.min(innerWidth-w-4,e.clientX-w/2))+'px';tp.style.top=(e.clientY-38)+'px'});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-k]');if(t&&document.querySelector('.an-filters'))anSet(t.getAttribute('data-k'),t.getAttribute('data-v'))});
const orr=render;
render=function(){if(cur==='rep'&&window._rv!=='old'){if(window.guardRender&&guardRender())return;$('#main').innerHTML=dashV();return}
 const r=orr.apply(this,arguments);if(cur==='rep'){const b=document.querySelector('#main .top .noprint');if(b)b.insertAdjacentHTML('afterbegin','<button class="btn" onclick="_rv=\'\';render()">📊 لوحة التحليلات</button> ')}return r};
const ONAV=NAV.find(x=>x[0]==='rep');if(ONAV)ONAV[1]='لوحة التحليلات والتقارير';
const og=window.go;if(og&&!og._an){window.go=function(k){if(k==='rep')window._rv='';return og.apply(this,arguments)};window.go._an=1;if(og._sc)window.go._sc=1}
})();
