// Versión del sitio, que sw.js comprueba al guardar: ?v=11
const $ = id => document.getElementById(id)
const steps = [
  ['inicio','Oración para todos los días'],
  ['consideracion','Consideración del día'],
  ['jose','Oración a San José'],
  ['maria','Oración a la Virgen María'],
  ['nino','Oración al Niño Jesús'],
  ['gozos','Gozos navideños'],
  ['villancicos','Villancicos']
]
const oldSteps = ['inicio','consideracion','maria','jose','nino','gozos','villancicos']
// Día de la novena según la hora de Bogotá, o 0 fuera del 16 al 24 de diciembre.
const bogota = () => new Intl.DateTimeFormat('en-US',{timeZone:'America/Bogota',month:'numeric',day:'numeric'}).format().split('/').map(Number)
function novenaDay(){
  const [month,date] = bogota()
  return month===12 && date>=16 && date<=24 ? date-15 : 0
}
let current = novenaDay()
// El 25 sigue en la última noche: muchas familias terminan después de medianoche o viven en otro huso horario.
const today = () => current || (bogota().join()==='12,25' ? 9 : 1)
let day, step, song=0, karaoke=false
function setting(key,value){
  try {
    if(value===undefined) return localStorage.getItem(key)
    localStorage.setItem(key,value)
  } catch {}
}
// El párrafo que se lee bajo la barra y cuánto de él ya pasó. Sirve aunque cambie la letra o el ancho.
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
// El cuerpo ya llega claro u oscuro desde index.html, para que no destelle de noche.
const dark=()=>document.body.classList.contains('dark')
$('theme').setAttribute('aria-pressed',dark())
$('theme').onclick=()=>{
  $('theme').setAttribute('aria-pressed',document.body.classList.toggle('dark'))
  setting('tema',dark()?'oscuro':'claro')
}
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('close').onclick=()=>document.querySelector('dialog').close()
$('toggle').onclick=()=>$('toggle').setAttribute('aria-expanded',$('toggle').getAttribute('aria-expanded')!=='true')

