const CACHE='mx-spend-v29-peso-icon';
const APP=["./","./index.html","./manifest.webmanifest?v=20261215-peso","./favicon.ico?v=20261215-peso","./icon.svg?v=20261215-peso","./mxpeso-apple-touch.png?v=20261215-peso","./mxpeso-icon-192.png?v=20261215-peso","./mxpeso-icon-512.png?v=20261215-peso"];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(APP)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('mx-spend-')&&key!==CACHE)
    .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
  const cache=caches.open(CACHE).catch(()=>null);
  const network=(async()=>{
    try{
      const response=await fetch(req);
      if(response.ok){
        try{await (await cache)?.put(req,response.clone())}catch{/* Keep the response if the cache is unavailable. */}
      }
      return response;
    }catch{return null}
  })();
  const cached=async()=>{const stored=await cache;return stored?.match(req).catch(()=>null)};
  if(req.mode==='navigate'&&(url.pathname==='/'||url.pathname==='/index.html')){
    event.waitUntil(network);
    event.respondWith((async()=>await cached()||await network||Response.error())());
    return;
  }
  event.respondWith((async()=>{
    const response=await network;
    return response&&response.status<500?response:await cached()||response||Response.error();
  })());
});

