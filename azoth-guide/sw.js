const prefix='azoth-fc133-', version=prefix+'a1918a9139d8';
const assets=['./','./apple-touch-icon.png','./icon-32.png','./icon-192.png','./icon-512.png','./manifest.webmanifest'];
const url=p=>new URL(p,self.registration.scope).href;
const paths=new Set(assets.map(url));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version);
  await cache.addAll(assets.map(p=>new Request(url(p),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const req=new URL(e.request.url);req.hash='';req.search='';
  if(req.href===url('./index.html'))req.href=url('./');
  if(!paths.has(req.href))return;
  e.respondWith((async()=>{
    const cache=await caches.open(version);
    const current=await cache.match(req.href);
    if(current && e.request.mode!=='navigate')return current;
    try{
      const res=await fetch(e.request);
      if(!res.ok&&current)return current;
      return res;
    }catch(err){if(current)return current;throw err}
  })());
});
