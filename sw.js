const prefix='mi-novena-'+self.registration.scope+'-'
const version=prefix+'2'
const files=[
  "./",
  "index.html",
  "estilos.css",
  "lecturas.js",
  "canciones.js",
  "app.js",
  "assets/arrow-left.svg",
  "assets/arrow-right.svg",
  "assets/book-open.svg",
  "assets/calendar-days.svg",
  "assets/chevron-down.svg",
  "assets/circle-help.svg",
  "assets/dm-sans.woff2",
  "assets/list-ordered.svg",
  "assets/lora.woff2",
  "assets/maximize.svg",
  "assets/minimize.svg",
  "assets/moon.svg",
  "assets/music-2.svg",
  "assets/noche.webp",
  "assets/share-2.svg",
  "assets/sun-medium.svg",
  "assets/sun.svg",
  "assets/x.svg"
]
// «reload» evita guardar una mezcla de archivos viejos y nuevos tras publicar.
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(files.map(file=>new Request(file,{cache:'reload'})))).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name.startsWith(prefix)&&name!==version) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope)) return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    const local=await cache.match(request,{ignoreSearch:true})
    return local || fetch(request)
  })())
})
