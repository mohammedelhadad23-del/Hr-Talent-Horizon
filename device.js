/* HR Talent Horizon v2.5: استيراد سجل من جهاز البصمة (ZKTeco / ZKTime) — معاينة قبل الاعتماد */
(function(){
const E=s=>esc(s);
const S=window._dev=window._dev||{name:'',rows:null,err:'',links:{},mode:'skip',from:'',to:'',done:null,save:null,pend:null,saving:false};

/* ===== أدوات ===== */
const pad2=n=>String(n).padStart(2,'0');
const nz=s=>String(s==null?'':s).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();
const npin=v=>String(v==null?'':v).trim().replace(/^0+(?=\d)/,'');
const isTextName=n=>/\.(dat|txt|csv|tsv|log)$/i.test(n||'');
function decode(ab){const b=new Uint8Array(ab);try{
 if(b[0]===0xFF&&b[1]===0xFE)return new TextDecoder('utf-16le').decode(b.subarray(2));
 if(b[0]===0xFE&&b[1]===0xFF)return new TextDecoder('utf-16be').decode(b.subarray(2));
 return new TextDecoder('utf-8').decode(b);}catch(e){return''}}

/* ===== قراءة التاريخ والوقت من أي شكل خلية ===== */
const AMPM=/(\d{1,2}):(\d{2})(?::\d{2})?\s*([صم]|AM|PM|am|pm|صباحا|صباحاً|مساء|مساءً)?/;
function h24(h,ap){h=+h;if(ap){const pm=/^(م|مساء|مساءً|PM|pm)$/.test(ap);if(pm&&h<12)h+=12;else if(!pm&&h===12)h=0}return pad2(h%24)}
function pdt(c){ /* تاريخ ووقت في خلية واحدة */
 if(c instanceof Date){if(isNaN(c))return null;const d=pd(c),t=pt(c);return d&&t?{date:d,time:t}:null}
 const s=String(c==null?'':c);
 let m=s.match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})[ T]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([صم]|AM|PM|am|pm|صباحا|صباحاً|مساء|مساءً)?/);
 if(m)return{date:m[1]+'-'+pad2(m[2])+'-'+pad2(m[3]),time:h24(m[4],m[6])+':'+m[5]};
 m=s.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})[ T]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([صم]|AM|PM|am|pm|صباحا|صباحاً|مساء|مساءً)?/);
 if(m)return{date:m[3]+'-'+pad2(m[2])+'-'+pad2(m[1]),time:h24(m[4],m[6])+':'+m[5]};
 return null}
function pd(c){
 if(c instanceof Date){if(isNaN(c)||c.getFullYear()<1900)return'';return c.getFullYear()+'-'+pad2(c.getMonth()+1)+'-'+pad2(c.getDate())}
 if(typeof c==='number'){if(c>20000&&c<80000){const d=new Date(Date.UTC(1899,11,30)+Math.round(c)*864e5);return d.getUTCFullYear()+'-'+pad2(d.getUTCMonth()+1)+'-'+pad2(d.getUTCDate())}return''}
 const s=String(c==null?'':c).trim();if(!s)return'';
 let m=s.match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
 if(m)return m[1]+'-'+pad2(m[2])+'-'+pad2(m[3]);
 m=s.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/);
 if(m){const a=+m[1],b=+m[2];return m[3]+'-'+pad2(b)+'-'+pad2(a)} /* يوم/شهر/سنة زي ما الجهاز بيصدّر */
 return''}
function pt(c){
 if(c instanceof Date){if(isNaN(c))return'';const h=c.getHours(),mi=c.getMinutes();if(!h&&!mi)return'';return pad2(h)+':'+pad2(mi)}
 if(typeof c==='number'){if(c>=0&&c<1){const t=Math.round(c*1440)%1440;return pad2(Math.floor(t/60))+':'+pad2(t%60)}return''}
 const s=String(c==null?'':c).trim();if(!s)return'';
 let m=s.match(AMPM);if(m)return h24(m[1],m[3])+':'+m[2];
 m=s.match(/^(\d{2})(\d{2})$/);if(m&&+m[1]<24&&+m[2]<60)return m[1]+':'+m[2];
 return''}

/* ===== تحليل السطور ===== */
/* عناوين الملفات بتتكتب بأشكال كتير (بصمه/بصمة، الإسم/الاسم، الميعاد/التاريخ، مسافات ونقط)
   فبنوحّد الشكل قبل المطابقة: أإآ→ا، ى→ي، ة→ه، وشيل المسافات والنقط والشرطات */
