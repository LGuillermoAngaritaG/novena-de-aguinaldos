// npm i --no-save playwright && npx playwright install chromium && node --test
import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {extname,resolve} from 'node:path'
import {chromium} from 'playwright'

const root=resolve(process.env.SITIO||'.')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'}
const serve=()=>createServer((request,response)=>{
  let path=new URL(request.url,'http://x').pathname
  if(path.endsWith('/')) path+='index.html'
  if(!existsSync(root+path)) return response.writeHead(404).end()
  response.writeHead(200,{'content-type':types[extname(path)]||'text/plain'}).end(readFileSync(root+path))
})
let browser, server, url
before(async()=>{
  server=serve()
  await new Promise(done=>server.listen(0,done))
  url=`http://localhost:${server.address().port}/`
  browser=await chromium.launch()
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