// Los enlaces anteriores conservan su destino aunque cambie el orden de lectura.
function route(hash){
  if(typeof hash!=="string") return null
  const m=hash.match(/^#dia-([1-9])-(?:paso-([1-7])|([a-z]+))$/)
  if(!m) return null
  const key=m[2]?oldSteps[m[2]-1]:m[3]
  const index=steps.findIndex(([slug])=>slug===key)
  return index<0?null:{day:+m[1],step:index}
}
const link=(d,s)=>'#dia-'+d+'-'+steps[s][0]
const position=()=>({hash:link(day,step),y:scrollY,place:readingPlace(),song,karaoke})
function save(){
  const mark=position()
  place=mark.place
  try{history.replaceState({...history.state,mark},'')}catch{ /* Safari limita cuántas veces se guarda por minuto. */ }
  if(!unanswered) setting('lectura',JSON.stringify(mark))
}
// Mientras se ofrece continuar, no se pisa la lectura guardada.
let unanswered=false
let timer
window.addEventListener('scroll',()=>{
  clearTimeout(timer)
  timer=setTimeout(save,300)
})
let width=innerWidth
window.addEventListener('resize',()=>{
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
  let mark
  try{mark=JSON.parse(setting('lectura'))}catch{return}
  const target=route(mark&&mark.hash)
  if(!target) return
  if(target.day===today() && target.step===0) return mark.y&&goTo(mark)
  // Tras la oración al Niño Jesús la novena de ese día ya se rezó.
  if(target.day<today() && target.step>=4) return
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

const paragraphs=t=>t.replace(/\n\nAmén\./g, ' Amén.').split('\n\n').map(p=>`<p>${p}</p>`).join('')
const offering='<blockquote><small>Todos · Intención</small>Antes de empezar, cada persona dice en voz alta por quién o por qué ofrece la novena de hoy.</blockquote>'
const cross='<blockquote><small>Todos · Señal de la cruz</small>En el nombre del Padre, del Hijo y del Espíritu Santo. Amén.</blockquote>'
function reading(key){
  const {dias,oraciones,cierre,gozos}=lecturas
  if(key==='consideracion') return paragraphs(dias[day-1].texto)+'<small>Guarden un momento de silencio y compartan su reflexión.</small>'
  if(key==='gozos'){
    const response='<blockquote><small>Todos · Estribillo</small>Dulce Jesús mío, mi Niño adorado,\n¡ven a nuestras almas! ¡Ven, no tardes tanto!</blockquote>'
    return response+gozos.map((g,i)=>`<small>Guía · ${i+1} de ${gozos.length}</small><p>${g}</p>`+(i<gozos.length-1?response:'')).join('')
  }
  if(key==='villancicos') return `
    ${history.state&&history.state.back?'<button id="back">← Volver a la lectura</button>':''}
    <button id="choose" aria-controls="songs"><i style="--i:url(assets/music-2.svg)"></i>${songs.length} villancicos · ${songs.filter(s=>s.verses).length} con letra<i style="--i:url(assets/chevron-down.svg)"></i></button>
    <div id="songs">${songs.map(({name,verses,link,video})=>`<button>${name}${verses?'':`<span>Sin letra${link?' · enlace externo':video?' · en video':''}</span>`}</button>`).join('')}</div>
    <h3 id="songName" tabindex="-1"></h3>
    <div id="modes"><button id="normal">Escuchar</button><button id="karaoke">Karaoke · con letra</button></div>
    <div id="player"></div><div id="lyrics"></div>
    <div id="another"><button id="other">Elegir otro</button><button id="following"></button></div>`
  // Solo la oración a la Virgen María trae su propio cierre.
  const [text,end=cierre]=oraciones[{inicio:0,maria:1,jose:2,nino:3}[key]]
  const [note,...rest]=end.split('\n\n')
  return (key==='inicio'?offering+cross:key==='nino'?'<blockquote>Presenta en silencio la gracia que más necesitas.</blockquote>':'')+
    paragraphs(text)+'<blockquote><small>'+note+'</small>'+
    paragraphs(rest.join(' ').replace(/Amén\. /g,'Amén.\n\n'))+'</blockquote>'+(key==='nino'?cross:'')
}
function showSong(index,mode){
  song=index
  karaoke=mode
  const {name,source,link,video,karaoke:alternate,verses=[],chorus,startChorus}=songs[song]
  const id=karaoke?alternate:video
  $('songName').textContent=name
  Array.from($('songs').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===song))
  $('normal').setAttribute('aria-pressed',!karaoke)
  $('karaoke').setAttribute('aria-pressed',karaoke)
  $('following').textContent='Siguiente: '+songs[(song+1)%songs.length].name
  $('modes').hidden=$('player').hidden=!video
  $('player').innerHTML=!video?'':navigator.onLine?
    `<iframe title="${name}${karaoke?' con letra':''}" src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
     <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${id}">Abrir en YouTube ↗</a>`:
    '<small>Sin conexión. Los videos necesitan internet.</small>'
  const refrain=chorus?`<blockquote><small>Coro</small><p>${chorus}</p></blockquote>`:''
  $('lyrics').innerHTML=(!video?'':`<small class="note">${verses.length?'Versión para cantar en familia. La grabación puede variar. En karaoke, sigue la letra del video.':'Aquí no está la letra. Síguela en el video de karaoke, que necesita internet.'}</small>`)+
    (video||verses.length?'':'<p>Para cantar en familia, de memoria.</p>')+
    (link?`<a target="_blank" rel="noopener noreferrer" href="${link}">Abrir en YouTube ↗</a><small class="note">Es un sitio externo: se abre en otra pestaña y necesita internet.</small>`:'')+
    (startChorus?refrain:'')+verses.map((v,i)=>`<small>Estrofa ${i+1}</small><p>${v}</p>${refrain}`).join('')+
    `<small class="note">Letra: ${source}</small>`
  save()
}
function showList(open){
  $('choose').setAttribute('aria-expanded',open)
  $('songs').hidden=!open
}
// Lleva lo elegido justo debajo de la barra, para que todos lean desde el comienzo.
function below(element){
  scrollTo(0,scrollY+element.getBoundingClientRect().top-document.querySelector('.tools').offsetHeight-8)
  element.focus({preventScroll:true})
}
function chooseSong(index){
  showList(false)
  showSong(index,karaoke)
  below($('songName'))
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
  $('days').innerHTML=lecturas.dias.map((_,i)=>`<button aria-current="${day===i+1?'date':'false'}">Día ${i+1}<span>${16+i} dic</span></button>`).join('')
  Array.from($('days').children).forEach((b,i)=>b.onclick=()=>go(i+1,0))
  $('steps').innerHTML=steps.map(([,name],i)=>`<button aria-current="${step===i?'step':'false'}"><span>${i+1}</span>${name}</button>`).join('')
  Array.from($('steps').children).forEach((b,i)=>b.onclick=()=>go(day,i,i===6&&step!==6?position():null))
  $('progress').textContent='Día '+day+'  ·  Paso '+(step+1)+' de 7'
  $('title').innerHTML=key==='consideracion'?'<small>Lectura · Consideración del día</small> '+lecturas.dias[day-1].titulo:label
  $('share').href='https://wa.me/?text='+encodeURIComponent(`Te invito a rezar la Novena de Navidad · Día ${day}, ${day+15} de diciembre. `+new URL(link(day,0),location.href))
  $('content').innerHTML=reading(key)
  // Una sola de las dos se ve: junto a los pasos si hay espacio, o después de la lectura.
  $('side').src=$('scene').src='assets/paso-'+key+'.webp'
  if(key==='villancicos'){
    if($('back')) $('back').onclick=()=>restore(history.state.back)
    Array.from($('songs').children).forEach((b,i)=>b.onclick=()=>chooseSong(i))
    $('choose').onclick=()=>showList($('songs').hidden)
    $('other').onclick=()=>{ showList(true); below($('choose')) }
    $('following').onclick=()=>chooseSong((song+1)%songs.length)
    showList(!mark)
    $('normal').onclick=()=>showSong(song,false)
    $('karaoke').onclick=()=>showSong(song,true)
    showSong(mark&&songs[mark.song]?mark.song:0,!!mark&&!!mark.karaoke)
  }
  $('actions').innerHTML=(step>0?'<button id="prev"><i style="--i:url(assets/arrow-left.svg)"></i>Anterior</button>':'')+
    `<button id="next">${step<6?'Siguiente paso':day<9?'Ir al día '+(day+1):'Volver al inicio'}<i style="--i:url(assets/arrow-right.svg)"></i></button>`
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
// La marca que deja la actualización no debe quedar en los enlaces que se comparten.
if(location.search.includes('nueva=')) history.replaceState(history.state,'',location.pathname+location.hash)
let saved
try{saved=JSON.parse(setting('lectura'))}catch{}
render(true,saved&&saved.hash===location.hash?saved:null)

function focusMode(on){
  const offset=$('reader').getBoundingClientRect().top
  document.body.classList.toggle('focus',on)
  $('full').setAttribute('aria-pressed',on)
  $('full').title=on?'Salir de pantalla completa':'Pantalla completa'
  scrollBy(0,$('reader').getBoundingClientRect().top-Math.min(offset,0))
}
$('full').onclick=async()=>{
  const on=!document.body.classList.contains('focus')
  focusMode(on)
  try{
    if(on) await document.documentElement.requestFullscreen()
    else if(document.fullscreenElement) await document.exitFullscreen()
  }catch{ /* El modo de lectura también funciona sin pantalla completa nativa. */ }
}
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement) focusMode(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('focus')) focusMode(false)
})

let wake, asking=false, keepAwake=setting('pantalla')!=='no', idle
function showAwake(){
  $('awake').setAttribute('aria-pressed',!!wake)
}
async function updateWake(){
  clearTimeout(idle)
  idle=setTimeout(()=>{ if(wake) wake.release() },30*60*1000)
  if(!keepAwake || document.hidden || wake || asking) return
  asking=true
  try{
    wake=await navigator.wakeLock.request('screen')
    wake.addEventListener('release',()=>{
      wake=null
      showAwake()
    },{once:true})
  }catch{ /* Algunos celulares lo niegan hasta el primer toque o con poca batería. */ }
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
  // Un corte breve no debe reiniciar el video que ya está sonando.
  if(step===6 && songs[song].video && navigator.onLine && !$('player').querySelector('iframe')) showSong(song,karaoke)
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
