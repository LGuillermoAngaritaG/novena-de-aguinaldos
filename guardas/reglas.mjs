const page='El sitio no pide nada por su cuenta. Un enlace común se abre cuando alguien lo toca.'
const outsideAddress='https?:\\x2F\\x2F(?!wa\\.me\\x2F|www\\.youtube\\.com\\x2Fwatch)'

export const noComments={
  meta:{type:'problem',languages:['*'],schema:[],messages:{banned:'Sin comentarios. Pon la intención en un nombre o en una prueba, y el porqué en el mensaje del commit.'}},
  create({sourceCode,report}){
    return {'Program,StyleSheet'(){
      const comments=sourceCode.getAllComments?sourceCode.getAllComments():sourceCode.comments
      for(const {loc} of comments) report({loc,messageId:'banned'})
    }}
  }
}
export const rawHtml=[
  {selector:'MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML)$/]',message:'Sin HTML directo. Usa fill(id,html`…`) de base.js, que escapa los textos.'},
  {selector:'MemberExpression[property.value=/^(innerHTML|outerHTML|insertAdjacentHTML)$/]',message:'Sin HTML directo. Usa fill(id,html`…`) de base.js, que escapa los textos.'},
  {selector:'MemberExpression[object.name="document"][property.name=/^write(ln)?$/]',message:'Sin HTML directo. Usa fill(id,html`…`) de base.js, que escapa los textos.'}
]
export const hiddenErrors=[
  {selector:'TryStatement',message:'No escondas errores. Corrige la causa, o usa optional de base.js si es una función que el navegador puede negar.'},
  {selector:'CallExpression[callee.property.name="catch"] > :function[body.type="BlockStatement"][body.body.length=0]',message:'No escondas errores. Corrige la causa, muéstrala o regístrala con su motivo.'}
]
export const newerThanOldPhones=[
  {selector:'ChainExpression',message:'Los celulares viejos no conocen «?.» y la página quedaría sin oraciones. Usa a&&a.b.'},
  {selector:'LogicalExpression[operator="??"]',message:'Los celulares viejos no conocen «??» y la página quedaría sin oraciones. Usa || o un valor inicial.'},
  {selector:'AssignmentExpression[operator=/^(\\?\\?|\\|\\||&&)=$/]',message:'Los celulares viejos no conocen esta asignación. Usa if y =.'},
  {selector:'PropertyDefinition,StaticBlock,PrivateIdentifier,Literal[bigint]',message:'Safari 11.1 y Chrome 66 no conocen esta sintaxis. Asigna en el constructor.'},
  {selector:'CallExpression[callee.property.name="matchAll"]:not([callee.object.property.name="clients"])',message:'Safari 11.1 y Chrome 66 no conocen este método. Usa exec en un ciclo o replace con una función.'},
  {selector:'CallExpression[callee.property.name=/^(replaceAll|at|flat|flatMap|fromEntries|allSettled|any|findLast|findLastIndex|hasOwn|toSorted|toReversed|toSpliced)$/]',message:'Safari 11.1 y Chrome 66 no conocen este método. Usa replace con /g, índices, concat o reduce.'}
]
export const otherSites=[
  {selector:'ImportExpression,CallExpression[callee.property.name="sendBeacon"]',message:page},
  {selector:`Literal[value=/${outsideAddress}/],TemplateElement[value.raw=/${outsideAddress}/]`,message:page+' Solo se permiten los enlaces a wa.me y a videos de YouTube.'},
  {selector:'TemplateElement[value.raw=/<(iframe|audio|video|embed|object|script|link|img)\\b/]',message:page}
]
export const otherSitesGlobals=['fetch','XMLHttpRequest','WebSocket','EventSource','Worker'].map(name=>({name,message:page}))
export const storageGlobals=['localStorage','sessionStorage'].map(name=>({name,message:'Usa setting de base.js: algunos navegadores niegan los ajustes guardados.'}))
export const timerGlobals=['setTimeout','setInterval','requestAnimationFrame'].map(name=>({name,message:'Sin esperas fijas. Espera el evento, o usa later de base.js para agrupar eventos seguidos.'}))
export const fixedWaitsInTests=[
  {selector:'MemberExpression[property.name="waitForTimeout"]',message:'Sin esperas fijas. Espera el evento o la condición con waitForFunction.'}
]
export const onlyWords=[
  {selector:'Program > :not(VariableDeclaration)',message:'Este archivo solo guarda palabras. Lleva la lógica a app.js.'},
  {selector:':function',message:'Este archivo solo guarda palabras. Lleva la lógica a app.js.'}
]
