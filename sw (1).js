/* Plan du site Placo Vaujours : fonctionne sans réseau une fois ouvert.
   - la page (index.html) : réseau d'abord (4 s maximum), sinon copie enregistrée
   - photos et vues 360° (.webp) : enregistrées à la première vue, puis lues sur le téléphone
   ⚠ Changer la valeur de CACHE à chaque fois qu'une image est remplacée (voir le mode opératoire). */
const CACHE='plan-2026-12-18';
const PHOTOS=['check_in','cdi','est1','est2','est3','recyclage','entrepot_v5','parking_ouest_2','parking_ouest_1','mp_v5','entrepot_v2','em1','em2_3','c5','magasin_central','entrepot_v3'].map(k=>k+'.webp');
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.add('index.html').then(()=>Promise.all(PHOTOS.map(f=>c.add(f).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('plan-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const keep=(req,res)=>caches.open(CACHE).then(c=>c.put(req,res)).catch(()=>{});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')){
    /* only a good answer from the site replaces the saved copy (not an error page or a Wi-Fi login page) */
    const net=fetch(r).then(res=>{if(res.ok&&res.type==='basic'&&!res.redirected)keep('index.html',res.clone());return res});
    const late=new Promise(ok=>setTimeout(ok,4000)).then(()=>caches.match('index.html'));
    e.respondWith(Promise.race([net.catch(()=>null),late]).then(res=>res||net).then(res=>res.ok?res:caches.match('index.html').then(c=>c||res)).catch(()=>caches.match('index.html')));return}
  if(u.pathname.endsWith('.webp')){
    e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone()).catch(()=>{});return res}))));}
});
