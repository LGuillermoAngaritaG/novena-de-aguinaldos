import css from '@eslint/css'
import js from '@eslint/js'
import {defineConfig} from 'eslint/config'
import globals from 'globals'
import {fixedWaitsInTests,hiddenErrors,newerThanOldPhones,noComments,onlyWords,otherSites,otherSitesGlobals,rawHtml,storageGlobals,timerGlobals} from './guardas/reglas.mjs'

const words={lecturas:'readonly',songs:'readonly'}
const helpers={$:'readonly',fill:'readonly',html:'readonly',later:'readonly',optional:'readonly',setting:'readonly'}
const site=['app.js','base.js','sw.js']
const texts=['lecturas.js','canciones.js']
const scripts=[...site,...texts]

export default defineConfig([
  {linterOptions:{noInlineConfig:true},plugins:{novena:{rules:{comments:noComments}}},rules:{'novena/comments':'error'}},
  {files:['**/*.css'],plugins:{css},language:'css/css',rules:{'no-restricted-syntax':['error',{selector:'Atrule[name="import"],Url[value=/^(https?:)?\\x2F\\x2F/]',message:'Guarda el recurso en assets. El sitio no pide nada a otros sitios.'}]}},
  {files:['**/*.{js,mjs}'],extends:[js.configs.recommended]},
  {files:scripts,languageOptions:{sourceType:'script'},rules:{'no-unused-vars':['error',{vars:'local'}]}},
  {files:['app.js'],languageOptions:{globals:{...globals.browser,...words,...helpers}},rules:{
    'no-restricted-syntax':['error',...rawHtml,...hiddenErrors,...newerThanOldPhones,...otherSites],
    'no-restricted-globals':['error',...otherSitesGlobals,...storageGlobals,...timerGlobals]
  }},
  {files:['base.js'],languageOptions:{globals:globals.browser},rules:{
    'no-restricted-syntax':['error',...newerThanOldPhones,...otherSites],
    'no-restricted-globals':['error',...otherSitesGlobals]
  }},
  {files:['sw.js'],languageOptions:{globals:globals.serviceworker},rules:{
    'no-restricted-syntax':['error',...hiddenErrors,...newerThanOldPhones,...otherSites],
    'no-restricted-globals':['error',...timerGlobals]
  }},
  {files:['canciones.js'],languageOptions:{globals:{lecturas:'readonly'}}},
  {files:texts,rules:{
    'no-restricted-syntax':['error',...onlyWords],
    'no-restricted-globals':['error',...Object.keys(globals.browser).map(name=>({name,message:'Este archivo solo guarda palabras. Lleva la lógica a app.js.'}))]
  }},
  {files:['pruebas/**','guardas/**','eslint.config.mjs'],languageOptions:{globals:globals.node}},
  {files:['pruebas/**'],languageOptions:{globals:{...globals.browser,...words,...helpers,chooseSong:'readonly',locks:'readonly',save:'readonly'}},rules:{
    'no-restricted-syntax':['error',...fixedWaitsInTests],
    'no-restricted-globals':['error',...timerGlobals],
    'no-restricted-imports':['error',{paths:['node:timers','node:timers/promises'].map(name=>({name,message:'Sin esperas fijas. Espera el evento o la condición con waitForFunction.'}))}]
  }},
  {files:['pruebas/apoyo.mjs'],rules:{'no-restricted-imports':'off'}}
])
