import {linked,warm,leave,observe,enter,fail} from '../../dimension-loop/link'
import {crossingFrame} from './crossing-frame.js'
import { DefaultLoadingManager } from 'three'
import { createWorld } from './world.js'
import { createDrive, step, recover } from './drive.js'
import { Sound } from './sound.js'
import { LENGTH, splits } from './course.js'
import { instruments } from './instruments.js'
import { menu } from './panel.js'
import { grid, raceStep } from './race.js'

const $=id=>document.getElementById(id)
const game=$('game'),panel=$('panel'),sound=new Sound()
const keys=new Set(),fingers=new Map()
const crossing=crossingFrame(import.meta.env.VITE_CELESTIAL_URL,'crossing')
let active=false
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('dimension-sp.alpine.3km.v1.'+key))??fallback}catch{return fallback}
}
function write(key,value){
  try{localStorage.setItem('dimension-sp.alpine.3km.v1.'+key,JSON.stringify(value))}catch{/* Session only. */}
}
const prefs={model:0,view:0,muted:false,metric:false,limited:matchMedia('(prefers-reduced-motion: reduce)').matches,...read('preferences',{})}
let drive,type='Tour',mode='loading',draw,hud,notice=0,times=[],rivals=[],improved=false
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
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else document.documentElement.requestFullscreen?.().then(()=>{
    if(matchMedia('(pointer:coarse)').matches)screen.orientation?.lock?.('landscape').catch(()=>{})
  }).catch(()=>{})
}
function change(key,value){
  if(key==='full')return fullscreen()
  if(key==='preview')preview=value
  else if(key==='photo')photo=value
  else {
    prefs[key]=value
    write('preferences',prefs)
    audio()
  }
  dirty=true
}
function setMode(next){
  mode=next
  document.body.dataset.mode=next
  document.body.classList.remove('clean','hiddenPhoto')
  keys.clear()
  fingers.clear()
  if(next==='play'){
    hud(drive,prefs.metric,type,times,rank(),format(drive.elapsed))
    if(panel.open)panel.close()
    if(!linked&&active&&type==='Tour')crossing.prepare(prefs)
  }
  audio()
  dirty=true
}
function activateAudio(){
  if(!prefs.muted&&!sound.master)sound.start()
  else if(sound.ctx?.state==='suspended')sound.ctx.resume().catch(()=>{})
}
function launch(event='Tour',s=0){
  drive={...createDrive(),s,origin:s,offset:event==='Tour'&&s===0?1.62:0}
  type=event
  times=[]
  rivals=event==='Race'?grid():[]
  sound.reset(s)
  lastSave=s
  $('reveal').textContent=''
  setMode('play')
  if(event!=='Tour')flash(event==='Race'?'Road race · 3 cars':'Time trial · '+splits.length+' sectors')
}
const rank=()=>1+rivals.filter(r=>r.s>drive.s).length
function render(dt=0,input={}){
  draw(drive,input,dt,time,prefs.view,mode==='cars'?preview:prefs.model,
    {mode,photo,rivals,limited:prefs.limited})
  dirty=false
}
function savePhoto(){
  render()
  game.toBlob(blob=>{
    if(!blob)return
    const a=document.createElement('a')
    a.download='Dimension SP '+Math.round(drive.s)+'m.png'
    a.href=URL.createObjectURL(blob)
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  })
}
const show=menu({
  get:()=>({...prefs,drive,rank:rank(),type,times,saved,best,photo,improved}),
  mode:setMode,change,savePhoto,launch,format,
  resume:()=>drive.finished?launch(type):setMode('play')
})
$('pause').onclick=()=>show()
$('sound').onclick=()=>{change('muted',!prefs.muted);activateAudio()}
document.addEventListener('keydown',e=>{
  const key=e.code
  if(!active||e.ctrlKey||e.metaKey||e.altKey||panel.open)return
  if(mode==='transfer'){keys.add(key);return}
  if(key==='Space'||key.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(key==='Escape'){e.preventDefault();show();return}
  if(key==='KeyM')change('muted',!prefs.muted)
  if(key==='KeyF')fullscreen()
  if(key==='KeyC')change('view',(prefs.view+1)%3)
  if(key==='KeyR'&&drive.started){recover(drive);flash(type==='Trial'?'Recovered +3 s':'Recovered')}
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
  if(type==='Tour'&&drive?.started&&!drive.finished&&drive.s>5&&drive.s<LENGTH-10){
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
  return {throttle:+down('KeyW','ArrowUp'),brake:+down('KeyS','ArrowDown'),
    steer:Number(down('KeyD','ArrowRight'))-Number(down('KeyA','ArrowLeft')),handbrake:keys.has('Space')}
}
observe(()=>({s:drive?.s,speed:drive?.speed,model:prefs.model,mode,steer:drive?.steer}))
function tick(now){
  const dt=Math.min(.25,Math.max(0,(now-previous)/1000))
  previous=now
  if(mode==='play'){
    time+=dt
    const input=readInput(),hits=drive.hits
    step(drive,input,dt)
    if(drive.started)raceStep(rivals,dt)
    sound.update(drive,input)
    if(type==='Trial'&&hits!==drive.hits)flash('Rail strike  +1.5 s')
    if(type==='Trial'&&drive.s>=splits[times.length]){
      times.push(drive.elapsed)
      flash('Split 0'+times.length+'   '+format(drive.elapsed))
    }
    if(drive.s-lastSave>=60)saveDrive()
    notice-=dt
    if(notice<=0&&$('reveal').textContent)$('reveal').textContent=''
    hud(drive,prefs.metric,type,times,rank(),format(drive.elapsed))
    render(dt,input)
    if(linked&&type==='Tour'&&drive.s>2100)warm(prefs.model,prefs.limited)
    if(drive.finished){
      improved=type==='Trial'&&(!best||drive.elapsed<best)
      if(improved){best=drive.elapsed;write('best',best)}
      if(type==='Tour'&&(linked||import.meta.env.VITE_CELESTIAL_URL)){
        transfer()
        return
      }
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
  if(linked){leave(prefs,drive.speed,drive.gear);return}
  const entered=await crossing.enter(prefs,drive,keys,fingers)
  if(!entered){
    show('finish')
    $('heading').textContent='Next course unavailable'
    requestAnimationFrame(tick)
    return
  }
  active=false
  // Keep pointer capture alive on a held Go button until the original touch ends.
  if(!fingers.size)document.body.style.display='none'
  draw=null
  sound.ctx?.close().catch(()=>{})
  game.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
}
async function boot(){
  const bar=document.querySelector('progress')
  DefaultLoadingManager.onProgress=(_,done)=>{bar.value=Math.min(93,4+done*1.32)}
  await document.fonts.ready
  hud=instruments()
  draw=await createWorld(game)
  $('loadMessage').textContent='Starting at Valdora'
  bar.value=100
  const state=linked?await enter():null
  if(state){
    const {model,metric,view,muted,limited}=state
    Object.assign(prefs,{model,metric,view,muted,limited})
  }
  active=true
  launch()
  if(state){
    Object.assign(drive,{speed:state.speed,gear:state.gear,started:state.speed>0})
    for(const code of state.held)keys.add(code)
    if(state.speed)activateAudio()
    render()
  }
  requestAnimationFrame(now=>{previous=now;tick(now)})
}
boot().catch(e=>{
  fail()
  console.error(e)
  $('loadMessage').textContent='Course unavailable. Check WebGL 2 and reload.'
})
