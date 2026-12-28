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
  if(id.endsWith('/work/scene.ts'))return code.replace('frameCar(camera,car.root,seconds,cameras.index,cameras.look.enabled)','frameCar(camera,car.root,seconds,cameras.index,cameras.look.enabled,d,cameras.look)').replace('inspect,load,home,drive,','inspect,renderer,get world(){return alpine},get rider(){return detailed},load,home,drive,').replace('for(const o of glass)o.visible=!view.interior','for(const o of glass)o.visible=!view.interior||!!tale.api?.outside').replace(/^/,"import {tale} from '../story/on.js'\n").replace('detailed.root.traverse(o=>{',`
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
    // Story cars take the same light as yours, and like yours stay out of their own reflections.
    .replace('function tagBody(){\n   car.traverse','function tagBody(root=car){\n   root.traverse')
    .replace("if(name==='reflections')car.visible=false","const cast=name==='reflections'?(g.cast||[]).filter(o=>o.visible):[];for(const o of cast)o.visible=false\n     if(name==='reflections')car.visible=false")
    .replace('       car.visible=visible\n','       car.visible=visible;for(const o of cast)o.visible=true\n')
    .replace('return {frame,ready,resize,dispose,inspect}','return {frame,ready,resize,dispose,inspect,g,tag:tagBody}')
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
  // In the story the whole forest rises and falls. The breath is 0 everywhere else.
  if(id.endsWith('/work/env/light.js'))return "import {STORY} from '../../story/on.js'\n"+swap(['clock:U(0),dusk:U(0)','clock:U(0),breath:U(0),dusk:U(0)'],
    // The wide shadow map has pixels as broad as a hand. Lift the point clear of them, or level stone shades itself in stripes.
    ['float staticShadow(vec3 p){\n',"float staticShadow(vec3 p){\n  ${STORY?'p+=sun*.34;':''}\n"])
  // The light of chapter six. See story/round.js.
  if(id.endsWith('/work/env/renderer.js'))return swap(['new Optics(this.mainTarget,this.u)','new Optics(this.mainTarget,this.u,this.r,this.scene,this.camera)'])
  if(id.endsWith('/work/env/optics.js'))return "import {STORY} from '../../story/on.js'\nimport {round,roundGrade,roundHead} from '../../story/round.js'\n"+swap(
    ['  constructor(target,u){','  constructor(target,u,renderer,scene,eye){'],
    ['    this.sun=u.sun.value\n','    if(STORY){this.round=round(renderer,scene,eye,target);Object.assign(this.u,this.round.uniforms)}\n    this.sun=u.sun.value\n'],
    ['    r.setRenderTarget(null);r.render(film,this.camera)','    this.round?.render()\n    r.setRenderTarget(null);r.render(film,this.camera)'],
    ['  vec3 develop(vec2 uv){',"  ${STORY?roundHead:''}\n  vec3 develop(vec2 uv){"],
    ['    c*=1.-medium.x*.57;\n    float fog=',"    c*=1.-medium.x*${STORY?'.30':'.57'};${STORY?'if(aperture.x<=0.)c=breathe(c,sceneUV);':''}\n    float fog=${STORY?'2.1*':''}"],
    ['    c*=1.033-.479*vig;',"    ${STORY?roundGrade:''}\n    c*=1.033-${STORY?'.36':'.479'}*vig;"])
  if(id.endsWith('/work/env/surface.js'))return "import {STORY} from '../../story/on.js'\n"+swap(
    // It has rained in the night of this chapter: hollows hold water and the slabs have a sheen.
    ['puddle*=.49*(1.-.82*seam);',"puddle*=${STORY?'.96':'.49'}*(1.-.82*seam);"],
    ['rough=clamp(rough+.24-.16*paving,.16,.95);',"rough=clamp(rough+${STORY?'.05-.26':'.24-.16'}*paving,${STORY?'.12':'.16'},.95);"])
  // Story cameras sit low, right behind the tyres. A clod against the lens would be a flat black shape.
  if(id.endsWith('/wilds-journey/tyre-spray.mjs'))return "import {STORY} from './story/on.js'\n"+swap(
    ['        P=(instanceMatrix*vec4(position,1.)).xyz;',"        P=(instanceMatrix*vec4(position,1.)).xyz;${STORY?'P=mix(instanceMatrix[3].xyz,P,smoothstep(1.2,5.,distance(cameraPosition,instanceMatrix[3].xyz)));':''}"])
  if(id.endsWith('/work/env/vegetation.js'))return swap(['uniform float clock,passId,woodScale','uniform float breath;\nuniform float clock,passId,woodScale'],
    ['  P=q+local;\n','  P=q+local;\n  #ifndef ROCK\n    {float high=smoothstep(.6,11.,local.y);P.y+=breath*.42*high;P.xz+=normalize(local.xz+vec2(.001))*breath*.24*high;}\n  #endif\n'])
  if(id.endsWith('/wilds-journey/grove.mjs'))return "import {settle} from './patient.ts'\n"+swap(
    ['    uniform float clock;\n    uniform vec3 playerPos;','    uniform float clock,breath;\n    uniform vec3 playerPos;'],
    ["${leaf?'P.x+=.018*height*sin(clock*1.3+P.z+P.x*.73);':''}","${leaf?'P.x+=.018*height*sin(clock*1.3+P.z+P.x*.73);P.y+=breath*.05*height;P.xz+=normalize(position.xz+vec2(.001))*breath*.035*height;':''}"],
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
  code="import {onePedal} from '../series/pedals.js'\nimport {between} from '../even.ts'\n"+code+'\nconst shown=between()\n'
  swap(['cams.index=data.view===1?1:0','cams.index=[0,1,2,4][data.view]??0'])
  swap(["select('units').onchange=refresh","select('units').onchange=refresh\nif(query.has('metric'))select('units').value=query.get('metric')==='1'?'km/h':'mph'"])
  // Chapter six rides on this drive. See story/chapter.js. Without ?story=6 none of this does anything.
  swap(["    // Compile and upload the selected view before starting the simulation clock.\n","    if(STORY&&!tale.api){tale.api=await (await import('../story/chapter.js')).chapter((await import('../story/app.js')).telling(stagehand));for(const show of [true,false]){tale.api.warm(show);scene.drive(session.d,0,false,1,true,true)}}\n    // Compile and upload the selected view before starting the simulation clock.\n"],
    ["    state='running';initMs","    if(STORY)tale.api.open()\n    state='running';initMs"],
    ["  acc+=elapsed\n","  const kept=acc\n  acc+=elapsed*(tale.api?.rate??1)\n"],
    ['  const live=onePedal(controls.read(command),session.d.car.speed)\n','  let live=onePedal(controls.read(command),session.d.car.speed),steps=0\n  if(tale.api)live=tale.api.input(live,elapsed)\n'],
    ['{...live,assist,recover,choice}','{...live,assist:STORY||assist,recover:recover&&!STORY,choice}'],
    ['    if(wild)entry.step(','    shown.before(d)\n    if(wild&&!STORY)entry.step('],
    ['advance(d);acc-=dt;','advance(d);acc-=dt;steps++;'],
    ['    finish=session.finished|| (replay?','    finish=!STORY&&session.finished|| !STORY&&(replay?'],
    ['  const draw=pacer.present(now,limit)||finish\n','  if(snap)shown.forget()\n  shown.show(d,Math.min(1,Math.max(0,acc/dt)))\n  // The story moves by the time the picture has really moved on, so nothing trembles next to it.\n  tale.api?.update(steps*dt+acc-kept,elapsed)\n  const draw=pacer.present(now,limit)||finish\n'],
    ["  scene.drive(d,elapsed,session.section==='wet',1,snap,draw)\n  snap=false\n","  scene.drive(d,elapsed,session.section==='wet',1,snap,draw)\n  shown.done(d)\n  snap=false\n"],
    ["function pause(done=false,show=true){\n  if(state!=='running')return","function pause(done=false,show=true){\n  if(state!=='running'||tale.api?.over)return\n  tale.api?.pause(true)"],
    ["resetClock();state='running';sound.resume()","resetClock();state='running';sound.resume();tale.api?.pause(false)"],
    ["  if(state!=='running')return\n  e.preventDefault()","  if(state!=='running'||tale.api?.over)return\n  e.preventDefault()"])
  code="import {STORY,tale} from '../story/on.js'\n"+code+`
// What the story may touch of this drive.
const stagehand={scene,cams,get session(){return session},get sound(){return sound},get muted(){return muted},recut(){snap=true}}`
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
      resume,restart:()=>{if(tale.api){resume();tale.api.restart()}else button('againA').click()},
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
