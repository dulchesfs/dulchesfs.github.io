// Dulches FS · app web. La página y los datos se piden siempre primero a internet (así la app
// muestra cada actualización de la web); la copia guardada solo se usa si no hay conexión.
const V='dulches-v1';
const PRE=['./','index.html','manifest.webmanifest','img/crest.png','img/crest-w.png','img/pattern.jpg','img/icon-192.png',
 'fonts/kc-rg.woff2','fonts/kc-bd.woff2','fonts/kc-it.woff2','fonts/kc-bdit.woff2','fonts/cs.woff2','fonts/lc.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/vid/'))return; // vídeos: directos de internet
  if(u.pathname.includes('/fonts/')){ // tipografías: no cambian
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})));return;}
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{
      if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r.mode==='navigate'?'index.html':r,c))}
      return res;})
    .catch(()=>caches.match(r.mode==='navigate'?'index.html':r).then(m=>m||caches.match(r,{ignoreSearch:true}))));
});
