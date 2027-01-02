const C='planner-v53',F=['./','index.html','manifest.json','icone-192.png','icone-512.png','sync.js','app.js','novo.js','styles.css'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('planner-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;e.respondWith(caches.open(C).then(c=>c.match(e.request).then(r=>{const net=fetch(e.request).then(n=>{if(n.ok&&e.request.url.startsWith(self.location.origin))c.put(e.request,n.clone());return n});if(r){net.catch(()=>{});return r}return net})))});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
