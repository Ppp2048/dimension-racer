import {routeAudio} from './series/route-audio.mjs'
import {seriesTyres} from './series/tyres.mjs'
import {defineConfig} from 'vite'
export default defineConfig({plugins:[{name:'wilds-pause',enforce:'pre',transform(code,id){
  if(!id.endsWith('/work/main.ts'))return
  const anchor='button(\'resume\').hidden=state!==\'paused\''
  if(!code.includes(anchor))throw Error('Review pause hook')
  return "import {tourPanel} from '../series/pause.js'\n"+code.replace(anchor,anchor+`
    panel.classList.add('sp-compact')
    tourPanel(panel,6,wild&&state==='paused')
    if(wild&&state==='paused')panel.querySelector('h2').textContent='Paused'
  `)
}}, routeAudio(false),seriesTyres('wilds')],root:'work',resolve:{dedupe:['three']},build:{outDir:'../dist',emptyOutDir:true},preview:{host:'127.0.0.1',port:5250,strictPort:true}})
