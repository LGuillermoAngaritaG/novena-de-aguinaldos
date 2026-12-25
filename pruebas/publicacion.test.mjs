import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {browser,offline,open,root,served,url} from './apoyo.mjs'

async function visitWithOlderCopy(t,hash){
  served.older=true
  const context=await browser.newContext()
  t.after(()=>context.close())
  const page=await context.newPage()
  await page.goto(url+hash)
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  served.older=false
  return page
}
const copiesAfterUpdate=page=>page.evaluate(async()=>{
  const registration=await navigator.serviceWorker.getRegistration()
  await registration.update()
  const worker=registration.installing
  if(worker) await new Promise(done=>worker.addEventListener('statechange',()=>['redundant','activated'].includes(worker.state)&&done()))
  return (await caches.keys()).map(name=>name.split('-').pop())
})
const published=()=>readFileSync(root+'/sw.js','utf8').match(/prefix\+'(\d+)'/)[1]
const savedVersions=async()=>{
  const texts=await Promise.all(['./','estilos.css','base.js','app.js'].map(file=>fetch(file).then(response=>response.text())))
  return [...new Set(texts.map(text=>text.match(/\?v=(\d+)/)[1]))]
}

test('la copia sin conexión incluye todos los archivos del sitio',()=>{
  const listed=[...readFileSync(root+'/sw.js','utf8').matchAll(/^  "([^"]+)"/gm)].map(m=>m[1]).filter(f=>f!=='./')
  for(const file of listed) assert.ok(existsSync(root+'/'+file),file)
  const needed=readdirSync(root+'/assets').filter(f=>!f.endsWith('.txt')).map(f=>'assets/'+f)
  for(const file of needed) assert.ok(listed.includes(file),file)
})
test('la novena abre sin internet y muestra las lecturas',offline,async t=>{
  const page=await open(t,'',{sw:'allow'})
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  await page.goto(url+'?enlace=whatsapp#dia-9-consideracion')
  assert.match(await page.textContent('#title'),/El nacimiento del Salvador$/)
})
test('un celular viejo entiende el código',()=>{
  for(const file of ['base.js','app.js','lecturas.js','canciones.js','sw.js']) assert.doesNotMatch(readFileSync(root+'/'+file,'utf8'),/\?\.[a-zA-Z([]|\?\?|replaceAll/,file)
})
test('la versión de los enlaces y la de la copia sin conexión son la misma',()=>{
  const version=published()
  const links=[...readFileSync(root+'/index.html','utf8').matchAll(/(?:src|href)="[^"]+\.(?:js|css)([^"]*)"/g)].map(m=>m[1])
  assert.ok(links.length===5)
  for(const link of links) assert.equal(link,'?v='+version)
  for(const file of ['base.js','app.js','estilos.css']) assert.ok(readFileSync(root+'/'+file,'utf8').includes('?v='+version),file)
})
test('después de publicar basta abrir una vez para ver la versión nueva',async t=>{
  served.older=true
  t.after(()=>{ served.older=false })
  const context=await browser.newContext()
  t.after(()=>context.close())
  const first=await context.newPage()
  await first.goto(url+'#dia-9-gozos')
  await first.waitForFunction(()=>navigator.serviceWorker.controller)
  assert.match(await first.innerHTML('head'),/app\.js\?v=0"/)
  await first.waitForFunction(()=>navigator.serviceWorker.controller.state==='activated')
  await first.close()
  served.older=false
  const page=await context.newPage()
  await page.goto(url+'#dia-9-gozos')
  await page.waitForFunction(()=>document.head.innerHTML.includes('app.js?v=')&&!document.head.innerHTML.includes('app.js?v=0"'),null,{timeout:15000})
  await page.waitForFunction(()=>document.querySelector('#title')?.textContent)
  assert.equal(page.url(),url+'#dia-9-gozos')
})
test('si la versión nueva tarda en bajar, no interrumpe la lectura',async t=>{
  t.after(()=>{ served.older=false; served.slow=null })
  const page=await visitWithOlderCopy(t,'#dia-9-gozos')
  const changes=[]
  page.on('request',request=>request.url().includes('nueva=')&&changes.push(request.url()))
  served.slow=/paso-gozos/
  await page.reload()
  assert.deepEqual(await copiesAfterUpdate(page),[published()])
  await page.evaluate(()=>fetch('LICENSE'))
  assert.deepEqual(changes,[])
  assert.match(await page.innerHTML('head'),/app\.js\?v=0"/)
})
for(const file of [/index\.html$/,/base\.js$/,/app\.js$/,/estilos\.css$/]) test('si llega un archivo viejo recién publicado, no se guarda la mezcla: '+file,async t=>{
  t.after(()=>{ served.older=false; served.late=null })
  const page=await visitWithOlderCopy(t,'#dia-9-inicio')
  served.late=file
  await page.reload()
  assert.deepEqual(await copiesAfterUpdate(page),['0'])
  assert.deepEqual(await page.evaluate(savedVersions),['0'])
  served.late=null
  await page.reload()
  await page.waitForFunction(`(${savedVersions})().then(versions=>versions.join()==='${published()}')`)
})
