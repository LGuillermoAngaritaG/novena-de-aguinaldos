const prefix='mi-novena-'+self.registration.scope+'-'
const version=prefix+'14'
const files=[
  "./",
  "index.html",
  "estilos.css",
  "lecturas.js",
  "canciones.js",
  "base.js",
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
  "assets/paso-consideracion.webp",
  "assets/paso-gozos.webp",
  "assets/paso-inicio.webp",
  "assets/paso-jose.webp",
  "assets/paso-maria.webp",
  "assets/paso-nino.webp",
  "assets/paso-villancicos.webp",
  "assets/pesebre.webp",
  "assets/share-2.svg",
  "assets/sun-medium.svg",
  "assets/sun.svg",
  "assets/x.svg"
]
const born=Date.now()
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version)
    await cache.addAll(files.map(file=>new Request(file,{cache:'reload'})))
    for(const file of ['./','index.html','estilos.css','base.js','app.js']){
      const text=await (await cache.match(file)).text()
      if(text.includes('?v='+version.slice(prefix.length))) continue
      await caches.delete(version)
      throw new Error('Archivo de otra versión: '+file)
    }
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const old=(await caches.keys()).filter(name=>name.startsWith(prefix)&&name!==version)
    for(const name of old) await caches.delete(name)
    await self.clients.claim()
    const justOpened=Date.now()-born<=10000
    if(!old.length||!justOpened) return
    for(const client of await self.clients.matchAll({type:'window'})){
      const url=new URL(client.url)
      url.searchParams.set('nueva',version.slice(prefix.length))
      client.navigate(url).catch(error=>console.debug('La página se cerró antes de actualizarse',error))
    }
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
