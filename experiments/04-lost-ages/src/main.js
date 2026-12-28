import {STORY} from './story/on.js'
import {reversing} from '../series/pedals.js'
import {telemetry} from '../series/tour.js'
import {tourPanel} from '../series/pause.js'
import {withPad} from '../series/phone.js'
import {fleet as activeCars} from '../series/roster.js'
import {open} from '../series/gate.js'
import {waiting,arrive,unavailable,carryTouches,presented} from './arrival.js'
import {DefaultLoadingManager} from 'three'
import {wildsGate} from './wilds.js'
import {start,step,stages,END,enterClock} from './desert.js'
import {kingdom} from './kingdom.js'
import {instruments} from './instruments.js'
import {Sound} from './sound.js'

const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const fleet={porsche:'Porsche 911 Turbo S',gt:'Velocity',car:'Obsidian',rift:'Rift 88',kestrel:'Kestrel 27',vesper:'Vesper 09',nocturne:'Toyota GR Supra Widebody',fastback:'1969 Ford Mustang Mach 1',carbon:'Koenigsegg Carbon',zonda:'Pagani Zonda R',aventador:'Lamborghini Aventador Roadster',amg:'Mercedes-AMG GT3',hybrid:'All-Terrain Hybrid Concept',daytona:'Ferrari Daytona SP3'}
const choice=params.get('vehicle')
let model=Object.hasOwn(fleet,choice)?choice:Object.keys(fleet)[Number(params.get('car'))]||'porsche'
document.body.dataset.vehicle=model
let gate=STORY?null:wildsGate(import.meta.env.VITE_WILDS_URL,model),story=null
const limited=params.has('limited')?params.get('limited')==='1':matchMedia('(prefers-reduced-motion: reduce)').matches
const sound=new Sound(),keys=new Set(),touches=new Map(),panel=$('panel')
let drive=start(),draw,hud,wide=false,previous=0,muted=params.get('muted')==='1',metric=params.get('metric')!=='0'
const playing=()=>document.body.dataset.mode==='play'
const clear=()=>{keys.clear();touches.clear()}
function audio(){
  story?.pause(!playing())
  $('sound').classList.toggle('muted',muted)
  sound.setMuted(muted||!playing())
  if(!muted&&playing()){
    if(!sound.ctx)sound.start()
    else sound.ctx.resume().catch(()=>{})
  }
}
function resume(s){
  if(s!==undefined&&!story){drive=restart(s);sound.reset(s)}
  clear()
  panel.close()
  document.body.dataset.mode='play'
  audio()
  if(story&&s!==undefined)story.open()
}
function garage(area,info){
  const label=document.createElement('label')
  label.className='row garage'
  label.textContent='Vehicle'
  const select=document.createElement('select')
  select.id='garage'
  for(const [key,name] of Object.entries(activeCars))select.add(new Option(name,key,false,key===model))
  label.append(select)
  area.append(label)
  const help=info.textContent
  select.onchange=async()=>{
    const next=select.value
    if(next===model)return
    area.inert=true
    info.textContent='Preparing '+fleet[next]+'…'
    try{
      await draw.changeVehicle(next)
      model=next
      document.body.dataset.vehicle=model
      gate?.cancel()
      if(!story)gate=wildsGate(import.meta.env.VITE_WILDS_URL,model)
      draw(drive,0,false,wide)
      info.textContent=help
    }catch{
      select.value=model
      info.textContent='Vehicle unavailable. You can continue with '+fleet[model]+'.'
    }finally{
      area.inert=false
      select.focus()
    }
  }
}
// Chase, wide, bonnet, driver, and round again.
function nextView(){
  delete drive.paperLens
  if(drive.bonnet===2){drive.bonnet=false;wide=false}
  else if(drive.bonnet)drive.bonnet=2
  else if(wide){wide=false;drive.bonnet=true}
  else wide=true
}
function restart(s){return Object.assign(start(s),{bonnet:drive?.bonnet})}
function menu(){
  if(!draw||!playing()||story?.busy)return
  clear()
  const end=drive.finished
  document.body.dataset.mode=end?'finish':'pause'
  sound.setMuted(true)
  story?.pause(true)
  $('heading').textContent=end?'Beyond the veil':'Lost Ages'
  $('identity').textContent='05   /   Egypt'
  const area=$('content')
  area.replaceChildren()
  const p=document.createElement('p')
  p.textContent=end?'Crossing complete in '+drive.time.toFixed(2)+' s':''
  area.appendChild(p)
  garage(area,p)
  const swap=async id=>{
    const select=$('garage')
    select.value=id
    await select.onchange()
    if(model!==id)return false
    tourPanel(panel,5,true,swap,own)
    return true
  }
  const own={
    resume:()=>resume(),restart:()=>resume(0),
    jumps:[['Camel crossing',()=>resume(690)],['Enter the sandstorm',()=>resume(544)],['Pharaoh’s mouth',()=>resume(stages.at(-1)[0])]],
    map:{places:stages.map(([s,name])=>[name,()=>resume(s),metric?(s/1000).toFixed(2)+' km':(s/1609.344).toFixed(2)+' mi'])},
    photo:{frame:()=>draw(drive,0,false,wide),view:nextView},
    settings:()=>[['Sound',muted?'Off':'On',()=>{muted=!muted;$('sound').classList.toggle('muted',muted)}],['Units',metric?'km/h':'mph',()=>{metric=!metric;hud(drive,metric)}],
      ['Camera',drive.bonnet===2?'Driver':drive.bonnet?'Bonnet':wide?'Wide':'Chase',nextView]],
    controls:[['Accelerate','W / ↑'],['Brake','S / ↓'],['Reverse','X'],['Steer','A D / ← →'],['Drift','Space'],['Back to last landmark','R'],['Camera','C'],['Hide display','H'],['Sound','M'],['Pause','Esc']],
    credits:'./ZONDA-CREDITS.txt'
  }
  tourPanel(panel,5,!end,swap,own)
  if(end){
    const again=document.createElement('button')
    again.className='row';again.id='restart';again.textContent='Drive again';again.onclick=()=>resume(0)
    area.append(again)
  }
  panel.showModal()
}
panel.oncancel=e=>{e.preventDefault();if(!$("content").inert)resume(drive.finished?0:undefined)}
$('pause').onclick=menu
$('sound').onclick=()=>{muted=!muted;audio()}
addEventListener('keydown',e=>{
  if(!playing()||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  if(e.code==='Escape'){e.preventDefault();menu();return}
  if(e.code==='KeyR'&&!story)drive=restart(stages.findLast(([s])=>s<=drive.s)?.[0]||0)
  if(e.code==='KeyC'){
    nextView()
  }
  if(e.code==='KeyM')muted=!muted
  if(e.code==='KeyH')document.body.classList.toggle('clean')
  keys.add(e.code);audio()
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',menu)
addEventListener('pagehide',e=>{if(!e.persisted)sound.motor?.postMessage({close:true})})
for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touches.set(e.pointerId,b.dataset.key);audio()}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>touches.delete(e.pointerId)
  b.oncontextmenu=e=>e.preventDefault()
}
let leaving=false,waited=0
function tick(now){
  const dt=Math.min(.09,(now-previous)*.001)
  previous=now
  if(playing()||leaving&&draw){
    const held=k=>keys.has(k)||Array.from(touches.values()).includes(k)
    let input=withPad({throttle:held('ArrowUp')||held('KeyW'),brake:held('ArrowDown')||held('KeyS'),handbrake:held('Space'),reverse:reversing(),
      steer:Number(held('ArrowRight')||held('KeyD'))-Number(held('ArrowLeft')||held('KeyA'))})
    // Drive on through the tunnel until the forest is ready, then into it.
    const early=gate&&!leaving&&!gate.loaded&&drive.s>END+20
    if(early){waited+=dt;if(waited>.25)gate.hurry()}else waited=0
    drive.hold=leaving||early&&waited<22||!!story
    if(story)input=story.input(input)
    const slow=story?dt*story.rate:dt
    step(drive,input,slow)
    story?.update(dt)
    telemetry.metric=metric
    draw(drive,slow,input.brake||input.handbrake,wide)
    hud(drive,metric);sound.update(drive,input)
    if(gate&&drive.s>END-1900)gate.prepare()
    if(drive.finished){
      if(gate){leaving=true;void transfer();drive.finished=false;drive.hold=true}
      else menu()
    }
  }
  requestAnimationFrame(tick)
}
async function transfer(){
  document.body.dataset.mode='transfer'
  sound.setMuted(true)
  const entered=await gate.enter(drive,keys,touches,{muted,metric,limited,view:drive.bonnet===2?3:drive.bonnet?2:Number(wide),lens:drive.lens,gear:drive.gear,rpm:drive.rpm})
  leaving=false
  if(!entered){
    if(await open('wilds',import.meta.env))return
    drive.finished=true
    document.body.dataset.mode='play'
    menu()
    $('heading').textContent='Living Wilds unavailable'
    return
  }
  sound.motor?.postMessage({close:true})
  sound.ctx?.close().catch(()=>{})
  draw=null
  $('game').getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
}
async function boot(){
  DefaultLoadingManager.onProgress=(_,i,n)=>document.querySelector('progress').value=94*i/n
  await document.fonts.ready
  hud=instruments()
  draw=await kingdom($('game'),model,limited)
  let entrySpeed=23
  if(STORY&&!waiting){
    sound.story=true
    const {chapter}=await import('./story/chapter.js')
    story=draw.story=await chapter({sound,stage:draw.stage,wake:audio,vehicle:()=>model,
      prefs:{get muted(){return muted},get metric(){return metric}},get drive(){return drive},
      launch(s,speed,x=0){drive=Object.assign(restart(s),{speed,vs:speed,x,hold:true});sound.reset(s)}})
  }
  if(waiting){
    // Compile and draw behind the outgoing world before signalling readiness.
    await draw.calmly(()=>draw(drive,0,false,wide))
    draw(drive,0,false,wide)
    hud(drive,metric)
    const state=await arrive()
    if(params.get('arrival')==='paper'&&Number.isFinite(state.speed)){
      // The clock opens onto level sand. Keep the car moving through the
      // cut and let sand drag take over on the first controllable tick.
      enterClock(drive,state)
      sound.motor=state.motor
      drive.bonnet=state.view===3?2:state.view===2
      drive.paperLens=state.lens
      drive.paperView=state.view===1
    }else if(Number.isFinite(state.speed))entrySpeed=Math.min(40,Math.max(23,state.speed*.51))
    muted=state.muted
    metric=state.metric
    wide=state.view===1
    for(const code of state.held)keys.add(code)
    carryTouches(touches,state.touches??(state.throttle?['ArrowUp']:[]))
  }
  if(params.get('arrival')==='rift'){
    drive.speed=drive.vs=entrySpeed
    drive.fromRift=true
    if(!limited)$('hud').animate([{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:1480})
  }
  $('sound').classList.toggle('muted',muted)
  document.body.dataset.mode='play'
  if(waiting){
    audio()
    draw(drive,0,false,wide)
    hud(drive,metric)
    if(params.get('arrival')==='paper')presented()
  }
  story?.open()
  requestAnimationFrame(now=>{previous=now;tick(now)})
}
boot().catch(e=>{unavailable();console.error(e);$('loadMessage').textContent='Could not load the valley'})
