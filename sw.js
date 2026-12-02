const P="touche-",C=P+"4.7";
const FILES=["./","index.html","manifest.json","icon-192.png","icon-512.png","jsqr.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))))});
// On ne supprime que les anciens caches de CETTE appli (les autres applis du mÃªme site github.io sont Ã©pargnÃ©es)
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok&&res.type==="basic"){const c=res.clone();e.waitUntil(caches.open(C).then(x=>x.put(r,c)))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match("./"))))});
// --- Notifications push : Â« Benoit t'envoie une phrase ðŸ’Œ Â», mÃªme appli fermÃ©e
const META="jt-meta";
async function badgeGet(){try{const r=await (await caches.open(META)).match("/badge");return r?parseInt(await r.text())||0:0}catch(e){return 0}}
async function badgeSet(n){try{await (await caches.open(META)).put("/badge",new Response(String(n)))}catch(e){}try{if(self.navigator.setAppBadge){n?await self.navigator.setAppBadge(n):await self.navigator.clearAppBadge()}}catch(e){}}
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:e.data&&e.data.text()}}
  e.waitUntil((async()=>{const off=await (await caches.open(META)).match("/badge-off");const n=(await badgeGet())+1;if(!off)await badgeSet(n);else await (await caches.open(META)).put("/badge",new Response(String(n)));
    await self.registration.showNotification(d.title||"C'est quand que je touche ?",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"msg",renotify:true,data:{from:d.from||""}})})())});
self.addEventListener("notificationclick",e=>{e.notification.close();const from=(e.notification.data||{}).from||"";const url=new URL("./"+(from?"#chat="+from:""),self.registration.scope).href;
  e.waitUntil((async()=>{const all=await clients.matchAll({type:"window",includeUncontrolled:true});
    for(const c of all){if(c.url.startsWith(self.registration.scope)){c.postMessage({chat:from});return c.focus()}}return clients.openWindow(url)})())});
self.addEventListener("message",e=>{const d=e.data||{};if("badge" in d)e.waitUntil((async()=>{await (await caches.open(META)).put("/badge",new Response(String(d.badge|0)));
  const c=await caches.open(META);if(d.off)await c.put("/badge-off",new Response("1"));else await c.delete("/badge-off")})())});
