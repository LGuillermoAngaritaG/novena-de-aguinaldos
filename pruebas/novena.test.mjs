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
  for(let day=1;day<=9;day++) for(const step of ['inicio','consideracion','jose','maria','nino','gozos','villancicos']){
    await page.evaluate(hash=>{ location.hash=hash },`dia-${day}-${step}`)
    await page.waitForFunction(d=>document.querySelector('#progress').textContent.includes('Día '+d),day)
    assert.ok((await page.textContent('#content')).length>100)
  }
  assert.deepEqual(page.errors,[])
})
// Una página por día: Safari no deja cambiar de paso más de unas decenas de veces en pocos segundos.
for(let day=1;day<=9;day++) test('el orden de la familia, con sus cierres y sin repetir: día '+day,async t=>{
  const page=await open(t,`#dia-${day}-inicio`)
  const count=(text,part)=>text.split(part).length-1
  const closing=/Rezar un Padrenuestro, un Avemaría y un Gloria\.\s*Padre nuestro, que estás[^]*Amén\.\s*Dios te salve, María[^]*Amén\.\s*Gloria al Padre, y al Hijo, y al Espíritu Santo\.[^]*Amén\./
  const theme=await page.evaluate(d=>lecturas.dias[d-1].titulo,day)
  const titles=['Oración para todos los días','Lectura · Consideración del día '+theme,'Oración a San José','Oración a la Virgen María','Oración al Niño Jesús','Gozos navideños','Villancicos']
  for(let step=1;step<=7;step++){
    assert.equal(await page.textContent('#progress'),`Día ${day}  ·  Paso ${step} de 7`)
    assert.equal(await page.textContent('#title'),titles[step-1])
    const text=await page.innerText('#content')
    const prayers=[count(text,'Padre nuestro, que'),count(text,'Dios te salve, María'),count(text,'Gloria al Padre, y al Hijo')]
    assert.deepEqual(prayers,[1,3,5].includes(step)?[1,1,1]:step===4?[0,1,0]:[0,0,0])
    if([1,3,5].includes(step)) assert.match(text,closing)
    if(step===4) assert.match(text,/Rezar tres veces el Avemaría/)
    assert.equal(count(text,'por quién o por qué ofrece la novena de hoy'),step===1?1:0)
    if(step===1) assert.match(text,/^Todos · Intención\s+Antes de empezar, cada persona dice en voz alta/)
    assert.equal(await page.locator('main :is(input,textarea,[contenteditable])').count(),0)
    if(step<7) await page.click('#next')
  }
  for(let step=6;step>=1;step--){
    await page.click('#prev')
    assert.equal(await page.textContent('#progress'),`Día ${day}  ·  Paso ${step} de 7`)
  }
  assert.equal(await page.locator('#prev').count(),0)
  assert.deepEqual(page.errors,[])
})
test('cada día empieza por la intención aunque se cambie desde la consideración',async t=>{
  const page=await open(t,'#dia-8-consideracion')
  await page.click('#days button:nth-child(9)')
  assert.equal(await page.textContent('#progress'),'Día 9  ·  Paso 1 de 7')
  assert.match(await page.innerText('#content'),/^Todos · Intención/)
})
test('al terminar un día sigue el próximo, y el día 9 no vuelve al día 1',async t=>{
  const page=await open(t,'#dia-8-villancicos')
  await page.click('#next')
  assert.equal(await page.textContent('#progress'),'Día 9  ·  Paso 1 de 7')
  await page.evaluate(()=>{ location.hash='dia-9-villancicos' })
  await page.waitForFunction(()=>document.querySelector('#progress').textContent.includes('Paso 7'))
  await page.click('#next')
  assert.equal(await page.textContent('#progress'),'Día 9  ·  Paso 1 de 7')
  await page.goto('about:blank')
  await page.goto(url)
  assert.match(await page.textContent('#progress'),/Día 9/)
  assert.equal(await page.isVisible('#resume'),false)
})
test('una lectura guardada con el orden anterior abre la misma oración',async t=>{
  const page=await open(t,'#dia-9-inicio')
  for(const [slug,name,step] of [['maria','Oración a la Virgen María',4],['jose','Oración a San José',3],['consideracion','Consideración del día',2],['nino','Oración al Niño Jesús',5]]){
    await page.goto('about:blank')
    await page.goto(url+'LICENSE')
    await page.evaluate(slug=>localStorage.setItem('lectura',JSON.stringify({hash:'#dia-9-'+slug,y:0,place:null,song:0,karaoke:false})),slug)
    await page.goto(url)
    assert.equal(await page.textContent('#continue'),'Continuar · Día 9 · '+name)
    await page.click('#continue')
    assert.equal(await page.textContent('#progress'),`Día 9  ·  Paso ${step} de 7`)
  }
})
// Lo que se lee en pantalla frente a lo que hay en canciones.js, canción por canción.
const checkSongs=page=>page.evaluate(()=>{
  const wrong=[], clean=text=>text.replace(/\s+/g,' ').trim()
  songs.forEach(({name,source,verses,chorus,startChorus},i)=>{
    $('choose').getAttribute('aria-expanded')==='true'||$('choose').click()
    if(!verses) return
    const button=$('songs').children[i]
    if(button.textContent!==name) wrong.push('botón '+name)
    button.click()
    const expected=(startChorus?[chorus]:[]).concat(...verses.map(v=>chorus?[v,chorus]:[v]))
    const shown=Array.from($('lyrics').querySelectorAll('p')).map(p=>clean(p.textContent))
    if($('songName').textContent!==name) wrong.push('título '+name)
    if(!source||verses.length<3||JSON.stringify(shown)!==JSON.stringify(expected.map(clean))) wrong.push('letra '+name)
    if(!clean($('lyrics').innerText).endsWith('Letra: '+source)) wrong.push('fuente '+name)
    if(!$('songs').hidden||document.querySelectorAll('#songs [aria-pressed=true]').length!==1) wrong.push('lista '+name)
  })
  const complete=songs.filter(s=>s.verses)
  return {wrong,total:complete.length,distinct:new Set(complete.map(s=>s.name+s.verses[0])).size}
})
test('cada villancico con letra abre la suya',async t=>{
  const page=await open(t,'#dia-9-villancicos')
  assert.deepEqual(await checkSongs(page),{wrong:[],total:20,distinct:20})
  assert.deepEqual(page.errors,[])
})
test('los nueve días terminan en los villancicos con la lista abierta',async t=>{
  const page=await open(t)
  for(let day=1;day<=9;day++){
    await page.evaluate(d=>{ location.hash=`dia-${d}-gozos` },day)
    await page.waitForFunction(d=>document.querySelector('#progress').textContent===`Día ${d}  ·  Paso 6 de 7`,day)
    await page.click('#next')
    assert.equal(await page.textContent('#progress'),`Día ${day}  ·  Paso 7 de 7`)
    assert.equal(await page.locator('#songs button:visible').count(),25)
    await page.click('#songs button:nth-child(13)')
    assert.match(await page.innerText('#lyrics'),/Una pandereta suena,/)
  }
})
test('se elige otro villancico sin perderse y se sigue con el próximo',async t=>{
  const page=await open(t,'#dia-9-villancicos')
  const underBar=id=>page.evaluate(id=>Math.abs(document.querySelector(id).getBoundingClientRect().top-document.querySelector('.tools').getBoundingClientRect().bottom-8)<3,id)
  await page.click('#songs button:nth-child(24)')
  assert.equal(await page.textContent('#songName'),'Aquel rosal lejano')
  assert.ok(await underBar('#songName'))
  assert.equal(await page.isVisible('#player'),false)
  assert.equal(await page.isVisible('#modes'),false)
  await page.click('#following')
  assert.equal(await page.textContent('#songName'),'Suenen dulces himnos')
  assert.ok(await underBar('#songName'))
  await page.click('#following')
  assert.equal(await page.textContent('#songName'),'Noche de paz')
  assert.equal(await page.locator('#player iframe').count(),1)
  await page.click('#other')
  assert.equal(await page.locator('#songs button:visible').count(),25)
  assert.ok(await underBar('#choose'))
})
test('al volver a abrir sigue el mismo villancico, también si se guardó antes de ampliar la lista',async t=>{
  const page=await open(t,'#dia-9-villancicos')
  await page.click('#songs button:nth-child(17)')
  await page.goto('about:blank')
  await page.goto(url+'#dia-9-villancicos')
  assert.equal(await page.textContent('#songName'),'La predicción de la gitana')
  assert.equal(await page.isVisible('#songs'),false)
  for(const [song,name] of [[0,'Noche de paz'],[1,'Tutaina'],[2,'Mi burrito sabanero'],[3,'Campana sobre campana'],[4,'Los peces en el río']]){
    await page.goto(url+'LICENSE')
    await page.evaluate(song=>localStorage.setItem('lectura',JSON.stringify({hash:'#dia-9-villancicos',y:0,place:null,song,karaoke:true})),song)
    await page.goto(url+'#dia-9-villancicos')
    assert.equal(await page.textContent('#songName'),name)
  }
})
test('Mi burrito sabanero está en la lista, sin letra, reproductor ni pedidos a YouTube',async t=>{
  for(const viewport of [{width:390,height:844},{width:1366,height:850}]){
    const page=await open(t,'#dia-9-villancicos',{viewport})
    assert.equal(await page.textContent('#choose'),'25 villancicos · 20 con letra')
    const asked=[]
    page.on('request',request=>request.url().startsWith(url)||asked.push(request.url()))
    await page.click('#songs button:has-text("Mi burrito sabanero")')
    assert.equal(await page.textContent('#songName'),'Mi burrito sabanero')
    await page.waitForTimeout(300)
    assert.deepEqual(asked,[])
    assert.equal(await page.locator('iframe,audio,video').count(),0)
    assert.equal(await page.isVisible('#modes'),false)
    const link=page.locator('#lyrics a')
    assert.equal(await link.getAttribute('href'),'https://www.youtube.com/watch?v=rL8mjg3bScA')
    assert.equal(await link.getAttribute('target'),'_blank')
    assert.match(await page.innerText('#lyrics'),/^Para cantar en familia, de memoria\.\s+Abrir en YouTube[^]*sitio externo/)
    assert.doesNotMatch(await page.innerText('#lyrics'),/Estrofa|Coro/)
  }
})
test('los villancicos sin letra lo dicen en la lista y no copian ninguna',async t=>{
  const page=await open(t,'#dia-9-villancicos')
  const without=await page.evaluate(()=>songs.map(({name,verses},i)=>{
    const label=$('songs').children[i].textContent
    if(verses) return ''
    chooseSong(i)
    return label+' | '+$('lyrics').querySelectorAll('blockquote').length+' | '+$('player').querySelectorAll('iframe').length+' | '+/Estrofa|Coro/.test($('lyrics').textContent)
  }).filter(Boolean))
  assert.deepEqual(without,[
    'TutainaSin letra · en video | 0 | 1 | false',
    'Mi burrito sabaneroSin letra · enlace externo | 0 | 0 | false',
    'Campana sobre campanaSin letra · en video | 0 | 1 | false',
    'Los peces en el ríoSin letra · en video | 0 | 1 | false',
    'Vamos, pastores, vamosSin letra | 0 | 0 | false'])
})
test('las letras de todos los villancicos abren sin internet',async t=>{
  const page=await open(t,'',{sw:'allow'})
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  await page.goto(url+'?enlace=whatsapp#dia-1-villancicos')
  assert.deepEqual(await checkSongs(page),{wrong:[],total:20,distinct:20})
})
test('cada villancico tiene su fuente documentada',()=>{
  const names=[...readFileSync(root+'/canciones.js','utf8').matchAll(/^    name: '([^']+)'(?!,\n    link:)/gm)].map(m=>m[1])
  const rows=readFileSync(root+'/FUENTES.md','utf8').split('\n').filter(line=>line.startsWith('| ')&&!/^\| (Villancico|---)/.test(line)).map(line=>line.split(' | ')[0].slice(2))
  assert.equal(names.length,24)
  assert.deepEqual(rows.sort(),names.sort())
})
test('los enlaces numéricos antiguos conservan su destino',async t=>{
  const page=await open(t,'#dia-3-paso-2')
  assert.match(await page.textContent('#title'),/La humanidad del Niño Jesús$/)
})
const pictures=['inicio','consideracion','jose','maria','nino','gozos','villancicos']
// La imagen que se ve de las dos, ya cargada, y si queda después de los botones.
const picture=async page=>{
  const seen=page.locator('#side:visible,#scene:visible')
  const count=await seen.count()
  await seen.first().scrollIntoViewIfNeeded()
  const image=await seen.first().elementHandle()
  await page.waitForFunction(e=>e.complete&&e.naturalWidth>0&&e.currentSrc===e.src,image)
  return image.evaluate((e,count)=>({count,id:e.id,file:e.src.split('/').pop(),after:e.getBoundingClientRect().top>=$('actions').getBoundingClientRect().bottom,alt:e.alt}),count)
}
for(const [device,viewport,id] of [['celular',{width:390,height:844},'scene'],['escritorio',{width:1366,height:850},'side'],['portátil bajo',{width:1280,height:640},'scene']])
  test('cada paso tiene su ilustración sin repetirla: '+device,async t=>{
    const page=await open(t,'#dia-5-inicio',{viewport})
    for(const [i,key] of pictures.entries()){
      if(i) await page.click('#next')
      assert.deepEqual(await picture(page),{count:1,id,file:`paso-${key}.webp`,after:id==='scene',alt:''})
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  })
test('al abrir en un celular, la oración empieza en la primera pantalla',async t=>{
  // Altos con las barras del navegador a la vista: Android bajo, iPhone SE, iPhone 12 a 15 y Pixel.
  for(const viewport of [{width:360,height:560},{width:375,height:553},{width:390,height:664},{width:412,height:732}]){
    const page=await open(t,'',{viewport})
    const bottom=await page.evaluate(()=>{
      const range=document.createRange()
      range.selectNode(document.querySelector('#content blockquote').childNodes[1])
      return range.getClientRects()[0].bottom
    })
    assert.ok(bottom<=viewport.height,`${viewport.width}x${viewport.height}: ${bottom}`)
  }
})
test('las ilustraciones se ven sin internet',async t=>{
  const page=await open(t,'',{sw:'allow'})
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  for(const key of pictures){
    await page.goto(url+'?enlace=whatsapp#dia-2-'+key)
    assert.equal((await picture(page)).file,`paso-${key}.webp`)
  }
  assert.ok(await page.evaluate(()=>$('manger').naturalWidth)>0)
})
test('la novena abre sin internet y muestra las lecturas',async t=>{
  const page=await open(t,'',{sw:'allow'})
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  await page.goto(url+'?enlace=whatsapp#dia-9-consideracion')
  assert.match(await page.textContent('#title'),/El nacimiento del Salvador$/)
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
for(const last of ['nino','gozos','villancicos']) test('al día siguiente no se ofrece volver a la novena ya rezada: '+last,async t=>{
  const page=await open(t,'#dia-8-'+last,{now:'2026-12-23T21:00:00-05:00'})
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