const hnH=s=>String(s==null?'':s).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[\s.:_\-\u00a0]+/g,'').toLowerCase();
const HDR={
 pin:/^(pin|enroll(no)?|userid|empid|empno|empcode|emp#|بصمه|رقمالبصمه|كودالبصمه|كودالموظف|رقمالموظف|الرقمالوظيفي|الكود|الرقم)$/,
 name:/^(name|employeename|fullname|الاسم|اسمالموظف|اسمالعامل|الموظف)$/,
 date:/^(date|day|التاريخ|تاريخ|اليوم)$/,
 time:/^(time|clock|الوقت|وقت|الساعه)$/,
 dt:/^(date\/?time|datetime|timestamp|التاريخوالوقت|التاريخ\/الوقت|وقتالتسجيل|الميعاد|ميعاد)$/,
 state:/^(state|status|الحاله|حاله|نوالتسجيل|نوعالتسجيل|نوعالحركه|الحركهمعدله|الحركهالمعدله)$/,
 dept:/^(dept|department|قسم|الاداره|اداره)$/};
function hcol(rows){
 for(let i=0;i<Math.min(rows.length,6);i++){
  const r=rows[i]||[],m={};let hits=0;
  r.forEach((c,j)=>{const v=hnH(c);if(!v)return;for(const k in HDR){if(!(k in m)&&HDR[k].test(v)){m[k]=j;hits++;break}}});
  if(hits>=2&&('date' in m||'dt' in m||'time' in m))return{idx:i,m}}
 return null}
const isState=s=>/^(check.?in|check.?out|in|out|i\/o|دخول|خروج|حضور|انصراف|بداية|نهاية)$/i.test(String(s||'').trim());
const isJunk=s=>/^(total|totals|sum|الإجمالي|الاجمالي|المجموع|صفحة|page)$/i.test(String(s||'').trim());
function byMap(r,m){
 const g=j=>j==null?'':r[j];
 const dt=m.dt!=null?pdt(g(m.dt)):null;
 const date=dt?dt.date:(m.date!=null?pd(g(m.date)):''),time=dt?dt.time:(m.time!=null?pt(g(m.time)):'');
 if(!date||!time)return null;
 return{pin:m.pin!=null?npin(g(m.pin)):'',name:m.name!=null?String(g(m.name)||'').trim():'',date,time}}
function byPos(r){
 let date='',time='',pin='',name='';
 for(let j=0;j<r.length;j++){
  const c=r[j];const dt=pdt(c);
  if(dt){date=dt.date;time=dt.time;break}}
 if(!date){
  for(let j=0;j<r.length;j++){const d=pd(r[j]);if(d){date=d;break}}}
 if(!time){
  for(let j=0;j<r.length;j++){if(pdt(r[j]))continue;const t=pt(r[j]);if(t&&t!=='00:00'){time=t;break}}}
 for(let j=0;j<r.length;j++){const v=String(r[j]==null?'':r[j]).trim();if(/^\d{1,10}$/.test(v)){pin=npin(v);break}}
 for(let j=0;j<r.length;j++){const v=String(r[j]==null?'':r[j]).trim();if(/^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF .'\-]{1,40}$/.test(v)&&!isState(v)&&!isJunk(v)&&!/^\d/.test(v)){name=v;break}}
 if(!date||!time)return null;
 return{pin,name,date,time}}
/* ملف «قالب» أو كشف فيه عمود تاريخ وعمودين دخول وخروج (مش بصمات خام) */
const DAYH={in:/^(in|checkin|دخول|الدخول|الحضور|حضور)$/,out:/^(out|checkout|خروج|الخروج|الانصراف|انصراف)$/};
function dayMap(rows){
 for(let i=0;i<Math.min(rows.length,6);i++){const r=rows[i]||[],m={};
  r.forEach((c,j)=>{const v=hnH(c);if(!v)return;
   if(!('pin' in m)&&HDR.pin.test(v)){m.pin=j;return}
   if(!('name' in m)&&HDR.name.test(v)){m.name=j;return}
   if(!('date' in m)&&HDR.date.test(v)){m.date=j;return}
   if(!('in' in m)&&DAYH.in.test(v)){m.in=j;return}
   if(!('out' in m)&&DAYH.out.test(v)){m.out=j;return}});
  if(('date' in m)&&('in' in m||'out' in m))return{idx:i,m}}
 return null}
function dayPunches(rows){
 const d=dayMap(rows);if(!d)return[];const out=[],m=d.m;
 for(let i=d.idx+1;i<rows.length;i++){const r=rows[i]||[];if(!r.length)continue;
  if(r.every(c=>String(c==null?'':c).trim()===''))continue;
  const date=pd(r[m.date]);if(!date)continue;
  const pin=m.pin!=null?npin(r[m.pin]):'',name=m.name!=null?String(r[m.name]||'').trim():'';
  const ti=m.in!=null?pt(r[m.in]):'',to=m.out!=null?pt(r[m.out]):'';
  if(ti&&ti!=='00:00')out.push({pin,name,date,time:ti});
  if(to&&to!=='00:00')out.push({pin,name,date,time:to});
  /* اليوم اللي وقته 00:00 بنسجّل له صف واحد بالوقت ده عشان يظهر كوقت غير صالح ويتستبعد من الاعتماد */
  if((ti==='00:00'||to==='00:00')&&!(ti&&ti!=='00:00')&&!(to&&to!=='00:00'))out.push({pin,name,date,time:'00:00'})}
 return out}
function parseRows(rows){
 const out=[],seen=new Set();const h=hcol(rows),start=h?h.idx+1:0;
 for(let i=start;i<rows.length;i++){
  const r=rows[i]||[];if(!r.length)continue;
  if(r.every(c=>String(c==null?'':c).trim()===''))continue;
  if(r.some(c=>isJunk(c))&&!pdt(r.find(c=>pdt(c))))continue;
  const o=h?byMap(r,h.m):byPos(r);
  if(!o||!o.date||!o.time)continue;
  const k=o.pin+'|'+nz(o.name)+'|'+o.date+'|'+o.time;
  if(seen.has(k))continue;seen.add(k);out.push(o)}
 return out}
function parseText(txt){
 const rows=String(txt).replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()).map(l=>{
  let cells;
  if(l.indexOf('\t')>-1)cells=l.split('\t');
  else if(l.indexOf(';')>-1)cells=l.split(';');
  else if(l.indexOf(',')>-1)cells=l.split(',');
  else cells=l.trim().split(/\s+/);
  return cells.map(c=>String(c).trim().replace(/^"(.*)"$/,'$1'))});
 const p=parseRows(rows);return p.length?p:dayPunches(rows)}
function parseBook(wb){
 let out=[];
 (wb.SheetNames||[]).forEach(n=>{
  const ws=wb.Sheets[n];if(!ws)return;
  const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true,blankrows:false});
  const p=parseRows(rows);out=out.concat(p.length?p:dayPunches(rows))});
 const seen=new Set();
 return out.filter(o=>{const k=o.pin+'|'+nz(o.name)+'|'+o.date+'|'+o.time;if(seen.has(k))return false;seen.add(k);return true})}

