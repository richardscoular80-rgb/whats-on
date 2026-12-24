// Keeps a copy of the app and channel logos so it still opens without a signal.
const C="whatson-2",LOGOS="whatson-logos",F=["./","manifest.webmanifest","icon-180.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==LOGOS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url); if(r.method!=="GET")return;
  if(r.destination==="image"&&u.hostname==="raw.githubusercontent.com"){
    // fetched once, then kept on the phone
    e.respondWith(caches.open(LOGOS).then(async c=>{const h=await c.match(u.href);if(h)return h;const n=await fetch(u.href,{mode:"cors",credentials:"omit"});if(n.ok)c.put(u.href,n.clone());return n}));
    return;
  }
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(n=>{if(n.ok){const k=n.clone();caches.open(C).then(c=>c.put(r,k))}return n}).catch(()=>caches.match(r,{ignoreSearch:true}).then(n=>n||caches.match("./"))));
});
