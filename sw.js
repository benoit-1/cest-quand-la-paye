const P="touche-",C=P+"4.6";
const FILES=["./","index.html","manifest.json","icon-192.png","icon-512.png","jsqr.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))))});
// On ne supprime que les anciens caches de CETTE appli (les autres applis du même site github.io sont épargnées)
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok&&res.type==="basic"){const c=res.clone();e.waitUntil(caches.open(C).then(x=>x.put(r,c)))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match("./"))))});