/* ===== المطابقة مع الموظفين ===== */
function empByPin(pin){const p=npin(pin);if(!p)return null;return (D.emp||[]).find(e=>String(e.fp||'').trim()!==''&&npin(e.fp)===p)||null}
function empByName(nm){
 const q=nz(nm);if(q.length<3)return null;
 const ex=(D.emp||[]).filter(e=>nz(e.name)===q);if(ex.length===1)return ex[0];
 const part=(D.emp||[]).filter(e=>{const a=nz(e.name);return a.length>=6&&q.length>=6&&(a.indexOf(q)>-1||q.indexOf(a)>-1)});
 return part.length===1?part[0]:null}
const badT=g=>{const i=String((g&&g.in)||'').trim(),o=String((g&&g.out)||'').trim();return i==='00:00'&&(o===''||o==='00:00')};
function build(){
 const P=S.rows||[],g={};
 /* اسم واحد مع أرقام بصمة مختلفة = عمود اسم مش موثوق، فمنطابقش بالاسم عشان كل الصفوف ما تتحولش لموظف واحد */
 const nmPin={};P.forEach(p=>{const q=nz(p.name);if(!q)return;(nmPin[q]=nmPin[q]||new Set()).add(String(p.pin||''))});
 P.forEach(p=>{
  if(S.from&&p.date<S.from)return;if(S.to&&p.date>S.to)return;
  const q0=nz(p.name),amb=!!(q0&&nmPin[q0]&&nmPin[q0].size>1);
  let e=empByPin(p.pin)||(amb?null:empByName(p.name))||null;
  if(!e&&S.links[p.pin])e=(D.emp||[]).find(x=>x.id===S.links[p.pin])||null;
  const key=e?'e:'+e.id+'|'+p.date:'x:'+(p.pin||nz(p.name))+'|'+p.date;
  const G=g[key]||(g[key]={emp:e,pin:p.pin,name:p.name,date:p.date,times:[]});
  G.times.push(p.time);
  if(!G.emp&&p.name&&!G.name)G.name=p.name});
 const L=Object.keys(g).map(k=>{
  const G=g[k];G.times=[...new Set(G.times)].sort();
  G.in=G.times[0]||'';G.out=G.times.length>1?G.times[G.times.length-1]:'';
  G.ex=G.emp?D.att.find(a=>a.emp===G.emp.name&&a.date===G.date)||null:null;
  G.st=!G.emp?'unlinked':!G.ex?'new':(S.mode==='update'?'upd':'skip');
  G.hol=typeof isHol==='function'?!!isHol(G.date):false;
  return G});
 L.sort((a,b)=>{const x=a.emp?a.emp.name:(a.name||a.pin||''),y=b.emp?b.emp.name:(b.name||b.pin||'');
  return String(x).localeCompare(String(y),'ar')||(a.date<b.date?-1:a.date>b.date?1:0)});
 return L}

