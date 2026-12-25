document.documentElement.dataset.version='?v=14'
const steps = [
  ['inicio','Oración para todos los días'],
  ['consideracion','Consideración del día'],
  ['maria','Oración a la Virgen María'],
  ['jose','Oración a San José'],
  ['nino','Oración al Niño Jesús'],
  ['gozos','Gozos navideños'],
  ['villancicos','Villancicos']
]
const lastPrayer = steps.findIndex(([slug])=>slug==='nino')
const oldSteps = ['inicio','consideracion','maria','jose','nino','gozos','villancicos']
const bogota = () => new Intl.DateTimeFormat('en-US',{timeZone:'America/Bogota',month:'numeric',day:'numeric'}).format().split('/').map(Number)
function novenaDay(){
  const [month,date] = bogota()
  return month===12 && date>=16 && date<=24 ? date-15 : 0
}
let current = novenaDay()
const today = () => current || (bogota().join()==='12,25' ? 9 : 1)
let day, step, song=0
const savedReading=()=>optional(()=>JSON.parse(setting('lectura')))
function readingPlace(){
  const top=document.querySelector('.tools').getBoundingClientRect().bottom
  const blocks=Array.from($('content').children)
  const index=blocks.findIndex(block=>block.getBoundingClientRect().bottom>top)
  if(index<0) return null
  const box=blocks[index].getBoundingClientRect()
  return box.top>top&&index===0?null:{index,part:(top-box.top)/box.height}
}
function returnTo(place){
  const block=$('content').children[place.index]
  if(!block) return
  const box=block.getBoundingClientRect()
  const top=document.querySelector('.tools').offsetHeight
  scrollTo(0,scrollY+box.top+place.part*box.height-top)
}
let place=null
const sideways=()=>innerWidth>innerHeight
let width=innerWidth, wasSideways=sideways()
function resize(size){
  size=Math.min(38,Math.max(16,size))
  const before=$('content').children.length?readingPlace():null
  $('content').style.fontSize=size+'px'
  if(before) returnTo(before)
  $('less').disabled=size<=16
  $('more').disabled=size>=38
  setting('letra',size)
}
resize(Number(setting('letra'))||22)
$('less').onclick=()=>resize(parseInt($('content').style.fontSize)-2)
$('more').onclick=()=>resize(parseInt($('content').style.fontSize)+2)
const dark=()=>document.body.classList.contains('dark')
$('theme').setAttribute('aria-pressed',dark())
$('theme').onclick=()=>{
  $('theme').setAttribute('aria-pressed',document.body.classList.toggle('dark'))
  setting('tema',dark()?'oscuro':'claro')
}
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('close').onclick=()=>document.querySelector('dialog').close()
$('toggle').onclick=()=>$('toggle').setAttribute('aria-expanded',$('toggle').getAttribute('aria-expanded')!=='true')

