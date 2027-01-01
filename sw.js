/* Offline public app shell. Firmware never fetched or cached. */
const CACHE='tamagotchi-public-pwa-v12';
const ASSETS=['./','./index.html','./style.css','./app.js','./p2-english.js','./progress.js','./lcd.js','./mini-lcd.js','./em73000.js','./mini-hal.js','./mini-worker.js','./core.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png','./apple-touch-icon.png','./controller.js','./worker.js','./tamalib.wasm'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);for(const path of ASSETS){const res=await fetch(path,{cache:'reload'});if(!res.ok)throw new Error('Offline asset unavailable: '+path);await cache.put(path,res);}await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('tamagotchi-public-pwa-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin)return;
 const root=new URL('./',self.registration.scope);if(!u.pathname.startsWith(root.pathname))return;
 if(req.mode==='navigate'){event.respondWith(fetch(req).then(async response=>{if(response.ok&&response.headers.get('Content-Type')?.includes('text/html')){const cache=await caches.open(CACHE);await cache.put('./index.html',response.clone())}return response}).catch(async()=>await caches.match('./index.html')||Response.error()));return;}
 const path='./'+u.pathname.slice(root.pathname.length);if(!ASSETS.includes(path))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE),saved=await cache.match(path);if(saved)return saved;const response=await fetch(req);if(response.ok)await cache.put(path,response.clone());return response})());
});