/* ===== الواجهة ===== */
const STAG={new:['جديد',''],skip:['هيتخطى','w'],upd:['هيتحدّث','w'],unlinked:['غير مرتبط','b']};
function empOpts(sel){return '<option value="">— اختار الموظف —</option>'+(D.emp||[]).map(e=>`<option value="${e.id}" ${sel===e.id?'selected':''}>${E(e.name)}${e.fp?' ('+E(e.fp)+')':''}</option>`).join('')}
function ui(){
 const nofp=(D.emp||[]).filter(e=>!String(e.fp||'').trim()).length;
 let h=`<h3>📥 معاينة الملف قبل الاعتماد</h3>
 <details class="mut" style="margin:6px 0"><summary style="cursor:pointer">إزاي أطلّع الملف من جهاز البصمة؟</summary>
 <p class="mut">الصفحة دي بتقرا الملف اللي بيتطلّع من جهاز البصمة نفسه أو من برنامج ZKTime على الكمبيوتر. مفيش ربط مباشر بالجهاز، يعني إنت بتطلّع الملف الأول وترفعه هنا.</p>
 <ol class="mut" style="padding-inline-start:22px;line-height:2;margin:10px 0">
  <li><b>من الجهاز:</b> وصّل فلاشة USB بالجهاز ← قائمة <b>USB</b> (أو Pen Drive) ← <b>تنزيل سجلات الحضور</b> ← بيتحفظ ملف <b>attlog.dat</b> في فولدر <b>ATT_LOG</b> على الفلاشة.</li>
  <li><b>أو من ZKTime على الكمبيوتر:</b> «Get Data» لسحب السجلات من الجهاز ← تقرير <b>Attendance Records</b> ← تصدير <b>Excel</b> أو <b>CSV</b> أو <b>Text</b>.</li>
  <li>انقل الملف على الموبايل أو الكمبيوتر، وارفعه من الزرار اللي تحت.</li>
  <li>راجع المعاينة: أول بصمة في اليوم = حضور، وآخر بصمة = انصراف. وبعدين اضغط <b>اعتماد في سجل الحضور</b>.</li>
 </ol></details>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:14px 0">
  <label class="btn" style="flex-direction:row;font-size:15px;color:#fff;cursor:pointer">⬆ اختار ملف السجلات<input type="file" hidden accept=".dat,.txt,.csv,.tsv,.log,.xls,.xlsx" onchange="devFile(this)"></label>
  <span class="mut">المقبول: attlog.dat، txt، csv، xls، xlsx</span>
  ${S.rows?`<button class="btn s g" onclick="devReset()">مسح الملف</button>`:''}
 </div>`;
 if(S.err)h+=`<div class="al" style="color:var(--bad);border-inline-start-color:var(--bad)">${E(S.err)}</div>`;
 if(S.save&&S.save.st==='saving')h+=`<div class="al" style="background:#d9770618;color:#b45309;border-inline-start-color:#d97709"><b>⏳ جارٍ الحفظ في سجل الحضور…</b> بنستنى تأكيد الحفظ. متقفلش الصفحة قبل ما تظهر رسالة إن الحفظ خلص.</div>`;
 if(S.done&&(!S.save||S.save.st==='ok')){const d=S.done;h+=`<div class="al" style="background:#16a34a18;color:var(--ok);border-inline-start-color:var(--ok)"><b>✅ تم الاعتماد والحفظ:</b> ${d.add} يوم جديد، ${d.upd} يوم اتحدّث، ${d.skip} يوم مسجل قبل كده اتخطى${d.pinSet?`، و${d.pinSet} رقم بصمة اتسجل في ملف الموظف`:''}${d.noemp?`، و${d.noemp} يوم لسه من غير موظف`:''}${d.bad?`، و${d.bad} يوم وقتهم غير صالح اتخطى`:''}. <button class="btn s g noprint" style="margin-inline-start:8px" onclick="_at='log';render()">افتح سجل الحضور</button></div>`}
 if(S.save&&S.save.st==='unconfirmed'){
  const sv=S.save,miss=(sv.missing||[]).length,df=(sv.diff||[]).length,tot=sv.checked||(S.pend?S.pend.add+S.pend.upd:0);
  const part=(sv.okCount&&tot)?` اتأكدنا من ${sv.okCount} من ${tot} يوم.`:'';
  const det=miss||df?` (${miss?miss+' يوم لسه مش على السحابة':''}${miss&&df?' و':''}${df?df+' يوم على السحابة بقيمة مختلفة':''})`:'';
  h+=`<div class="al" style="background:#d9770618;color:#b45309;border-inline-start-color:#d97709"><b>⚠️ الحفظ لسه مش مؤكد بالكامل.</b>${E(part)}${E(det)} ${E(devWhy(sv.reason))} ${S.pend&&S.pend.skipped?`<b>${S.pend.skipped} يوم اتخطى لأن فيه تعديل أحدث على السحابة.</b> `:''}<button class="btn s noprint" style="margin-inline-start:8px" onclick="devRetry()">حاول الحفظ تاني</button></div>`;}
 if(S.save&&S.save.st==='fail')h+=`<div class="al" style="background:#dc262618;color:var(--bad);border-inline-start-color:var(--bad)"><b>⚠️ الأيام دي مش متحفظة.</b> ${E(devWhy(S.save.reason))} ${S.pend?`(${S.pend.add+S.pend.upd} يوم لسه في الشاشة)`:''} لو قفلت الصفحة من غير حفظ هتضيع. <button class="btn s noprint" style="margin-inline-start:8px" onclick="devRetry()">حاول الحفظ تاني</button></div>`;
 if(S.note)h+=`<div class="al" style="background:#d9770618;color:var(--warn);border-inline-start-color:var(--warn)">${E(S.note)}</div>`;
 if(!S.rows)return h;
 const L=build(),dates=[...new Set(L.map(g=>g.date))].sort(),punches=L.reduce((s,g)=>s+g.times.length,0);
 const nw=L.filter(g=>g.st==='new').length,nup=L.filter(g=>g.st==='upd').length,nsk=L.filter(g=>g.st==='skip').length,nul=L.filter(g=>g.st==='unlinked').length,nbad=L.filter(badT).length;
 /* عدد الأيام اللي هتتعمد فعلاً: من غير الأيام اللي وقتها 00:00 */
 const nok=L.filter(g=>(g.st==='new'||g.st==='upd')&&!badT(g)).length;
 h+=`<div class="al" style="background:var(--accb);color:var(--acc);border-inline-start-color:var(--acc)">الملف: <b>${E(S.name)}</b> · ${punches} بصمة · ${dates.length} يوم من ${E(dates[0]||'-')} إلى ${E(dates[dates.length-1]||'-')} · ${L.filter(g=>g.emp).length} سجل لموظفين${nul?` · <b>${nul} سجل برقم بصمة غير مرتبط</b>`:''}</div>`;
 if(nbad)h+=`<div class="al" style="background:#dc262614;color:var(--bad);border-inline-start-color:var(--bad)"><b>⚠️ ${nbad} يوم في الملف وقته 00:00 (وقت مش حقيقي).</b> الأيام دي مش هتتعتمد، عشان ما نسجلش حضور بأوقات غلط. راجع عمود الوقت في الملف اللي طلعته من الجهاز، أو اطلع التقرير من ZKTime ← Attendance Records.</div>`;
 if(!L.length)return h+`<p class="mut">مفيش سجلات في الفترة المختارة.</p>`;
 h+=`<div class="noprint" style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin:12px 0">
  <label>من تاريخ<input type="date" id="dvf" value="${E(S.from||dates[0]||'')}" onchange="devRange()"></label>
  <label>إلى تاريخ<input type="date" id="dvt" value="${E(S.to||dates[dates.length-1]||'')}" onchange="devRange()"></label>
  <label style="flex-direction:row;align-items:center;gap:6px;font-size:13px;color:inherit;flex-wrap:wrap">الأيام المسجلة قبل كده:
   <select onchange="devMode(this.value)"><option value="skip" ${S.mode!=='update'?'selected':''}>تخطيها (الأمان)</option><option value="update" ${S.mode==='update'?'selected':''}>حدّث الدخول والخروج</option></select></label>
 </div>`;
 h+=`<style>@media(max-width:820px){#devbox .tw th,#devbox .tw td{padding:8px 6px;white-space:normal}#devbox .tw table{font-size:12px}}</style>`;
 h+=`<div class="tw"><table><tr><th>الموظف</th><th>التاريخ</th><th>الحضور / الانصراف</th><th>الحالة</th></tr>`;
 h+=L.slice(0,300).map(g=>{const tag=STAG[g.st]||['',''],nm=g.emp?E(g.emp.name):(g.name?E(g.name):'—'),ex=[];
  if(g.times.length===1)ex.push('بصمة واحدة');else if(g.times.length>2)ex.push(g.times.length+' بصمات');
  if(g.hol)ex.push('عطلة رسمية');
  return`<tr><td><b>${nm}</b>${g.pin?`<div class="mut" style="font-size:12px">بصمة ${E(g.pin)}</div>`:''}</td><td style="white-space:nowrap">${E(g.date)}</td><td>${g.out?E(g.in)+' - '+E(g.out):E(g.in||'-')}</td><td><span class="tag ${tag[1]}">${tag[0]}</span>${ex.length?`<div class="mut" style="font-size:12px">${ex.join(' · ')}</div>`:''}</td></tr>`}).join('');
 h+=`</table></div>${L.length>300?`<p class="mut">المعروض أول 300 يوم من ${L.length}. الاعتماد بيشمل الكل.</p>`:''}`;
 const um={};L.filter(g=>g.st==='unlinked').forEach(g=>{const k=g.pin||nz(g.name);const o=um[k]||(um[k]={pin:g.pin,name:g.name,days:0});o.days++;if(!o.name&&g.name)o.name=g.name});
 const uk=Object.keys(um);
 if(uk.length){
  h+=`<div class="box" style="margin-top:16px;box-shadow:none"><h3>أرقام بصمة مش مرتبطة بموظف</h3>
  <p class="mut">اختار الموظف المقابل لكل رقم، والبرنامج هيسجّل الرقم في ملفه ويضيف أيامه في الاعتماد. لو مش عارف الرقم لمين، اسيبه فاضي وهيتخطى.</p>
  <div class="tw"><table><tr><th>رقم البصمة</th><th>الاسم في الملف</th><th>عدد الأيام</th><th>الموظف</th></tr>
  ${uk.map(k=>{const o=um[k];return`<tr><td><b>${E(o.pin||'-')}</b></td><td>${E(o.name||'-')}</td><td>${o.days}</td><td><select onchange="devLink('${E(o.pin)}',this.value)">${empOpts(S.links[o.pin])}</select></td></tr>`}).join('')}
  </table></div></div>`;
 }
 if(nofp&&!uk.length)h+=`<p class="mut">ملاحظة: ${nofp} موظف لسه من غير رقم بصمة في ملفه. لو الأسماء في الملف مطابقة لأسماء الموظفين، المطابقة بتحصل بالاسم تلقائيًا.</p>`;
 if(!nok&&nsk)h+=`<div class="al" style="background:#d9770618;color:var(--warn);border-inline-start-color:var(--warn)"><b>كل الأيام في الملف مسجلة قبل كده (${nsk} يوم)، فمفيش أيام جديدة تتضاف.</b> لو عايز تحدّث الدخول والانصراف بالأوقات اللي في الملف، اضغط «🔁 اعتمد تحديث الأوقات»، أو اختار «حدّث الدخول والخروج» من القائمة فوق.</div>`;
 if(!nok&&!nsk&&nul)h+=`<div class="al" style="background:#dc262614;color:var(--bad);border-inline-start-color:var(--bad)"><b>مفيش ولا يوم اتطابق مع موظف (${nul} يوم).</b> ارّبط أرقام البصمة بالموظفين من الجدول اللي تحت، وبعدها اضغط اعتماد.</div>`;
 if(!nok&&!nsk&&!nul&&nbad)h+=`<div class="al" style="background:#dc262614;color:var(--bad);border-inline-start-color:var(--bad)"><b>مفيش أيام بأوقات صالحة (${nbad} يوم وقتهم 00:00).</b> راجع عمود الوقت في الملف.</div>`;
 h+=`<div class="noprint" style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
  ${nok?`<button class="btn" onclick="devCommit()" ${S.saving?'disabled style="opacity:.5;cursor:default"':''}>✅ اعتماد في سجل الحضور (${nok} يوم)</button>`:nsk?`<button class="btn" onclick="devMode('update')">🔁 اعتمد تحديث الأوقات (${nsk} يوم)</button>`:''}
  <span class="mut">جديد ${nw} · تحديث ${nup} · مسجل قبل كده هيتخطى ${nsk}${nul?` · غير مرتبط ${nul}`:''}${nbad?` · وقت غير صالح ${nbad}`:''}</span>
 </div>
 <p class="mut">الاعتماد بيكتب في سجل الحضور بنفس شكل التسجيلات العادية (تأخير وانصراف مبكر وإضافي بيتحسبوا من وردية الموظف). الأيام اللي فيها عطلة رسمية بتتسجل حضور عادي.</p>`;
 return h}
