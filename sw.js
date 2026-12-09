'use strict';
const PREFIX='giuse-offline-';
const CACHE=PREFIX+'v2';
const HOME=new URL('./',self.location.href).href;
const paths=new Set([new URL(HOME).pathname,new URL('index.html',HOME).pathname]);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.add(new Request(HOME,{cache:'reload'}));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||event.request.mode!=='navigate'||url.origin!==self.location.origin||!paths.has(url.pathname))return;
  event.respondWith((async()=>{
    try {
      const response=await fetch(event.request);
      if(response.ok){
        try{await (await caches.open(CACHE)).put(HOME,response.clone());}catch{}
        return response;
      }
      if(response.status<500)return response;
    } catch {}
    return (await (await caches.open(CACHE)).match(HOME))||Response.error();
  })());
});
