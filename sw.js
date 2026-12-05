const V="xw-v25",VID="xw-videos";
const SHELL=["./","index.html","style.css","app.js","offline.js","manifest.json","icon-192.png","icon-180.png","videos/list.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V&&x!=VID).map(x=>caches.delete(x)))).then(()=>clients.claim())));
async function ranged(req,res){const b=await res.blob(),m=/bytes=(\d+)-(\d*)/.exec(req.headers.get("range")||"");if(!m)return res;
  const s=+m[1],e=m[2]?+m[2]+1:b.size;return new Response(b.slice(s,e),{status:206,headers:{"Content-Type":res.headers.get("Content-Type")||"video/mp4","Content-Range":`bytes ${s}-${e-1}/${b.size}`,"Content-Length":e-s}})}
async function vid(r){const c=await caches.open(VID),m=await c.match(r.url);if(!m)return fetch(r);return r.headers.get("range")?ranged(r,m):m}
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!="GET"||u.origin!=location.origin)return;
  if(u.pathname.includes("/videos/")&&!u.pathname.endsWith("list.json"))return e.respondWith(vid(r));
  e.respondWith(fetch(r).then(x=>{if(x.status===200){const cp=x.clone();caches.open(V).then(c=>c.put(r,cp))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode=="navigate"?caches.match("index.html"):Response.error()))))});

self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>list.length?list[0].focus():clients.openWindow("/")))});