function draw(){let el=document.getElementById('devbox');
 if(!el){if(window._at!=='in')return;const m=document.getElementById('main');if(!m)return;m.insertAdjacentHTML('beforeend','<div id="devbox"></div>');el=document.getElementById('devbox')}
 if(el)el.innerHTML=ui()}

/* ===== الأحداث ===== */
window.devFile=function(inp){
 const fl=inp&&inp.files&&inp.files[0];if(!fl)return;
 S.name=fl.name;S.rows=null;S.err='';S.done=null;S.links={};S.from='';S.to='';S.note='';draw();
 const fr=new FileReader();
 fr.onerror=()=>{S.err='تعذر قراءة الملف. جرّب ترفعه تاني.';draw()};
 if(isTextName(fl.name)){
  fr.onload=()=>{try{S.rows=parseText(decode(fr.result))}catch(e){S.err='تعذر قراءة الملف';draw();return}
   if(!S.rows.length)S.err='مفيش بصمات مقروءة في الملف. اتأكد إنه ملف سجلات الحضور (attlog.dat) أو تصدير Excel/CSV من ZKTime.';
   draw()};
  fr.readAsArrayBuffer(fl)}else{
  if(typeof XLSX==='undefined'){S.err='مكتبة Excel مش محمّلة. اتأكد من الإنترنت وحدّث الصفحة.';draw();return}
  fr.onload=()=>{try{const wb=XLSX.read(fr.result,{type:'array',cellDates:true,codepage:1256});S.rows=parseBook(wb)}catch(e){S.err='تعذر قراءة ملف Excel';draw();return}
   if(!S.rows.length)S.err='مفيش سجلات مقروءة في الملف. اتأكد إن فيه عمود تاريخ، وبعده دخول وخروج (زي القالب)، أو عمود «الميعاد» فيه التاريخ والوقت مع بعض.';draw()};
  fr.readAsArrayBuffer(fl)}};
