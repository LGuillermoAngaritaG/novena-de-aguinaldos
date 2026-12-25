import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync} from 'node:fs'
import {parse} from 'parse5'

const maxLines=400
const wordFiles=['lecturas.js','canciones.js']
const starOfTheDesign='✦'
const emoji=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]|\u{FE0F}/gu
const aiCoauthor=/co-authored-by:.*(claude|anthropic|openai|codex|copilot|gemini)/i
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const read=file=>readFileSync(file,'utf8')
const option=name=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:null
const problems=[]
const report=(where,message)=>problems.push(`${where}: ${message}`)

function checkEmoji(where,text){
  const found=[...text.matchAll(emoji)].find(([character])=>character!==starOfTheDesign)
  if(found) report(where,`emoji ${found[0]}. Escríbelo con palabras.`)
}
function checkMessage(where,text){
  checkEmoji(where,text)
  if(aiCoauthor.test(text)) report(where,'el commit nombra a una IA como coautora. Quita esa línea.')
}
function checkSize(file){
  const lines=read(file).split('\n').filter(line=>line.trim()).length
  if(lines>maxLines) report(file,`${lines} líneas, máximo ${maxLines}. Sepáralo por responsabilidad, no por cantidad de líneas.`)
}
function checkPage(file){
  const visit=node=>{
    const line=node.sourceCodeLocation&&node.sourceCodeLocation.startLine
    const attributes=Object.fromEntries((node.attrs||[]).map(({name,value})=>[name,value]))
    if(node.nodeName==='#comment') report(`${file}:${line}`,'comentario. Pon el porqué en el mensaje del commit.')
    if(node.nodeName==='script'&&!attributes.src) report(`${file}:${line}`,'código dentro de la página. Llévalo a base.js o app.js, donde se revisa.')
    for(const name of Object.keys(attributes)) if(name.startsWith('on')) report(`${file}:${line}`,`código en ${name}. Llévalo a app.js, donde se revisa.`)
    const loaded=attributes.src||(node.nodeName==='link'?attributes.href:'')
    if(/^(https?:)?\/\//.test(loaded||'')) report(`${file}:${line}`,'el sitio no pide nada a otros sitios. Guarda el recurso en assets.')
    for(const child of node.childNodes||[]) visit(child)
  }
  visit(parse(read(file),{sourceCodeLocationInfo:true}))
}
const versionIn=text=>Number(text.match(/prefix\+'(\d+)'/)[1])
function checkVersion(base){
  const worker=read('sw.js')
  const version=versionIn(worker)
  const saved=[...worker.matchAll(/^ {2}"([^"]+)"/gm)].map(([,file])=>file).filter(file=>file!=='./')
  for(const file of ['index.html','estilos.css','base.js','app.js']){
    const marks=[...read(file).matchAll(/\?v=(\d+)/g)].map(([,number])=>Number(number))
    if(!marks.length||marks.some(mark=>mark!==version)) report(file,`la versión no es la ${version} de sw.js. Pon ?v=${version}.`)
  }
  for(const [,file] of read('index.html').matchAll(/(?:src|href)="([^"?]+\.(?:js|css))"/g)) report('index.html',`${file} no lleva ?v=${version}.`)
  const changed=git('diff','--name-only',git('merge-base',base,'HEAD'),'--',...saved,'sw.js')
  if(changed&&version<=versionIn(git('show',`${base}:sw.js`))) report('sw.js',`cambió ${changed.split('\n').join(', ')} y la versión sigue en ${version}. Súbela en sw.js, index.html, estilos.css, base.js y app.js, o quien ya tiene la página no verá el cambio.`)
}

const message=option('--mensaje')
if(message) checkMessage('mensaje del commit',read(message))
else{
  const base=option('--desde')||'origin/main'
  const files=git('ls-files','--cached','--others','--exclude-standard').split('\n').filter(name=>existsSync(name))
  for(const file of files.filter(name=>/\.(js|mjs|css|html)$/.test(name)&&!wordFiles.includes(name))) checkSize(file)
  for(const file of files.filter(name=>!/\.(webp|woff2|png)$/.test(name))) checkEmoji(file,read(file))
  checkPage('index.html')
  checkVersion(base)
  for(const commit of git('rev-list',`${base}..HEAD`).split('\n').filter(Boolean)) checkMessage('commit '+commit.slice(0,7),git('log','-1','--format=%B',commit))
}
for(const problem of problems) console.error(problem)
process.exitCode=problems.length?1:0
