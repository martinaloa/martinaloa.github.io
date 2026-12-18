/* Offline cache for Andrómeda when hosted on its own site. */
const C='andromeda-v2';
const FILES=['./','index.html','app.js','manifest.webmanifest','brand/icon-192.png','brand/icon-512.png','brand/apple-touch-icon.png','brand/icon-96.png','brand/wordmark-ink.svg','brand/wordmark-cream.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{ const u=new URL(e.request.url); if(r&&(r.ok||r.type==='opaque')&&(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));} return r; }).catch(()=>hit);
    return hit||net;
  }));
});
