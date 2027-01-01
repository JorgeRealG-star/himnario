// Guarda el himnario entero en el dispositivo. Responde con la copia y la renueva por detrás.
const C='himnario-v15';
const F=['./','app.js','estilo.css','himnos.json','corario.json','temas.js','indice.js','manifest.webmanifest','escenas/portada.webp','escenas/corario.webp','libros/cantos.webp','libros/corario.webp','libros/paloma.webp','libros/adorno.webp','iconos/icono-192.png',
'fuentes/Lora-Regular.ttf','fuentes/Lora-Bold.ttf','fuentes/Lora-Italic.ttf','fuentes/Oswald-Regular.ttf','fuentes/Kalam-Regular.ttf','fuentes/GrenzeGotisch-Bold.ttf'];
for(const t of 'navidad mar cruz tumba siembra pastor cielo rey biblia luz agua huerto mesa lucha ninos boda paloma tarde amigo roca puerta fuego creacion'.split(' '))F.push('escenas/'+t+'.webp','escenas/mini/'+t+'.webp');
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('himnario-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/audio/'))return; // cada quien elige qué audios guarda
  if(r.mode==='navigate'&&!/(\/|index.html)$/.test(u.pathname))return;
  const k=r.mode==='navigate'?'./':r;
  e.respondWith((async()=>{
    const c=await caches.open(C),g=await c.match(k,{ignoreSearch:true});
    const red=fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok&&!x.redirected)c.put(k,x.clone());return x});
    if(g){e.waitUntil(red.catch(()=>{}));return g}
    return red;
  })());
});
