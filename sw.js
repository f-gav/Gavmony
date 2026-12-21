const CACHE='gavmony-app-v1';
const SHELL=['./','./index.html','./styles.css','./model.js','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('gavmony-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;event.respondWith(fetch(r).then(response=>{if(response.ok)caches.open(CACHE).then(c=>c.put(r,response.clone()));return response}).catch(async()=>await caches.match(r)||(r.mode==='navigate'?await caches.match('./index.html'):Response.error())))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{if(list.length)return list[0].focus();return clients.openWindow('./#reminders')}))});
