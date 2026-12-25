// Keeps the app's own files on the phone so it opens without a signal. Crew data is never cached here.
const CACHE='bb-1798234329',FILES=['./','index.html','style.css','web.css','fonts.css','config.js','bridge.js','data.js','cats.js','art.js','app.js','manifest.webmanifest','icons/icon-192.png','fonts/baloo.woff2','fonts/nunito.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bb-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(CACHE).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))))});
