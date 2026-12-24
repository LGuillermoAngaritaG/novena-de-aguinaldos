// npm i --no-save playwright && npx playwright install chromium && node --test
import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {extname,resolve} from 'node:path'
import * as playwright from 'playwright'

const root=resolve(process.env.SITIO||'.')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'}
let older=false, late
const serve=()=>createServer((request,response)=>{
  let path=new URL(request.url,'http://x').pathname
  if(path.endsWith('/')) path+='index.html'
  if(!existsSync(root+path)) return response.writeHead(404).end()
  let body=readFileSync(root+path)
  if(older&&/\.(html|css|js)$/.test(path)||late&&late.test(path)) body=String(body).replace(/(prefix\+'|\?v=)\d+/g,'$10')
  response.writeHead(200,{'content-type':types[extname(path)]||'text/plain','cache-control':'max-age=600'}).end(body)
})
let browser, server, url
before(async()=>{
  server=serve()
  await new Promise(done=>server.listen(0,done))
  url=`http://localhost:${server.address().port}/`
  browser=await playwright[process.env.NAVEGADOR||'chromium'].launch()
})
after(async()=>{
  await browser.close()
  server.closeAllConnections()
  server.close()
})
async function open(t,hash='',{now='2026-12-24T19:00:00-05:00',sw='block',...options}={}){
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:sw,...options})
  t.after(()=>context.close())
  await context.route(/youtube/,route=>route.fulfill({body:'',contentType:'text/html'}))
  await context.addInitScript(()=>{
    window.locks=[]
    const wakeLock={request:async()=>{
      const lock=new EventTarget()
      lock.release=async()=>{ locks.splice(locks.indexOf(lock),1); lock.dispatchEvent(new Event('release')) }
      locks.push(lock)
      return lock
    }}
    Object.defineProperty(navigator,'wakeLock',{value:wakeLock})
  })
  const page=await context.newPage()
  page.errors=[]
  page.on('pageerror',error=>page.errors.push(error.message))
  await page.clock.install({time:new Date(now)})
  await page.goto(url+hash)
  await page.evaluate(()=>document.fonts.ready)
  return page
}
// Primer bloque de texto que se ve debajo de la barra.
const top=page=>page.evaluate(()=>{
  const bar=document.querySelector('.tools').getBoundingClientRect().bottom
  return [...document.querySelectorAll('#content>*')].findIndex(e=>e.getBoundingClientRect().bottom>bar+1)
})
const readTo=async(page,index)=>{
  await page.evaluate(i=>{
    const bar=document.querySelector('.tools').offsetHeight
    scrollTo(0,document.querySelectorAll('#content>*')[i].getBoundingClientRect().top+scrollY-bar+5)
  },index)
  await page.waitForTimeout(50)
  await page.clock.runFor(500)
}

