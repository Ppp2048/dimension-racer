import {reversing} from '../series/pedals.js'
import {telemetry} from '../series/tour.js'
import {keyFull} from '../series/fullscreen.js'
import {withPad} from '../series/phone.js'
import {patience} from '../series/patient.js'
import {cinematic} from './cinematic.js'
import {START,approach,fallback} from './finale.js'
import {entryPose} from './entry.js'
import {open} from '../series/gate.js'
import {waiting,arrive,unavailable,carryThrottle,incomingVehicle,presented} from './arrival.js'
import {crossingFrame} from './crossing-frame.js'
import { DefaultLoadingManager } from 'three'
import { createWorld } from './world.js'
import { createDrive, step, recover } from './drive.js'
import { Sound } from './sound.js'
import { LENGTH, splits } from './course.js'
import { loadAtlas } from './atlas.js'
import { instruments } from './instruments.js'
import { menu,cars } from './panel.js'
import { grid, raceStep } from './race.js'
import { STORY } from './route.js'

const $=id=>document.getElementById(id)
const game=$('game'),panel=$('panel'),sound=new Sound()
const keys=new Set(),fingers=new Map()
const crossing=crossingFrame(import.meta.env.VITE_GLITCH_URL,'crossing')
const movie=cinematic($('film'),sound,!!import.meta.env.VITE_GLITCH_URL)
let active=false
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('dimension-sp.celestial.3km.'+key))??fallback}catch{return fallback}
}
function write(key,value){
  try{localStorage.setItem('dimension-sp.celestial.3km.'+key,JSON.stringify(value))}catch{/* Session only. */}
}
const prefs={model:0,view:0,muted:false,metric:true,limited:matchMedia('(prefers-reduced-motion: reduce)').matches,...read('preferences',{})}
import {vehicles} from './garage.js'
const arriving=new URLSearchParams(location.search)
const requested=vehicles.indexOf(arriving.get('vehicle'))
if(!vehicles[prefs.model])prefs.model=0
if(requested>=0)prefs.model=requested
if(arriving.has('metric'))prefs.metric=arriving.get('metric')==='1'
if(arriving.get('arrival')==='crossing'){
  for(const option of ['metric','limited','muted'])prefs[option]=arriving.get(option)==='1'
  if(requested<0&&/^[0-2]$/.test(arriving.get('car')))prefs.model=Number(arriving.get('car'))
}
let story,drive,type='Tour',mode='loading',draw,hud,notice=0,times=[],rivals=[],improved=false
let best=read('best',0),saved=read('drive',0),photo=0,preview=0,dirty=true,time=0,previous=0
let lastSave=0
function format(seconds) {
  const ms=Math.round(seconds*1000)
  return String(Math.floor(ms/60000)).padStart(2,'0')+':'+
    String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')
}
function flash(text){$('reveal').textContent=text;notice=1.8}
function audio(){
  $('sound').classList.toggle('muted',prefs.muted)
  $('sound').setAttribute('aria-label',prefs.muted?'Unmute':'Mute')
  sound.setMuted(prefs.muted||mode!=='play')
  movie.mode(mode==='play',prefs.muted)
}
let request=0
async function change(key,value){
  if(key==='model'||key==='preview'){
    const token=++request
    try{await draw.prepare(value)}
    catch{
      if(token===request&&mode==='cars')$('heading').textContent='Vehicle unavailable'
      return false
    }
    if(mode!=='cars'||token!==request)return false
    $('heading').textContent='Garage'
  }
  if(key==='full')return keyFull()
  if(key==='preview')preview=value
  else if(key==='photo')photo=value
  else {
    prefs[key]=value
    if(key==='model')document.body.dataset.vehicle=vehicles[value]
    write('preferences',prefs)
    audio()
  }
  dirty=true
  return true
}
function setMode(next){
  request++
  mode=next
  document.body.dataset.mode=next
  document.body.classList.remove('clean','hiddenPhoto')
  keys.clear()
  fingers.clear()
  if(next==='play'){
    hud(drive,prefs.metric,type,times,rank(),format(drive.elapsed))
    if(panel.open)panel.close()
    if(active&&type==='Tour')crossing.prepare(prefs)
  }
  audio()
  if(story)story.pause(next!=='play')
  dirty=true
}
function activateAudio(){
  if(!prefs.muted&&!sound.master)sound.start($('film'))
  else if(sound.ctx?.state==='suspended')sound.ctx.resume().catch(()=>{})
}
function launch(event=story?'Story':'Tour',s=0,replay=false){
  if(event==='Story'&&!replay&&!s&&story?.begun){setMode('play');story.open();return}
  if(event==='Tour')s=Math.min(s,START-1)
  drive={...createDrive(),s,origin:s,offset:0}
  movie.reset()
  delete document.body.dataset.finale
  if(replay){activateAudio();Object.assign(drive,{started:true,speed:43,gear:4})}
  type=event
  times=[]
  rivals=event==='Race'?grid():[]
  sound.reset()
  lastSave=s
  $('reveal').textContent=''
  setMode('play')
  if(event!=='Tour'&&event!=='Story')flash(event==='Race'?'Road race · 3 cars':'Time trial · 4 sectors')
}
const rank=()=>1+rivals.filter(r=>r.s>drive.s).length
function render(dt=0,input={}){
  telemetry.metric=prefs.metric
  draw(drive,input,dt,time,prefs.view,mode==='cars'?preview:prefs.model,
    {mode,photo,rivals,tour:type==='Tour',limited:prefs.limited})
  dirty=false
}
function savePhoto(){
  render()
  game.toBlob(blob=>{
    if(!blob)return
    const a=document.createElement('a')
    a.download='Drift Delirium '+Math.round(drive.s)+'m.png'
    a.href=URL.createObjectURL(blob)
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  })
}
const show=menu({
  get:()=>({...prefs,drive,rank:rank(),type,times,saved,best,photo,improved}),
  mode:setMode,change,savePhoto,launch,format,skip:()=>{movie.skip();setMode('play')},
  resume:()=>drive.finished?launch(type):setMode('play')
})
$('pause').onclick=()=>show()
$('sound').onclick=()=>{change('muted',!prefs.muted);activateAudio()}
document.addEventListener('keydown',e=>{
  const key=e.code
  if(!active||e.ctrlKey||e.metaKey||e.altKey||panel.open)return
  if(mode==='transfer'){if(key==='KeyW'||key==='ArrowUp')keys.add(key);return}
  if(key==='Space'||key.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(key==='Escape'){e.preventDefault();show();return}
  if(key==='KeyM')change('muted',!prefs.muted)
  if(key==='KeyF')keyFull()
  if(drive.finale){
    if(key==='KeyW'||key==='ArrowUp')keys.add(key)
    activateAudio()
    return
  }
  if(story?.busy)return void activateAudio()
  if(key==='KeyC')change('view',(prefs.view+1)%4)
  if(key==='KeyR'&&drive.started&&!drive.finale){recover(drive);flash(type==='Trial'?'Recovered +3 s':'Recovered')}
  if(key==='KeyH'&&!matchMedia('(pointer:coarse)').matches)document.body.classList.toggle('clean')
  keys.add(key)
  activateAudio()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
for(const button of document.querySelectorAll('[data-key]')){
  button.onpointerdown=e=>{
    activateAudio()
    button.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,button.dataset.key)
  }
  button.onlostpointercapture=button.onpointercancel=button.onpointerup=e=>fingers.delete(e.pointerId)
  button.oncontextmenu=e=>e.preventDefault()
}
function saveDrive(){
  if(type==='Tour'&&!drive?.finale&&drive?.started&&!drive.finished&&drive.s>5&&drive.s<LENGTH-10){
    saved=lastSave=drive.s
    write('drive',saved)
  }
}
function pauseOnHide(){if(mode==='play'){saveDrive();show()}}
window.addEventListener('blur',pauseOnHide)
window.addEventListener('pagehide',saveDrive)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOnHide()})
window.addEventListener('resize',()=>dirty=true)

