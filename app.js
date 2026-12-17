const $ = id => document.getElementById(id)
const steps = ['Oración para todos los días','Consideración del día','Oración a la Virgen María','Oración a San José','Oración al Niño Jesús','Gozos navideños','Villancicos']
const songs = [
  ['Noche de paz','eEKd8rM0qf0'],
  ['Tutaina','0LkaKKh1RCg'],
  ['Mi burrito sabanero','rL8mjg3bScA'],
  ['Campana sobre campana','Is9ph9d0RDY'],
  ['Los peces en el río','-TfahCACWJ8']
]
const [month,date] = new Intl.DateTimeFormat('en-US',{timeZone:'America/Bogota',month:'numeric',day:'numeric'}).format().split('/').map(Number)
const today = month===12 && date>=16 && date<=24 ? date-15 : 1
let day,step
function setting(key,value){
  try {
    if(value===undefined) return localStorage.getItem(key)
    localStorage.setItem(key,value)
  } catch {}
}
function resize(size){
  size=Math.min(38,Math.max(16,size))
  $('content').style.fontSize=size+'px'
  $('less').disabled=size<=16
  $('more').disabled=size>=38
  setting('letra',size)
}
resize(Number(setting('letra'))||22)
$('less').onclick=()=>resize(parseInt($('content').style.fontSize)-2)
$('more').onclick=()=>resize(parseInt($('content').style.fontSize)+2)
function theme(dark){
  document.body.classList.toggle('dark',dark)
  $('theme').setAttribute('aria-pressed',dark)
  setting('oscuro',dark)
}
theme(setting('oscuro')==='true')
$('theme').onclick=()=>theme(!document.body.classList.contains('dark'))
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('close').onclick=()=>document.querySelector('dialog').close()
$('music').onclick=()=>go(day,7)
$('toggle').onclick=()=>$('toggle').setAttribute('aria-expanded',$('toggle').getAttribute('aria-expanded')!=='true')
function go(d,s){
  history.pushState(null,'','#dia-'+d+'-paso-'+s)
  render()
}
function showSong(n){
  const [name,id]=songs[n]
  $('player').innerHTML=`<iframe title="${name}" src="https://www.youtube-nocookie.com/embed/${id}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
    <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${id}">${name} en YouTube ↗</a>`
  Array.from($('songs').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
}
const paragraphs=t=>t.replaceAll('\n\nAmén.', ' Amén.').split('\n\n').map(p=>`<p>${p}</p>`).join('')
function reading(){
  const {dias,oraciones,gozos,letra}=lecturas
  if(step===2) return paragraphs(dias[day-1].texto)
  if(step===6) return '<small>Después de cada estrofa, todos responden con el estribillo.</small>'+gozos.map((g,i)=>`<p><b>${i+1}.</b> ${g}</p><blockquote>Dulce Jesús mío, mi Niño adorado, ¡ven a nuestras almas! ¡Ven, no tardes tanto!</blockquote>`).join('')
  if(step===7) return `<div id="songs">${songs.map(([name])=>`<button>${name}</button>`).join('')}</div><div id="player"></div><h3>Noche de paz</h3>${paragraphs(letra)}`
  const [text,end]=oraciones[step===1?0:step-2]
  let html=paragraphs(text)
  if(end){
    const [note,...rest]=end.split('\n\n')
    html+='<blockquote><small>'+note+'</small>'+paragraphs(rest.join(' ').replaceAll('Amén. ','Amén.\n\n'))+'</blockquote>'
  }else html+='<blockquote>Presenta en silencio la gracia que más necesitas.</blockquote>'
  return html
}
function render(initial=false){
  const match=location.hash.match(/^#dia-([1-9])-paso-([1-7])$/)
  day=match?+match[1]:today
  step=match?+match[2]:1
  $('toggle').setAttribute('aria-expanded','false')
  $('days').innerHTML=lecturas.dias.map((_,i)=>`<button aria-current="${day===i+1?'date':'false'}">Día ${i+1}<span>${16+i} dic</span></button>`).join('')
  Array.from($('days').children).forEach((b,i)=>b.onclick=()=>go(i+1,step===2?2:1))
  $('steps').innerHTML=steps.map((name,i)=>`<button aria-current="${step===i+1?'step':'false'}"><span>${i+1}</span>${name}</button>`).join('')
  Array.from($('steps').children).forEach((b,i)=>b.onclick=()=>go(day,i+1))
  $('progress').textContent='Día '+day+'  ·  Paso '+step+' de 7'
  $('title').textContent=step===2?lecturas.dias[day-1].titulo:steps[step-1]
  $('content').innerHTML=reading()
  if(step===7){
    Array.from($('songs').children).forEach((b,i)=>b.onclick=()=>showSong(i))
    showSong(0)
  }
  $('actions').innerHTML=(step>1?'<button id="prev"><i style="--i:url(assets/arrow-left.svg)"></i>Anterior</button>':'')+
    `<button id="next">${step<7?'Siguiente paso':day<9?'Ir al día '+(day+1):'Volver al inicio'}<i style="--i:url(assets/arrow-right.svg)"></i></button>`
  if($('prev')) $('prev').onclick=()=>go(day,step-1)
  $('next').onclick=()=>step<7?go(day,step+1):go(day%9+1,1)
  const active=$('days').children[day-1]
  $('days').scrollLeft=active.offsetLeft-($('days').clientWidth-active.offsetWidth)/2
  if(!initial){
    $('title').focus({preventScroll:true})
    $('days').scrollIntoView({block:'start'})
  }
}
window.onpopstate=()=>render()
render(true)