window.devRange=function(){const a=document.getElementById('dvf'),b=document.getElementById('dvt');S.from=a?a.value:'';S.to=b?b.value:'';S.done=null;S.note='';draw()};
window.devMode=function(m){S.mode=m==='update'?'update':'skip';S.done=null;S.note='';draw()};
window.devLink=function(pin,id){if(!pin)return;if(!id)delete S.links[pin];else S.links[pin]=id;S.done=null;draw()};
window.devReset=function(){S.name='';S.rows=null;S.err='';S.done=null;S.save=null;S.pend=null;S.links={};S.from='';S.to='';draw()};
/* سبب الفشل بالعربي — بيتعرض في الرسالة بدل ما نقول «تم» على الفاضي */
const devWhy=r=>{
 if(r==='not-on-server')return 'السحابة مكتبتش الأيام دي. اضغط «حاول الحفظ تاني».';
 if(r==='partial')return 'في أيام من الملف لسه مش على السحابة. اضغط «حاول الحفظ تاني».';
 if(r==='values-differ')return 'في أيام على السحابة بقيمة مختلفة عن اللي في الملف. اضغط «حاول الحفظ تاني» — ولو حد عدّلها بعد كده مش هتتكتب فوق تعديله.';
 if(r==='offline')return 'مفيش نت دلوقتي، فالأيام محفوظة على الجهاز بس ولسه موصلتش للسحابة. لما النت يرجع هتتزامن لوحدها.';
 if(r==='read-failed'||r==='unavailable')return 'مقدرتش أتأكد من السحابة إن الحفظ وصل. اتأكد من النت واضغط «حاول الحفظ تاني».';
 if(r==='no-auth')return 'إنت مش مسجل دخول للسحابة على المتصفح ده، فالحفظ مش رايح لأي مكان. سجّل دخول تاني واضغط «حاول الحفظ تاني».';
 if(r==='permission-denied')return 'حسابك مفيهوش صلاحية تعديل في «الحضور والانصراف»، فالسحابة رفضت الحفظ.';
 if(r==='timeout')return 'السحابة واخدة وقت طويل من غير رد. اتأكد من النت واضغط «حاول الحفظ تاني».';
 if(/quota|امتلأت|storage/i.test(String(r)))return 'مساحة التخزين على الجهاز امتلأت.';
 return 'سبب المشكلة: '+String(r||'غير معروف')+'.';
};
/* بنتأكد من الحفظ المحلي (لما مفيش سحابة) بإن السجلات فعلًا اتكتبت على الجهاز */
function devVerifyLocal(ids){
 try{
  const raw=localStorage.getItem('hr_sys_v1');
  if(!raw)return{ok:false,reason:'local-empty'};
  const o=JSON.parse(raw),have=new Set(((o&&o.att)||[]).map(r=>r.id));
  const miss=ids.filter(i=>!have.has(i));
  return miss.length?{ok:false,reason:'local-missing'} : {ok:true};
 }catch(e){return{ok:false,reason:(e&&e.message)||'local-error'}}
}
/* الحفظ: بنعلن «تم» بس بعد ما الحفظ يخلص فعلًا. لو فشل بنقول مش متحفظ وسببها */
function devSave(){
 return (async()=>{
  if(!S.pend)return;
  S.saving=true;S.save={st:'saving'};S.done=null;draw();
  window._saveErr=null;
  const entries=S.pend.recs||[];
  const ids=entries.map(x=>x.row.id);
  const snap=entries.map(x=>({...JSON.parse(JSON.stringify(x.row)),id:x.row.id}));
  let threw='';
  try{save()}catch(e){threw=(e&&e.message)||'save-error'}
  let res;
  if(threw)res={ok:false,reason:threw};
  else if(window.FB_ON){
   if(window.ME===null)res={ok:false,reason:'no-auth'};
   else if(typeof window.fbWaitIdle!=='function')res={ok:true};
   else{
    res=await window.fbWaitIdle(90000);
    if(res&&res.ok){
     if(typeof navigator!=='undefined'&&navigator.onLine===false)res={ok:false,unconfirmed:true,reason:'offline'};
     else if(typeof window.fbConfirmSaved==='function'){
      const c=await window.fbConfirmSaved('att',ids,snap);
      res=c&&c.ok?{ok:true}:{ok:false,unconfirmed:true,reason:(c&&c.reason)||'read-failed',missing:(c&&c.missing)||[],diff:(c&&c.diff)||[],checked:(c&&c.checked||ids.length),okCount:(c&&c.okCount||0)};
     }
    }
   }
  }else res=devVerifyLocal(ids);
  S.saving=false;
  if(res&&res.ok){S.save={st:'ok'};S.done={add:S.pend.add,upd:S.pend.upd,skip:S.pend.skip,noemp:S.pend.noemp,pinSet:S.pend.pinSet,bad:S.pend.bad||0}}
  else{S.done=null;S.save={st:res&&res.unconfirmed?'unconfirmed':'fail',reason:(res&&res.reason)||'unknown',missing:(res&&res.missing)||[],diff:(res&&res.diff)||[],checked:(res&&res.checked)||0,okCount:(res&&res.okCount)||0}}
  draw();
 })();
}
/* إعادة المحاولة بنفس الأرقام: بنكتب القيم اللي اتكتبت أول مرة بس لو السجل لسه زي ما كان قبل المحاولة.
   لو حد عدّل السجل على السحابة بعد كده، مش بنكتب فوق تعديله — بنسيبه ونقول إنه اتخطى. */
