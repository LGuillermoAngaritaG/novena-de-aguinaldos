import {after,before} from 'node:test'
import {createServer} from 'node:http'
import {existsSync,readFileSync} from 'node:fs'
import {extname,resolve} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import * as playwright from 'playwright'

export const root=resolve(process.env.SITIO||'.')
export const engine=process.env.NAVEGADOR||'chromium'
export const offline={skip:engine==='firefox'&&'Playwright no carga páginas sin conexión en Firefox. Lo prueba pruebas/publicado.mjs.'}
export const served={older:false,late:null,slow:null}
export let browser, url

const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'}
const longerThanTheUpdateLimit=11000
const server=createServer(async(request,response)=>{
  let path=new URL(request.url,'http://x').pathname
  if(path.endsWith('/')) path+='index.html'
  if(!existsSync(root+path)) return response.writeHead(404).end()
  let body=readFileSync(root+path)
  const outdated=served.older&&/\.(html|css|js)$/.test(path)||served.late&&served.late.test(path)
  if(outdated) body=String(body).replace(/(prefix\+'|\?v=)\d+/g,'$10')
  if(served.slow&&served.slow.test(path)) await wait(longerThanTheUpdateLimit)
  response.writeHead(200,{'content-type':types[extname(path)]||'text/plain','cache-control':'max-age=600'}).end(body)
})
before(async()=>{
  await new Promise(done=>server.listen(0,done))
  url=`http://localhost:${server.address().port}/`
  browser=await playwright[engine].launch()
})
after(async()=>{
  await browser.close()
  server.closeAllConnections()
  server.close()
})

export async function open(t,hash='',{now='2026-12-24T19:00:00-05:00',sw='block',...options}={}){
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
  await settled(page)
  return page
}

export const settled=page=>page.evaluate(()=>document.fonts.ready.then(()=>{}))

export const firstBlockUnderBar=page=>page.evaluate(()=>{
  const bar=document.querySelector('.tools').getBoundingClientRect().bottom
  return [...document.querySelectorAll('#content>*')].findIndex(e=>e.getBoundingClientRect().bottom>bar+1)
})

export async function readTo(page,index){
  await page.evaluate(index=>new Promise(done=>{
    addEventListener('scroll',done,{once:true})
    const bar=document.querySelector('.tools').offsetHeight
    scrollTo(0,document.querySelectorAll('#content>*')[index].getBoundingClientRect().top+scrollY-bar+5)
  }),index)
  await page.clock.runFor(500)
}
