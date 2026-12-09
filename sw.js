/* Guardián de Pecoso: deja la app en el teléfono para que abra rápido y funcione sin señal.
   Láminas, sonidos y letra: se guardan la primera vez y después salen del teléfono (cambian de nombre con IV).
   La página: siempre se pide nueva; solo sin señal se usa la última guardada. */
const IV=new URL(location).searchParams.get('iv')||'0',C='pecoso-'+IV,SHELL=new URL('./',location).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pecoso-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 const asset=/\/(cuadros|sonidos)\//.test(u.pathname)||/\/icono-180\.png$/.test(u.pathname)||u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com';
 if(asset){
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}));
  return;
 }
 if(u.origin!==location.origin)return;
 /* La página se pide siempre al servidor (sin la copia de 10 minutos que guarda el teléfono), así cada versión nueva se ve al abrir */
 e.respondWith(fetch(r.mode==='navigate'?new Request(r,{cache:'no-cache'}):r).then(res=>{
  if(res.ok&&r.mode==='navigate'){const cp=res.clone();caches.open(C).then(c=>c.put(SHELL,cp))}
  return res;
 }).catch(async()=>(r.mode==='navigate'&&await caches.match(SHELL))||(await caches.match(r))||Response.error()));
});