window.devRetry=function(){
 if(!S.pend||S.saving)return;
 const skipped=[];
 (S.pend.recs||[]).forEach(x=>{
  const want=x.row,cur=D.att.find(a=>a.id===want.id);
  const same=(a,b)=>!!a&&!!b&&a.in===b.in&&a.out===b.out&&(a.st||'')===(b.st||'');
  if(!x.base){                       /* سجل جديد */
   if(cur&&same(cur,want))return;    /* وصل فعلًا */
   if(!cur)D.att.push(want);
   return}
  if(cur&&same(cur,want))return;     /* وصل فعلًا */
  if(cur&&!same(cur,x.base)){skipped.push(want.id);return}  /* فيه تعديل أحدث على السحابة: مانكتبش فوقه */
  if(cur){cur.in=want.in;cur.out=want.out;cur.st=want.st;cur.src='device'}
  else D.att.push(want);
 });
 S.pend.skipped=skipped.length;
 return devSave();
};
window.devCommit=function(){
 if(!S.rows||S.saving)return;
 S.note='';
 const L=build();let add=0,upd=0,skip=0,noemp=0,pinSet=0,bad=0;const recs=[];
 L.forEach(g=>{
  if(!g.emp){noemp++;return}
  if(badT(g)){bad++;return}
  if(g.st==='skip'){skip++;return}
  if(g.ex){const base={in:g.ex.in,out:g.ex.out,st:g.ex.st};if(g.in)g.ex.in=g.in;if(g.out)g.ex.out=g.out;if(g.ex.st==='غياب')g.ex.st='حضور';g.ex.src='device';upd++;recs.push({row:g.ex,base,upd:1})}
  else{const rec={id:uid(),emp:g.emp.name,date:g.date,shift:(typeof empShiftName==='function'&&empShiftName(g.emp.name))||D.shifts[0].name,in:g.in,out:g.out,st:'حضور',src:'device'};D.att.push(rec);recs.push({row:rec,base:null,upd:0});add++}});
 Object.keys(S.links).forEach(pin=>{const e=(D.emp||[]).find(x=>x.id===S.links[pin]);if(e&&!String(e.fp||'').trim()){e.fp=pin;pinSet++}});
 S.links={};S.save=null;S.done=null;
 if(!(add||upd||pinSet)){
  S.note=bad?('مفيش أيام بأوقات صالحة في الملف: '+bad+' يوم وقتهم 00:00. راجع عمود الوقت في الملف قبل الاعتماد.')
   :skip?('كل الأيام في الملف مسجلة قبل كده ('+skip+' يوم)، فمفيش أيام جديدة تتضاف. لو عايز تحدّث الأوقات، غيّر «الأيام المسجلة قبل كده» لـ «حدّث الدخول والخروج» واضغط اعتماد تاني.')
   :noemp?('مفيش ولا يوم اتطابق مع موظف ('+noemp+' يوم). ارّبط أرقام البصمة بالموظفين من الجدول، وبعدها اضغط اعتماد.')
   :'مفيش أيام في الفترة المختارة.';
  draw();return}
 S.pend={add,upd,skip,noemp,pinSet,bad,recs};
 return devSave();};

window.devIngest=function(rows,name){S.name=name||'';S.rows=(rows||[]).slice();S.err=S.rows.length?'':'مفيش سجلات في الفترة دي.';S.done=null;S.save=null;S.pend=null;S.links={};S.from='';S.to='';if(window._at!=='in')window._at='dev';render()};
/* كشف ملف تصدير من برنامج البصمة (عمود تاريخ ووقت واحد) وتمريره على نفس شاشة المعاينة */
window.zkIsDevice=function(aoa){try{const h=hcol(aoa||[]);return !!(h&&('dt' in h.m))}catch(e){return false}};
window.devRowsAoa=function(aoa,name){window.devIngest(parseRows(aoa||[]),name)};

/* ===== تاب في قسم الحضور ===== */
const oa=attExtra;
attExtra=function(){
 oa();
 if(window._at==='dev')window._at='in';
 if(window._at==='in'){const St=window._dev||{};if(St.name||St.rows||St.err||St.save||St.done){$('#main').insertAdjacentHTML('beforeend','<div id="devbox"></div>');draw()}}};
})();
