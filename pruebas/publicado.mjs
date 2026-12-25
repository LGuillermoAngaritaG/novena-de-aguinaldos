import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {connect} from 'node:net'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import * as playwright from 'playwright'

const url=process.argv[2]||'https://lguillermoangaritag.github.io/novena-de-aguinaldos/'
const evidence=mkdtempSync(join(tmpdir(),'mi-novena-'))
const worker=readFileSync('sw.js','utf8')
const version=worker.match(/prefix\+'(\d+)'/)[1]
const files=[...worker.matchAll(/^ {2}"([^"]+)"/gm)].map(([,file])=>file).filter(file=>file!=='./').concat('sw.js')
const order=['inicio','consideracion','maria','jose','nino','gozos','villancicos']
const devices={celular:{viewport:{width:390,height:844},hasTouch:true},escritorio:{viewport:{width:1366,height:850}}}

async function sameFiles(){
  const different=await Promise.all(files.map(async file=>{
    const response=await fetch(url+file,{cache:'no-store'})
    return response.ok&&Buffer.from(await response.arrayBuffer()).equals(readFileSync(file))?null:file
  }))
  assert.deepEqual(different.filter(Boolean),[],'archivos publicados distintos de los de esta carpeta')
}
async function internetThatCanBeCut(){
  const open=new Set()
  const server=createServer((request,response)=>response.writeHead(502).end())
  server.on('connect',(request,client)=>{
    const [host,port]=request.url.split(':')
    const site=connect(port,host,()=>{ client.write('HTTP/1.1 200 OK\r\n\r\n'); site.pipe(client).pipe(site) })
    for(const socket of [client,site]) open.add(socket.on('error',()=>socket.destroy()))
  })
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  return {
    proxy:{server:`http://127.0.0.1:${server.address().port}`},
    cut(){ server.close(); for(const socket of open) socket.destroy() }
  }
}
const imageLoaded=page=>page.waitForFunction(()=>{
  const image=[$('side'),$('scene')].find(element=>element.offsetWidth)
  image.scrollIntoView()
  return image.complete&&image.naturalWidth&&image.currentSrc===image.src
})
const songsShown=page=>page.evaluate(()=>songs.filter(({verses,video},i)=>{
  chooseSong(i)
  const link=$('video').querySelector('a')
  return verses.every(verse=>$('lyrics').textContent.includes(verse))&&(!link||link.href.endsWith(video))
}).length)

async function visit(engine,device){
  const internet=await internetThatCanBeCut()
  const browser=await playwright[engine].launch({proxy:internet.proxy})
  const page=await(await browser.newContext({locale:'es-CO',...devices[device]})).newPage()
  const problems=[]
  page.on('pageerror',error=>problems.push(error.message))
  page.on('request',request=>request.url().startsWith(url)||problems.push('pidió '+request.url()))
  await page.goto(url+'#dia-9-inicio')
  assert.match(await page.getAttribute('script[src^="app.js"]','src'),new RegExp(`v=${version}$`))
  for(const [i,step] of order.entries()){
    if(i) await page.click('#next')
    assert.equal(await page.textContent('#progress'),`Día 9  ·  Paso ${i+1} de 7`)
    assert.ok(page.url().endsWith(step))
    await imageLoaded(page)
    await page.screenshot({path:join(evidence,`${engine}-${device}-${i+1}-${step}.png`),fullPage:true})
  }
  const total=await page.evaluate(()=>songs.length)
  assert.equal(await songsShown(page),total)
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  internet.cut()
  await assert.rejects(page.evaluate(()=>fetch('LICENSE?'+Date.now())),'la red sigue abierta')
  await page.goto(url+'?sin-internet#dia-4-villancicos')
  assert.equal(await songsShown(page),total)
  await imageLoaded(page)
  assert.deepEqual(problems,[])
  await browser.close()
  console.log(`${engine} en ${device}: 7 pasos, ${total} villancicos y uso sin internet`)
}

await sameFiles()
console.log(`${files.length} archivos publicados iguales a los de esta carpeta, versión ${version}`)
for(const device of Object.keys(devices)) await Promise.all(['chromium','webkit','firefox'].map(engine=>visit(engine,device)))
console.log('Imágenes en '+evidence)
