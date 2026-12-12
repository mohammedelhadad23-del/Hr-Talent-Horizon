/* Service Worker: تشغيل التطبيق بدون إنترنت (الواجهة فقط، والبيانات يخزنها Firestore) */
const V='hr-v66',ASSETS=['./','./index.html','./cloud.js','./extras.js','./analytics.js','./checkin.js','./device.js','./zkdev.js','./import.js','./hrimport.js','./memo.js','./theme.css','./firebase-config.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(/googleapis\.com|firebaseio\.com|google\.com\/|identitytoolkit|securetoken/.test(r.url))return; /* لا نتدخل في اتصالات Firebase */
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined))));
    return;
  }
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));
});
