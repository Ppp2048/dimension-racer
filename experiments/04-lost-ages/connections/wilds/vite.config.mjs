import {routeAudio} from './series/route-audio.mjs'
import {seriesTyres} from './series/tyres.mjs'
import {defineConfig} from 'vite'
import {ownProcess} from './series/own-process.mjs'
// The original setup page (A and B configurations, traces, audio tests) is for
// developers. Everyone else goes straight into the drive. Add ?setup to see it.
const straightIn={name:'wilds-straight-in',transformIndexHtml:()=>[{tag:'script',injectTo:'head-prepend',children:`
  (()=>{
    const q=new URLSearchParams(location.search)
    if(['setup','test','diagnostics','go','arrival','earth'].some(k=>q.has(k)))return
    q.delete('wilds')
    const rest=q.toString()
    location.replace(location.pathname+'?wilds&go'+(rest?'&'+rest:''))
  })()`}]}
export default defineConfig({plugins:[ownProcess(),straightIn,{name:'wilds-pause',enforce:'pre',transform(code,id){
  if(id.endsWith('/work/scene.ts'))return code.replace('frameCar(camera,car.root,seconds,cameras.index,cameras.look.enabled)','frameCar(camera,car.root,seconds,cameras.index,cameras.look.enabled,d,cameras.look)').replace('inspect,load,home,drive,','inspect,renderer,load,home,drive,').replace('detailed.root.traverse(o=>{',`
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
  // Behind Lost Ages, share the graphics card politely. See patient.ts.
  const swap=(...changes)=>{
    for(const [from,to] of changes){
      if(code.split(from).length!==2)throw Error('Review the patient loading hook: '+from)
      code=code.replace(from,to)
    }
    return code
  }
  if(id.endsWith('/work/env/warmup.js'))return "import {patient,rest,settle} from '../../patient.ts'\n"+swap(
    ["const tick=()=>new Promise(resolve=>setTimeout(resolve,0))","const tick=()=>rest()"],
    ["const size=5","const size=patient?1:5"],
    ["const lanes=!overlap?1:","const lanes=!overlap||patient?1:"],
    ["      r.initTexture(texture)","      await settle(r,texture)"],
    ["  await Promise.all([...Array.from({length:lanes},compile),upload()])","  if(patient){await upload();await compile()}\n  else await Promise.all([...Array.from({length:lanes},compile),upload()])"])
  if(id.endsWith('/work/env/villages.js'))return "import {settle} from '../../patient.ts'\n"+swap(
    ['  renderer?.initTexture(atlas);renderer?.initTexture(shelter)','  if(renderer){await settle(renderer,atlas);await settle(renderer,shelter)}'])
  if(id.endsWith('/wilds-journey/grove.mjs'))return "import {settle} from './patient.ts'\n"+swap(
    ['    renderer.initTexture(t)','    await settle(renderer,t)'])
  if(!id.endsWith('/work/main.ts'))return
  if(code.split("document.title='Living Wilds · Dimension Racer'").length!==2)throw Error('Review the page title')
  code=code.replace("document.title='Living Wilds · Dimension Racer'","document.title='Drift Delirium — Living Wilds'")
  swap(["    scene.drive(session.d,0,session.section==='wet',1,true,true)\n    await new Promise",
    "    await rehearse(scene.renderer,()=>scene.drive(session.d,0,session.section==='wet',1,true,true))\n    scene.drive(session.d,0,session.section==='wet',1,true,true)\n    if(patient){await rest(scene.renderer);await reliefCalmly(survey(session.d.course).points,()=>rest())}\n    await new Promise"],
    ['    session=new Session(id,','    if(patient)await rest(scene.renderer)\n    session=new Session(id,'],
    ['await session.init()\n','await session.init()\n    if(patient)await rest(scene.renderer)\n'],
    ['vehicle=await scene.prepare()','if(patient)await rest(scene.renderer)\nvehicle=await scene.prepare()'])
  code="import {patient,rehearse,rest} from '../patient.ts';import {reliefCalmly} from '../relief.js';import {survey} from '../instruments.js'\n"+code
  swap(['const live=controls.read(command)','const live=onePedal(controls.read(command),session.d.car.speed)'])
  code="import {onePedal} from '../series/pedals.js'\n"+code
  swap(['cams.index=data.view===1?1:0','cams.index=[0,1,2,4][data.view]??0'])
  swap(["select('units').onchange=refresh","select('units').onchange=refresh\nif(query.has('metric'))select('units').value=query.get('metric')==='1'?'km/h':'mph'"])
  const anchor='button(\'resume\').hidden=state!==\'paused\''
  if(!code.includes(anchor))throw Error('Review pause hook')
  return "import {switchForest} from '../fleet';import {tourPanel} from '../series/pause.js'\n"+code.replace(anchor,anchor+`
    panel.classList.add('sp-compact')
    const change=async id=>{
      await switchForest(id)
      tourPanel(panel,6,true,change,own)
    }
    // What this world adds to the shared pause menu.
    const own={
      resume,restart:()=>button('againA').click(),
      map:{canvas:el('survey'),draw:()=>overview(session.d,!imperial())},
      photo:{frame:()=>scene.drive(session.d,0,session.section==='wet',1,true,true),view:()=>command('KeyC')},
      settings:()=>[['Sound',muted?'Off':'On',()=>command('KeyV')],['Units',imperial()?'mph':'km/h',()=>{select('units').value=imperial()?'km/h':'mph'}],
        ['Camera',views[cams.index],()=>command('KeyC')],['Steering assist',assist?'On':'Off',()=>command('KeyF')],['Lights','On / Off',()=>scene.lights()]],
      controls:[['Accelerate','W / ↑'],['Brake','S / ↓'],['Reverse','X'],['Steer','A D / ← →'],['Handbrake','Space'],['Recover','R'],['Camera','C'],['Look around','Q E B'],['Steering assist','F'],['Lights','L'],['Sound','V'],['Route map','M'],['Pause','Esc']],
      credits:'/THIRD_PARTY_NOTICES.txt'
    }
    tourPanel(panel,6,wild&&state==='paused',change,own)
    if(wild&&state==='paused')panel.querySelector('h2').textContent='Paused'
    // The rainforest is one drive, so it needs no A and B runs or test setup.
    if(wild){
      const go=button('resume'),again=button('againA'),row=go.parentElement
      again.textContent='Restart drive'
      if(again.parentElement!==row){
        button('againB').hidden=button('home').hidden=true
        const runs=again.parentElement
        row.append(again)
        runs.replaceWith(row)
        go.autofocus=true
        const help=document.querySelector('#keys p')
        help.innerHTML=help.innerHTML.replace(' · Nitro disabled','').replace('Pause and compare','Pause')
      }
    }
  `)
}}, routeAudio(false),seriesTyres('wilds')],root:'work',resolve:{dedupe:['three']},build:{outDir:'../dist',emptyOutDir:true},preview:{host:'127.0.0.1',port:5250,strictPort:true}})
