import {routeAudio} from './series/route-audio.mjs'
import {seriesTyres} from './series/tyres.mjs'
import {defineConfig} from 'vite'
export default defineConfig({plugins:[{name:'wilds-pause',enforce:'pre',transform(code,id){
  if(id.endsWith('/work/scene.ts'))return code.replace('detailed.root.traverse(o=>{',`
      if(wild)window.addEventListener('sp-forest-body',()=>{
        glass.length=0
        detailed.root.traverse(o=>{
          if(o instanceof T.Mesh&&/Glass|glass|Lens/.test(o.material.name))glass.push(o)
        })
      })
      detailed.root.traverse(o=>{`)
  if(id.endsWith('/work/jungle.mjs'))return code.replace('    tagBody()',`    tagBody()
    const refresh=()=>{originals.clear();tagBody()}
    window.addEventListener('sp-forest-body',refresh)
    g.detachPreview=()=>window.removeEventListener('sp-forest-body',refresh)`).replace('    originals.clear()', '    g.detachPreview?.();originals.clear()')
  if(!id.endsWith('/work/main.ts'))return
  const anchor='button(\'resume\').hidden=state!==\'paused\''
  if(!code.includes(anchor))throw Error('Review pause hook')
  return "import {switchForest} from '../fleet';import {tourPanel} from '../series/pause.js'\n"+code.replace(anchor,anchor+`
    panel.classList.add('sp-compact')
    const change=async id=>{
      await switchForest(id)
      tourPanel(panel,6,true,change)
    }
    tourPanel(panel,6,wild&&state==='paused',change)
    if(wild&&state==='paused')panel.querySelector('h2').textContent='Paused'
  `)
}}, routeAudio(false),seriesTyres('wilds')],root:'work',resolve:{dedupe:['three']},build:{outDir:'../dist',emptyOutDir:true},preview:{host:'127.0.0.1',port:5250,strictPort:true}})
