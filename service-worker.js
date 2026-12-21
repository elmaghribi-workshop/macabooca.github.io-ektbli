/* اكتبلي v7 · public assets only */
const CACHE="ektbli-studio-v10-20261221";
const base=new URL("./",self.registration.scope);
const assets=["./","index.html","brain.md","manifest.json","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png"].map(x=>new URL(x,base).href);
const allowed=new Set(assets);
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(assets);await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const key of await caches.keys())if((key==="ektbli"||key.startsWith("ektbli-studio-"))&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==base.origin)return;
 const nav=r.mode==="navigate"&&(u.pathname===base.pathname||u.pathname===new URL("index.html",base).pathname);
 if(!nav&&!allowed.has(u.href))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);try{
 const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),2500);let res;
 try{res=await fetch(r,{cache:"no-cache",signal:ctl.signal})}finally{clearTimeout(t)}
 if(res.ok)await c.put(nav?new URL("index.html",base).href:r,res.clone());return res;
 }catch{return await c.match(nav?new URL("index.html",base).href:r)||new Response("Offline",{status:503})}})());
});