function route(hash){
  if(typeof hash!=="string") return null
  const m=hash.match(/^#dia-([1-9])-(?:paso-([1-7])|([a-z]+))$/)
  if(!m) return null
  const key=m[2]?oldSteps[m[2]-1]:m[3]
  const index=steps.findIndex(([slug])=>slug===key)
  return index<0?null:{day:+m[1],step:index}
}
const link=(d,s)=>'#dia-'+d+'-'+steps[s][0]
const position=()=>({hash:link(day,step),y:scrollY,place:readingPlace(),song:songs[song].name})
function save(){
  const turning=sideways()!==wasSideways
  if(turning) return
  const mark=position()
  place=mark.place
  optional(()=>history.replaceState({...history.state,mark},''))
  if(!unanswered) setting('lectura',JSON.stringify(mark))
}
let unanswered=false
window.addEventListener('scroll',later(300,save))
window.addEventListener('resize',()=>{
  wasSideways=sideways()
  if(innerWidth===width) return
  width=innerWidth
  if(place) returnTo(place)
})
window.addEventListener('pagehide',save)
function go(d,s,back=null){
  save()
  history.pushState({back},'',link(d,s))
  render()
}
function restore(mark){
  if(!route(mark&&mark.hash)) return
  history.pushState(null,'',mark.hash)
  render(false,mark)
}
$('sing').onclick=$('music').onclick=()=>{
  if(step===6) $('reader').scrollIntoView()
  else go(day,6,position())
}
function offerResume(){
  const mark=savedReading()
  const target=route(mark&&mark.hash)
  if(!target) return
  if(target.day===today() && target.step===0) return mark.y&&goTo(mark)
  if(target.day<today() && target.step>=lastPrayer) return
  offer('Continuar · Día '+target.day+' · '+steps[target.step][1],()=>restore(mark))
  unanswered=true
}
function offer(text,action){
  $('resume').hidden=false
  $('continue').textContent=text
  $('continue').onclick=action
  $('dismiss').onclick=()=>{ $('resume').hidden=true; unanswered=false; save() }
}
function offerToday(){
  if(!current || day===current) return
  offer('Hoy es '+(current+15)+' de diciembre · Ir al día '+current,()=>go(current,0))
}

function goTo(mark){
  const move=()=>mark.place?returnTo(mark.place):scrollTo(0,mark.y)
  move()
  document.fonts.ready.then(move)
}

const paragraphs=t=>t.replace(/\n\nAmén\./g, ' Amén.').split('\n\n').map(p=>html`<p>${p}</p>`)
const offering=html`<blockquote><small>Todos · Intención</small>Antes de empezar, cada persona dice en voz alta por quién o por qué ofrece la novena de hoy.</blockquote>`
const cross=html`<blockquote><small>Todos · Señal de la cruz</small>En el nombre del Padre, del Hijo y del Espíritu Santo. Amén.</blockquote>`
const petition=html`<blockquote>Presenta en silencio la gracia que más necesitas.</blockquote>`
function reading(key){
  const {dias,oraciones,cierre,gozos}=lecturas
  if(key==='consideracion') return html`${paragraphs(dias[day-1].texto)}<small>Guarden un momento de silencio y compartan su reflexión.</small>`
  if(key==='gozos'){
    const response=html`<blockquote><small>Todos · Estribillo</small>Dulce Jesús mío, mi Niño adorado,\n¡ven a nuestras almas! ¡Ven, no tardes tanto!</blockquote>`
    return html`${response}${gozos.map((g,i)=>html`<small>Guía · ${i+1} de ${gozos.length}</small><p>${g}</p>${i<gozos.length-1?response:''}`)}`
  }
  if(key==='villancicos') return html`
    ${history.state&&history.state.back?html`<button id="back">← Volver a la lectura</button>`:''}
    <button id="choose" aria-controls="songs"><i style="--i:url(assets/music-2.svg)"></i>${songs.length} villancicos con letra y video<i style="--i:url(assets/chevron-down.svg)"></i></button>
    <div id="songs">${songs.map(({name})=>html`<button>${name}</button>`)}</div>
    <h3 id="songName" tabindex="-1"></h3>
    <div id="video"></div><div id="lyrics"></div>
    <div id="another"><button id="other">Elegir otro</button><button id="following"></button></div>`
  const [text,end=cierre]=oraciones[{inicio:0,maria:1,jose:2,nino:3}[key]]
  const [note,...rest]=end.split('\n\n')
  const closing=paragraphs(rest.join(' ').replace(/Amén\. /g,'Amén.\n\n'))
  return html`${key==='inicio'?[offering,cross]:key==='nino'?petition:''}${paragraphs(text)}<blockquote><small>${note}</small>${closing}</blockquote>${key==='nino'?cross:''}`
}
function showSong(index){
  song=index
  const {name,source,verses,chorus,startChorus}=songs[song]
  $('songName').textContent=name
  Array.from($('songs').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===song))
  $('following').textContent='Siguiente: '+songs[(song+1)%songs.length].name
  showVideo()
  const refrain=chorus?html`<blockquote><small>Coro</small><p>${chorus}</p></blockquote>`:''
  fill('lyrics',html`${startChorus?refrain:''}${verses.map((v,i)=>html`<small>Estrofa ${i+1}</small><p>${v}</p>${refrain}`)}<small class="note">Letra: ${source}</small>`)
  save()
}
function showVideo(){
  const {video,channel,note='La grabación puede variar.'}=songs[song]
  fill('video',navigator.onLine?
    html`<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=${video}">Ver el video en YouTube ↗</a><small class="note">Canal: ${channel}. Se abre en otra pestaña y necesita internet. ${note}</small>`:
    html`<small class="note">Sin conexión. El video necesita internet; la letra completa está aquí.</small>`)
}
function showList(open){
  $('choose').setAttribute('aria-expanded',open)
  $('songs').hidden=!open
}
function showUnderBar(element){
  scrollTo(0,scrollY+element.getBoundingClientRect().top-document.querySelector('.tools').offsetHeight-8)
  element.focus({preventScroll:true})
}
function chooseSong(index){
  showList(false)
  showSong(index)
  showUnderBar($('songName'))
}
function render(initial=false,mark=null){
  const target=route(location.hash) || {day:today(),step:0}
  day=target.day
  step=target.step
  const [key,label]=steps[step]
  $('sing').hidden=step===6
  $('resume').hidden=true
  unanswered=false
  $('toggle').setAttribute('aria-expanded','false')
  fill('days',html`${lecturas.dias.map((_,i)=>html`<button aria-current="${day===i+1?'date':'false'}">Día ${i+1}<span>${16+i} dic</span></button>`)}`)
  Array.from($('days').children).forEach((b,i)=>b.onclick=()=>go(i+1,0))
  fill('steps',html`${steps.map(([,name],i)=>html`<button aria-current="${step===i?'step':'false'}"><span>${i+1}</span>${name}</button>`)}`)
  Array.from($('steps').children).forEach((b,i)=>b.onclick=()=>go(day,i,i===6&&step!==6?position():null))
  $('progress').textContent='Día '+day+'  ·  Paso '+(step+1)+' de 7'
  fill('title',key==='consideracion'?html`<small>Lectura · Consideración del día</small> ${lecturas.dias[day-1].titulo}`:html`${label}`)
  $('share').href='https://wa.me/?text='+encodeURIComponent(`Te invito a rezar la Novena de Navidad · Día ${day}, ${day+15} de diciembre. `+new URL(link(day,0),location.href))
  fill('content',reading(key))
  $('side').src=$('scene').src='assets/paso-'+key+'.webp'
  if(key==='villancicos'){
    if($('back')) $('back').onclick=()=>restore(history.state.back)
    Array.from($('songs').children).forEach((b,i)=>b.onclick=()=>chooseSong(i))
    $('choose').onclick=()=>showList($('songs').hidden)
    $('other').onclick=()=>{ showList(true); showUnderBar($('choose')) }
    $('following').onclick=()=>chooseSong((song+1)%songs.length)
    const chosen=mark?songs.findIndex(s=>s.name===mark.song):-1
    showList(chosen<0)
    showSong(Math.max(chosen,0))
  }
  const previous=step>0?html`<button id="prev"><i style="--i:url(assets/arrow-left.svg)"></i>Anterior</button>`:''
  fill('actions',html`${previous}<button id="next">${step<6?'Siguiente paso':day<9?'Ir al día '+(day+1):'Volver al inicio'}<i style="--i:url(assets/arrow-right.svg)"></i></button>`)
  if($('prev')) $('prev').onclick=()=>go(day,step-1)
  $('next').onclick=()=>step<6?go(day,step+1):go(Math.min(day+1,9),0)
  const active=$('days').children[day-1]
  $('days').scrollLeft=active.offsetLeft-($('days').clientWidth-active.offsetWidth)/2
  if(initial&&!location.hash) offerResume()
  else {
    $('title').focus({preventScroll:true})
    if(mark) goTo(mark)
    else (document.body.classList.contains('focus')?$('reader'):$('days')).scrollIntoView()
    save()
    if(initial) offerToday()
  }
}
history.scrollRestoration='manual'
window.onpopstate=()=>render(false,history.state&&history.state.mark)
if(location.search.includes('nueva=')) history.replaceState(history.state,'',location.pathname+location.hash)
const saved=savedReading()
render(true,saved&&saved.hash===location.hash?saved:null)