test('la copia sin conexión incluye todos los archivos del sitio',()=>{
  const listed=[...readFileSync(root+'/sw.js','utf8').matchAll(/^  "([^"]+)"/gm)].map(m=>m[1]).filter(f=>f!=='./')
  for(const file of listed) assert.ok(existsSync(root+'/'+file),file)
  const needed=readdirSync(root+'/assets').filter(f=>!f.endsWith('.txt')).map(f=>'assets/'+f)
  for(const file of needed) assert.ok(listed.includes(file),file)
})
test('los nueve días y los siete pasos se muestran sin errores',async t=>{
  const page=await open(t)
  for(let day=1;day<=9;day++) for(const step of ['inicio','maria','jose','consideracion','gozos','nino','villancicos']){
    await page.evaluate(hash=>{ location.hash=hash },`dia-${day}-${step}`)
    await page.waitForFunction(d=>document.querySelector('#progress').textContent.includes('Día '+d),day)
    assert.ok((await page.textContent('#content')).length>100)
  }
  assert.deepEqual(page.errors,[])
})
test('los enlaces numéricos antiguos conservan su destino',async t=>{
  const page=await open(t,'#dia-3-paso-2')
  assert.equal(await page.textContent('#title'),'La humanidad del Niño Jesús')
})
test('la novena abre sin internet y muestra las lecturas',async t=>{
  const page=await open(t,'',{sw:'allow'})
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  await page.goto(url+'?enlace=whatsapp#dia-9-consideracion')
  assert.equal(await page.textContent('#title'),'El nacimiento del Salvador')
})
test('cambiar el tamaño de la letra o girar el celular no pierde la lectura',async t=>{
  const page=await open(t,'#dia-9-gozos')
  await readTo(page,13)
  for(let i=0;i<3;i++) await page.click('#more')
  assert.equal(await top(page),13)
  await page.setViewportSize({width:844,height:390})
  await page.waitForTimeout(200)
  assert.equal(await top(page),13)
})
test('volver atrás regresa al mismo párrafo',async t=>{
  const page=await open(t,'#dia-9-consideracion')
  await readTo(page,8)
  await page.evaluate(()=>document.querySelector('#days button').click())
  assert.match(await page.textContent('#progress'),/Día 1/)
  await page.goBack()
  assert.match(await page.textContent('#progress'),/Día 9/)
  assert.equal(await top(page),8)
})
test('una pestaña que el celular cerró vuelve al mismo párrafo',async t=>{
  const page=await open(t,'#dia-9-consideracion')
  await readTo(page,8)
  await page.goto('about:blank')
  await page.goto(url+'#dia-9-consideracion')
  await page.waitForTimeout(100)
  assert.equal(await top(page),8)
})
test('al abrir sin enlace se ofrece continuar donde iba',async t=>{
  const page=await open(t,'#dia-9-consideracion')
  await readTo(page,8)
  await page.goto('about:blank')
  await page.goto(url)
  await page.click('#continue')
  assert.equal(await top(page),8)
})
test('la pantalla queda encendida sin tocar nada y se puede apagar',async t=>{
  const page=await open(t,'#dia-9-inicio')
  await page.waitForFunction(()=>locks.length===1)
  await page.click('#awake')
  await page.waitForFunction(()=>locks.length===0)
  await page.reload()
  await page.clock.runFor(1000)
  assert.equal(await page.evaluate(()=>locks.length),0)
})
test('sin lectura por media hora la pantalla se puede apagar, y al tocar vuelve',async t=>{
  const page=await open(t,'#dia-9-inicio')
  await page.waitForFunction(()=>locks.length===1)
  await page.clock.runFor(31*60*1000)
  assert.equal(await page.evaluate(()=>locks.length),0)
  await page.click('#title')
  await page.waitForFunction(()=>locks.length===1)
})
test('una pestaña abierta desde ayer ofrece ir al día de hoy',async t=>{
  const page=await open(t,'#dia-8-villancicos',{now:'2026-12-23T21:00:00-05:00'})
  assert.equal(await page.isVisible('#resume'),false)
  await page.clock.setSystemTime(new Date('2026-12-24T18:30:00-05:00'))
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await page.click('#continue')
  assert.match(await page.textContent('#progress'),/Día 9/)
})
test('un enlace de ayer avisa cuál es el día de hoy',async t=>{
  const page=await open(t,'#dia-8-inicio')
  assert.match(await page.textContent('#continue'),/día 9/)
})
test('al día siguiente no se ofrece volver a los villancicos de ayer',async t=>{
  const page=await open(t,'#dia-8-villancicos',{now:'2026-12-23T21:00:00-05:00'})
  await page.goto('about:blank')
  await page.clock.setSystemTime(new Date('2026-12-24T18:30:00-05:00'))
  await page.goto(url)
  assert.match(await page.textContent('#progress'),/Día 9/)
  assert.equal(await page.isVisible('#resume'),false)
})
for(const [now,day] of [['2026-12-15T20:00:00-05:00',1],['2026-12-16T00:01:00-05:00',1],['2026-12-23T23:59:00-05:00',8],['2026-12-24T00:01:00-05:00',9],['2026-12-25T00:05:00-05:00',9],['2026-12-25T08:00:00-05:00',9],['2026-12-26T00:01:00-05:00',1]])
  test('día inicial: '+now,async t=>{
    const page=await open(t,'',{now})
    assert.match(await page.textContent('#progress'),new RegExp('Día '+day))
  })
