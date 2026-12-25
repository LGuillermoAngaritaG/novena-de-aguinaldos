document.documentElement.dataset.base='?v=14'
const $ = id => document.getElementById(id)

function optional(browserFeature){
  const unavailable=error=>console.debug('Función opcional no disponible',error)
  try{
    const result=browserFeature()
    return result instanceof Promise?result.catch(unavailable):result
  }catch(error){ return unavailable(error) }
}
function setting(key,value){
  return optional(()=>value===undefined?localStorage.getItem(key):localStorage.setItem(key,value))
}
function later(milliseconds,action){
  let timer
  return ()=>{
    clearTimeout(timer)
    timer=setTimeout(action,milliseconds)
  }
}

class Html{
  constructor(text){ this.text=text }
}
const entities={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}
function escaped(value){
  if(value instanceof Html) return value.text
  if(Array.isArray(value)) return value.map(escaped).join('')
  return String(value).replace(/[&<>"]/g,character=>entities[character])
}
const html=(parts,...values)=>new Html(parts.reduce((text,part,i)=>text+escaped(values[i-1])+part))
function fill(id,content){
  if(!(content instanceof Html)) throw new TypeError('fill solo recibe html`…`: '+id)
  $(id).innerHTML=content.text
}

function applySavedTheme(){
  const firstVersionTheme=setting('oscuro')==='true'?'oscuro':''
  const theme=setting('tema')||firstVersionTheme
  document.body.classList.toggle('dark',theme?theme==='oscuro':matchMedia('(prefers-color-scheme: dark)').matches)
}
applySavedTheme()
