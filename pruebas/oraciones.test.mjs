import {test} from 'node:test'
import assert from 'node:assert/strict'
import {offline,open,url} from './apoyo.mjs'

test('los nueve días y los siete pasos se muestran sin errores',async t=>{
  const page=await open(t)
  for(let day=1;day<=9;day++) for(const step of ['inicio','consideracion','maria','jose','nino','gozos','villancicos']){
    await page.evaluate(hash=>{ location.hash=hash },`dia-${day}-${step}`)
    await page.waitForFunction(d=>document.querySelector('#progress').textContent.includes('Día '+d),day)
    assert.ok((await page.textContent('#content')).length>100)
  }
  assert.deepEqual(page.errors,[])
})
for(let day=1;day<=9;day++) test('el orden de la familia, con sus cierres y sin repetir: día '+day,async t=>{
  const page=await open(t,`#dia-${day}-inicio`)
  const count=(text,part)=>text.split(part).length-1
  const closing=/Rezar un Padrenuestro, un Avemaría y un Gloria\.\s*Padre nuestro, que estás[^]*Amén\.\s*Dios te salve, María[^]*Amén\.\s*Gloria al Padre, y al Hijo, y al Espíritu Santo\.[^]*Amén\./
  const theme=await page.evaluate(d=>lecturas.dias[d-1].titulo,day)
  const titles=['Oración para todos los días','Lectura · Consideración del día '+theme,'Oración a la Virgen María','Oración a San José','Oración al Niño Jesús','Gozos navideños','Villancicos']
  for(let step=1;step<=7;step++){
    assert.equal(await page.textContent('#progress'),`Día ${day}  ·  Paso ${step} de 7`)
    assert.equal(await page.textContent('#title'),titles[step-1])
    const text=await page.innerText('#content')
    const prayers=[count(text,'Padre nuestro, que'),count(text,'Dios te salve, María'),count(text,'Gloria al Padre, y al Hijo')]
    assert.deepEqual(prayers,[1,4,5].includes(step)?[1,1,1]:step===3?[0,1,0]:[0,0,0])
    if([1,4,5].includes(step)) assert.match(text,closing)
    if(step===3) assert.match(text,/Rezar tres veces el Avemaría/)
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
  for(const [slug,name,step] of [['maria','Oración a la Virgen María',3],['jose','Oración a San José',4],['consideracion','Consideración del día',2],['nino','Oración al Niño Jesús',5]]){
    await page.goto('about:blank')
    await page.goto(url+'LICENSE')
    await page.evaluate(slug=>localStorage.setItem('lectura',JSON.stringify({hash:'#dia-9-'+slug,y:0,place:null,song:0,karaoke:false})),slug)
    await page.goto(url)
    assert.equal(await page.textContent('#continue'),'Continuar · Día 9 · '+name)
    await page.click('#continue')
    assert.equal(await page.textContent('#progress'),`Día 9  ·  Paso ${step} de 7`)
  }
})
test('un texto ajeno se muestra como texto y nunca como HTML',async t=>{
  const page=await open(t)
  await page.evaluate(()=>fill('notice',html`<b>${'<img src=x onerror="window.broken=true">'}</b>${['<i>',1]}`))
  assert.equal(await page.textContent('#notice'),'<img src=x onerror="window.broken=true"><i>1')
  assert.deepEqual(await page.evaluate(()=>[document.querySelectorAll('#notice *').length,window.broken]),[1,undefined])
  assert.match(await page.evaluate(()=>{ try{ fill('notice','<b>suelto</b>') }catch(error){ return error.message } }),/solo recibe html/)
})
test('los enlaces numéricos antiguos conservan su destino',async t=>{
  for(const [number,title] of [[1,/^Oración para todos los días$/],[2,/La humanidad del Niño Jesús$/],[3,/^Oración a la Virgen María$/],[4,/^Oración a San José$/],[5,/^Oración al Niño Jesús$/],[6,/^Gozos navideños$/],[7,/^Villancicos$/]]){
    const page=await open(t,'#dia-3-paso-'+number)
    assert.match(await page.textContent('#title'),title)
  }
})
for(const [now,day] of [['2026-12-15T20:00:00-05:00',1],['2026-12-16T00:01:00-05:00',1],['2026-12-23T23:59:00-05:00',8],['2026-12-24T00:01:00-05:00',9],['2026-12-25T00:05:00-05:00',9],['2026-12-25T08:00:00-05:00',9],['2026-12-26T00:01:00-05:00',1]])
  test('día inicial: '+now,async t=>{
    const page=await open(t,'',{now})
    assert.match(await page.textContent('#progress'),new RegExp('Día '+day))
  })
const pictures=['inicio','consideracion','maria','jose','nino','gozos','villancicos']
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
test('las ilustraciones se ven sin internet',offline,async t=>{
  const page=await open(t,'',{sw:'allow'})
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  for(const key of pictures){
    await page.goto(url+'?enlace=whatsapp#dia-2-'+key)
    assert.equal((await picture(page)).file,`paso-${key}.webp`)
  }
  assert.ok(await page.evaluate(()=>$('manger').naturalWidth)>0)
})
