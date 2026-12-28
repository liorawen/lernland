const VERSION='bce64f884cbb',CACHE='lernland-app-'+VERSION;
self.addEventListener('install',e=>e.waitUntil((async()=>{const{files}=await(await fetch('precache.json',{cache:'no-store'})).json(),neu=await caches.open(CACHE);
 const alt=(await caches.keys()).filter(k=>k.startsWith('lernland-app-')&&k!==CACHE);const alte={};for(const k of alt){const r=await(await caches.open(k)).match('precache.json');if(r)Object.assign(alte,{[k]:(await r.json()).files})}
 const liste=Object.entries(files);let i=0;await Promise.all(Array.from({length:8},async()=>{while(i<liste.length){const[u,h]=liste[i++];if(await neu.match(u))continue;const k=alt.find(k=>alte[k]?.[u]===h),da=k&&await(await caches.open(k)).match(u);if(da){await neu.put(u,da);continue}const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw new Error(u);await neu.put(u,r)}}));
 await neu.put('precache.json',new Response(JSON.stringify({files})));self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('lernland-app-')&&k!==CACHE)await caches.delete(k);await clients.claim()})()));
const BASIS=new URL('./',location.href).pathname;
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(BASIS))return;const p=u.pathname.slice(BASIS.length);
 if(p.startsWith('api/')||p.startsWith('goetti')||p==='precache.json')return;
 e.respondWith((async()=>{const c=await caches.open(p.startsWith('medien/')?'lernland-medien':CACHE);return await c.match(BASIS+(p==='index.html'?'':p))||fetch(e.request)})())});