function focusMode(on){
  const offset=$('reader').getBoundingClientRect().top
  document.body.classList.toggle('focus',on)
  $('full').setAttribute('aria-pressed',on)
  $('full').title=on?'Salir de pantalla completa':'Pantalla completa'
  scrollBy(0,$('reader').getBoundingClientRect().top-Math.min(offset,0))
}
$('full').onclick=()=>{
  const on=!document.body.classList.contains('focus')
  focusMode(on)
  if(on) optional(()=>document.documentElement.requestFullscreen())
  else if(document.fullscreenElement) optional(()=>document.exitFullscreen())
}
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement) focusMode(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('focus')) focusMode(false)
})

let wake, asking=false, keepAwake=setting('pantalla')!=='no'
const letScreenSleep=later(30*60*1000,()=>{ if(wake) wake.release() })
function showAwake(){
  $('awake').setAttribute('aria-pressed',!!wake)
}
async function updateWake(){
  letScreenSleep()
  if(!keepAwake || document.hidden || wake || asking) return
  asking=true
  wake=await optional(()=>navigator.wakeLock.request('screen'))
  if(wake) wake.addEventListener('release',()=>{
    wake=null
    showAwake()
  },{once:true})
  asking=false
  showAwake()
}
$('awake').onclick=async()=>{
  keepAwake=!wake
  setting('pantalla',keepAwake?'si':'no')
  if(wake) await wake.release()
  else await updateWake()
  $('notice').textContent=wake?'La pantalla queda encendida mientras leen.':
    keepAwake?'Este celular no permite dejar la pantalla encendida. Puedes cambiarlo en sus ajustes de pantalla.':'La pantalla se apagará como siempre.'
}
updateWake()
document.addEventListener('click',e=>{ if(!e.target.closest('#awake')) updateWake() })
window.addEventListener('scroll',updateWake)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) return save()
  updateWake()
  const now=novenaDay()
  if(now===current) return
  current=now
  offerToday()
})
let ready=false
function connection(){
  $('connection').textContent=!navigator.onLine?'Sin conexión · Videos no disponibles':ready?'Lecturas disponibles sin conexión':''
}
function networkChange(){
  connection()
  if(step===6) showVideo()
}
window.addEventListener('online',networkChange)
window.addEventListener('offline',networkChange)
connection()
if('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    ready=true
    connection()
  }).catch(()=>{ $('connection').textContent='No se pudieron guardar las lecturas sin conexión.' })
}
