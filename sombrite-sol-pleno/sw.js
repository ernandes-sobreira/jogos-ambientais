// Guarda o aplicativo no celular para abrir sem internet. Deixe ao lado do index.html.
const C='sombrite-sol-v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add('./')).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode!=='navigate')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put('./',k));}return r;}).catch(()=>caches.match('./')));});