function readInput(){
  const down=(a,b)=>keys.has(a)||keys.has(b)||[...fingers.values()].includes(b)
  return withPad({throttle:+down('KeyW','ArrowUp'),brake:+down('KeyS','ArrowDown'),
    steer:Number(down('KeyD','ArrowRight'))-Number(down('KeyA','ArrowLeft')),handbrake:keys.has('Space'),reverse:reversing()})
}
function tick(now){
  const dt=Math.min(.25,Math.max(0,(now-previous)/1000))
  previous=now
  if(mode==='play'){
    if(drive.finale?.phase!=='clip')time+=dt
    let input=readInput()
    if(story)input=story.input(input)
    const hits=drive.hits
    if(!story&&type==='Tour'&&drive.started&&drive.s>=START){
      if(!drive.finale){
        document.body.dataset.finale='true'
        for(const k of keys)if(k!=='KeyW'&&k!=='ArrowUp')keys.delete(k)
      }
      // Retain an already held throttle for the next world. Neither the
      // wheels nor the motor take control input while the director owns it.
      input={}
      approach(drive,dt)
      if(drive.finale.phase==='clip'&&movie.tick(drive,prefs.muted,prefs.limited)){
        requestAnimationFrame(tick)
        return
      }
      if(drive.finale.phase==='fallback')fallback(drive,dt)
    }else step(drive,input,story?dt*story.rate:dt)
    if(story)story.update(dt)
    if(drive.started)raceStep(rivals,dt)
    sound.update(drive,input)
    if(type==='Trial'&&hits!==drive.hits)flash('Rail strike  +1.5 s')
    if(type==='Trial'&&drive.s>=splits[times.length]){
      times.push(drive.elapsed)
      flash('Split 0'+times.length+'   '+format(drive.elapsed))
    }
    if(!drive.finale&&drive.s-lastSave>=60)saveDrive()
    notice-=dt
    if(notice<=0&&$('reveal').textContent)$('reveal').textContent=''
    hud(drive,prefs.metric,type,times,rank(),format(drive.elapsed))
    render(dt,input)
    if(drive.finished){
      improved=type==='Trial'&&(!best||drive.elapsed<best)
      if(improved){best=drive.elapsed;write('best',best)}
      if(type==='Tour'&&import.meta.env.VITE_GLITCH_URL){
        transfer()
        return
      }
      movie.reset()
      show('finish')
    }
  }else if(dirty)render()
  requestAnimationFrame(tick)
}
async function transfer(){
  // Preserve keyup events during the crossing, including a released throttle.
  mode='transfer'
  document.body.dataset.mode=mode
  audio()
  const entered=await crossing.enter(prefs,drive,keys,fingers,$('film'),()=>sound.clearTrail()).catch(()=>false)
  if(!entered){
    if(await open('glitch',import.meta.env))return
    movie.reset()
    show('finish')
    $('heading').textContent='Next course unavailable'
    requestAnimationFrame(tick)
    return
  }
  movie.reset()
  active=false
  // Keep pointer capture alive on a held Go button until the original touch ends.
  if(!fingers.size)document.body.style.display='none'
  draw=null
  sound.ctx?.close().catch(()=>{})
  game.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
}
async function boot(){
  // Alpine allows about 1.4 km for this. Finish in good time.
  patience(15000)
  const bar=document.querySelector('progress')
  DefaultLoadingManager.onProgress=(_,done)=>{bar.value=Math.min(93,4+done*1.32)}
  await document.fonts.ready
  hud=instruments()
  const vehicle=incomingVehicle()
  const [world]=await Promise.all([createWorld(game,$('film'),vehicle),loadAtlas()])
  if(vehicle)cars[0]=world.vehicleName
  draw=world
  try{await draw.prepare(prefs.model)}
  catch(error){if(waiting)throw error;prefs.model=0}
  preview=prefs.model
  document.body.dataset.vehicle=vehicles[prefs.model]
  if(STORY&&!waiting){
    sound.story=true
    const {chapter}=await import('./story/chapter.js')
    story=draw.story=await chapter({sound,prefs,stage:draw.stage,wake:activateAudio,show,vehicles,
      get drive(){return drive},launch(s,speed){launch('Story',s,true);Object.assign(drive,{speed,started:true})}})
  }
  $('loadMessage').textContent='Starting at Celestial Divide'
  bar.value=100
  if(waiting){
    drive={...createDrive(),origin:0}
    type='Tour'
    await draw.calmly(render)
    render()
    const {held,throttle,speed,gear,model,view,metric,limited,muted,lens,offset,yaw,steer,wheels,surface}=await arrive()
    await draw.prepare(model)
    Object.assign(prefs,{model,view,metric,limited,muted})
    active=true
    launch()
    Object.assign(drive,{speed,gear,started:speed>0})
    if(lens&&(vehicle||model>=3)){
      Object.assign(drive,{offset,yaw,steer:Math.max(-1,Math.min(1,steer/.33)),entry:entryPose(lens,view),wheels,surface})
    }
    for(const code of held)keys.add(code)
    if(throttle)carryThrottle(fingers)
    activateAudio()
    render()
    presented()
  }else{
    active=true
    if(story)story.open()
    else launch()
  }
  requestAnimationFrame(now=>{previous=now;tick(now)})
}
boot().catch(e=>{
  unavailable()
  console.error(e)
  $('loadMessage').textContent='Course unavailable. Check WebGL 2 and reload.'
})
