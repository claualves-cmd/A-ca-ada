const CACHE='patus-pwa-v103';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-v103.svg','./icon-v103-maskable.svg'];
const CDN=[
 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js',
 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'
];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(SHELL);
 // Motor 3D e PeerJS em cache para a PWA arrancar offline depois da
 // primeira visita com rede. Falha de um nao bloqueia a instalacao.
 await Promise.allSettled(CDN.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r))));
 await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 const sameOrigin=url.origin===self.location.origin;
 const isCdn=CDN.includes(url.href);
 e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{
  if(r&&(r.ok||r.type==='opaque')&&(sameOrigin||isCdn)){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
  return r;
 }).catch(async()=>{
  const hit=await caches.match(e.request,{ignoreSearch:true});
  if(hit)return hit;
  // So navegacoes recebem o shell; scripts/icones falhados dao erro
  // honesto em vez de HTML com MIME errado.
  if(e.request.mode==='navigate')return caches.match('./index.html');
  return new Response('',{status:504,statusText:'Offline'});
 }));
});
