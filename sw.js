/* Guarda el juego en el teléfono para que abra aunque no haya internet. */
const CAJA='nuestro-mundo-2',LISTA=['./','manifest.webmanifest','media/pareja.webp','media/manos.webp','media/baile.webp','media/cara-ella.webp','media/cara-el.webp','media/ambiente.mp3','media/icono-192.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(CAJA).then(c=>c.addAll(LISTA.map(u=>new Request(u,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('nuestro-mundo-')&&k!==CAJA).map(k=>caches.delete(k)))).then(()=>clients.claim())));
const mete=async(clave,r)=>{if(r.status===200||r.type==='opaque')await(await caches.open(CAJA)).put(clave,r.clone());return r};
/* el teléfono pide la música por pedazos */
async function pedazo(r,rango){const b=await r.arrayBuffer(),m=/bytes=(\d+)-(\d*)/.exec(rango),a=+m[1],z=Math.min(m[2]?+m[2]:b.byteLength-1,b.byteLength-1);if(a>z)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${b.byteLength}`}});
 return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':z-a+1}})}
addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url),mio=u.origin===location.origin;
 if(q.method!=='GET'||!mio&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
 // la página: primero internet, para recibir las novedades; si no hay, la guardada
 if(q.mode==='navigate')return e.respondWith(fetch(q.url,{cache:'no-cache'}).then(r=>mete('./',r)).catch(()=>caches.match('./')));
 e.respondWith((async()=>{
  const g=await caches.match(q.url,{ignoreVary:true}),rango=q.headers.get('range');
  if(rango&&/^bytes=\d/.test(rango))return g?pedazo(g,rango):fetch(q);
  if(rango)return fetch(q);
  return g||mete(q.url,await fetch(q));
 })());
});