test('el modo oscuro sigue al celular hasta que la persona elige',async t=>{
  const page=await open(t,'',{colorScheme:'dark'})
  const dark=()=>page.evaluate(()=>document.body.classList.contains('dark'))
  assert.equal(await dark(),true)
  await page.click('#theme')
  await page.reload()
  assert.equal(await dark(),false)
})
test('el aviso del día de hoy no impide guardar el lugar en otro día',async t=>{
  const page=await open(t,'#dia-8-consideracion')
  assert.equal(await page.isVisible('#resume'),true)
  await readTo(page,5)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.lectura).place.index),5)
})
test('quien reza a medianoche no pierde el lugar aunque el celular cierre la página',async t=>{
  const page=await open(t,'',{now:'2026-12-24T23:55:00-05:00'})
  await readTo(page,2)
  await page.goto('about:blank')
  await page.clock.setSystemTime(new Date('2026-12-25T00:06:00-05:00'))
  await page.goto(url)
  await page.waitForTimeout(100)
  assert.match(await page.textContent('#progress'),/Día 9/)
  assert.equal(await top(page),2)
})
test('un celular viejo entiende el código',()=>{
  // Safari 11.1 y Chrome 66 no conocen «?.», «??» ni replaceAll: la página quedaría sin oraciones.
  for(const file of ['app.js','lecturas.js','canciones.js','sw.js']) assert.doesNotMatch(readFileSync(root+'/'+file,'utf8'),/\?\.[a-zA-Z([]|\?\?|replaceAll/,file)
})
test('la versión de los enlaces y la de la copia sin conexión son la misma',()=>{
  const version=readFileSync(root+'/sw.js','utf8').match(/prefix\+'(\d+)'/)[1]
  const links=[...readFileSync(root+'/index.html','utf8').matchAll(/(?:src|href)="[^"]+\.(?:js|css)([^"]*)"/g)].map(m=>m[1])
  assert.ok(links.length===4)
  for(const link of links) assert.equal(link,'?v='+version)
  for(const file of ['app.js','estilos.css']) assert.ok(readFileSync(root+'/'+file,'utf8').includes('?v='+version),file)
})
test('después de publicar basta abrir una vez para ver la versión nueva',async t=>{
  older=true
  t.after(()=>older=false)
  const context=await browser.newContext()
  t.after(()=>context.close())
  const first=await context.newPage()
  await first.goto(url+'#dia-9-gozos')
  await first.waitForFunction(()=>navigator.serviceWorker.controller)
  assert.match(await first.innerHTML('head'),/app\.js\?v=0"/)
  await first.waitForTimeout(500)
  await first.close()
  older=false
  const page=await context.newPage()
  await page.goto(url+'#dia-9-gozos')
  await page.waitForFunction(()=>document.head.innerHTML.includes('app.js?v=')&&!document.head.innerHTML.includes('app.js?v=0"'),null,{timeout:15000})
  await page.waitForFunction(()=>document.querySelector('#title')?.textContent)
  assert.equal(page.url(),url+'#dia-9-gozos')
})
test('si llega un archivo viejo recién publicado, no se guarda la mezcla',async t=>{
  t.after(()=>{ older=false; late=null })
  for(const file of [/index\.html$/,/app\.js$/,/estilos\.css$/]){
    older=true
    const context=await browser.newContext()
    t.after(()=>context.close())
    const page=await context.newPage()
    await page.goto(url+'#dia-9-inicio')
    await page.waitForFunction(()=>navigator.serviceWorker.controller)
    older=false
    late=file
    await page.reload()
    await page.waitForTimeout(1500)
    const versions=()=>page.evaluate(async()=>[...new Set(await Promise.all(['./','estilos.css','app.js'].map(async f=>(await (await fetch(f)).text()).match(/\?v=(\d+)/)[1])))])
    assert.deepEqual(await versions(),['0'],String(file))
    late=null
    await page.reload()
    await page.waitForTimeout(1500)
    const now=await versions()
    assert.equal(now.length,1)
    assert.notEqual(now[0],'0')
  }
})
