import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {offline,open,root,url} from './apoyo.mjs'

const checkSongs=page=>page.evaluate(()=>{
  const wrong=[], clean=text=>text.replace(/\s+/g,' ').trim()
  songs.forEach(({name,source,verses,chorus,startChorus,video,channel},i)=>{
    $('choose').getAttribute('aria-expanded')==='true'||$('choose').click()
    const button=$('songs').children[i]
    if(button.textContent!==name) wrong.push('botón '+name)
    button.click()
    const expected=(startChorus?[chorus]:[]).concat(...verses.map(v=>chorus?[v,chorus]:[v]))
    const shown=Array.from($('lyrics').querySelectorAll('p')).map(p=>clean(p.textContent))
    if($('songName').textContent!==name) wrong.push('título '+name)
    if(!source||!verses.length||JSON.stringify(shown)!==JSON.stringify(expected.map(clean))) wrong.push('letra '+name)
    if(!clean($('lyrics').innerText).endsWith('Letra: '+source)) wrong.push('fuente '+name)
    if(!$('songs').hidden||document.querySelectorAll('#songs [aria-pressed=true]').length!==1) wrong.push('lista '+name)
    const link=$('video').querySelector('a')
    if(navigator.onLine?!link||link.href!=='https://www.youtube.com/watch?v='+video||!/^[\w-]{11}$/.test(video)||link.target!=='_blank'||link.rel!=='noopener noreferrer'||!$('video').textContent.includes('Canal: '+channel+'.'):
      link||!/Sin conexión\. El video necesita internet/.test($('video').textContent)) wrong.push('video '+name)
  })
  return {wrong,total:songs.length,letras:new Set(songs.map(s=>s.name+s.verses[0])).size,videos:new Set(songs.map(s=>s.video)).size}
})
const complete={wrong:[],total:27,letras:27,videos:27}
test('cada villancico abre su letra completa y su video',async t=>{
  const page=await open(t,'#dia-9-villancicos')
  assert.equal(await page.textContent('#choose'),'27 villancicos con letra y video')
  assert.deepEqual(await checkSongs(page),complete)
  assert.deepEqual(page.errors,[])
})
test('los nueve días terminan en los villancicos con la lista abierta',async t=>{
  const page=await open(t)
  for(let day=1;day<=9;day++){
    await page.evaluate(d=>{ location.hash=`dia-${d}-gozos` },day)
    await page.waitForFunction(d=>document.querySelector('#progress').textContent===`Día ${d}  ·  Paso 6 de 7`,day)
    await page.click('#next')
    assert.equal(await page.textContent('#progress'),`Día ${day}  ·  Paso 7 de 7`)
    assert.equal(await page.locator('#songs button:visible').count(),27)
    await page.click(`#songs button:nth-child(${day*3})`)
    assert.equal(await page.textContent('#songName'),await page.evaluate(i=>songs[i].name,day*3-1))
    assert.equal(await page.locator('#video a').count(),1)
  }
})
test('se elige otro villancico sin perderse y se sigue con el próximo',async t=>{
  const page=await open(t,'#dia-9-villancicos')
  const underBar=id=>page.evaluate(id=>Math.abs(document.querySelector(id).getBoundingClientRect().top-document.querySelector('.tools').getBoundingClientRect().bottom-8)<3,id)
  await page.click('#songs button:nth-child(26)')
  assert.equal(await page.textContent('#songName'),'Niño Dios, de amor herido')
  assert.ok(await underBar('#songName'))
  await page.click('#following')
  assert.equal(await page.textContent('#songName'),'A un niño llorando al hielo')
  assert.ok(await underBar('#songName'))
  await page.click('#following')
  assert.equal(await page.textContent('#songName'),'Noche de paz')
  await page.click('#other')
  assert.equal(await page.locator('#songs button:visible').count(),27)
  assert.ok(await underBar('#choose'))
})
test('al volver a abrir sigue el mismo villancico; si se guardó con la lista anterior, se elige de nuevo',async t=>{
  const page=await open(t,'#dia-9-villancicos')
  await page.click('#songs button:nth-child(17)')
  await page.goto('about:blank')
  await page.goto(url+'#dia-9-villancicos')
  assert.equal(await page.textContent('#songName'),'Aquel rosal lejano')
  assert.equal(await page.isVisible('#songs'),false)
  for(const song of [0,2,24]){
    await page.goto(url+'LICENSE')
    await page.evaluate(song=>localStorage.setItem('lectura',JSON.stringify({hash:'#dia-9-villancicos',y:0,place:null,song,karaoke:true})),song)
    await page.goto(url+'#dia-9-villancicos')
    assert.equal(await page.isVisible('#songs'),true)
    assert.equal(await page.textContent('#songName'),'Noche de paz')
  }
  assert.deepEqual(page.errors,[])
})
test('no se pide nada a otros sitios hasta tocar un video, que se abre aparte',async t=>{
  for(const viewport of [{width:390,height:844},{width:1366,height:850}]){
    const page=await open(t,'#dia-9-inicio',{viewport})
    const asked=[]
    page.context().on('request',request=>request.url().startsWith(url)||asked.push(request.url()))
    await page.click('#music')
    await checkSongs(page)
    await page.evaluate(()=>fetch('LICENSE'))
    assert.deepEqual(asked,[])
    assert.equal(await page.locator('iframe,audio,video,embed,object').count(),0)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    const [other]=await Promise.all([page.context().waitForEvent('page'),page.click('#video a')])
    await other.waitForLoadState()
    assert.equal(other.url(),'https://www.youtube.com/watch?v=tAAGYnklL7I')
    assert.equal(await page.textContent('#songName'),'A un niño llorando al hielo')
  }
})
test('al perder o recuperar internet cambia el aviso del video y la letra sigue',async t=>{
  const page=await open(t,'#dia-9-villancicos')
  await page.click('#songs button:nth-child(2)')
  await page.context().setOffline(true)
  await page.waitForFunction(()=>/Sin conexión/.test($('video').textContent))
  assert.equal(await page.locator('#video a').count(),0)
  assert.match(await page.innerText('#lyrics'),/A la nanita nana/)
  await page.context().setOffline(false)
  await page.waitForFunction(()=>$('video').querySelector('a'))
})
test('las letras de todos los villancicos abren sin internet',offline,async t=>{
  const page=await open(t,'',{sw:'allow'})
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  await page.goto(url+'?enlace=whatsapp#dia-1-villancicos')
  assert.deepEqual(await checkSongs(page),complete)
})
test('cada villancico tiene documentados la fuente de su letra y su video',()=>{
  const listed=[...readFileSync(root+'/canciones.js','utf8').matchAll(/^    name: '([^']+)', video: '([^']+)'/gm)].map(m=>m[1]+' '+m[2])
  const rows=readFileSync(root+'/FUENTES.md','utf8').split('\n').map(line=>line.match(/^\| ([^|]+) \|.*youtube\.com\/watch\?v=([\w-]{11})\)/)).filter(Boolean).map(m=>m[1]+' '+m[2])
  assert.equal(listed.length,27)
  assert.deepEqual(rows.sort(),listed.sort())
})
