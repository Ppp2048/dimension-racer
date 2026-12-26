import type {Powertrain} from '../presentation-prototype/audio/signal'
import {labels,validCar} from './chapters.mjs'
export {labels}

// The six chapters run as siblings. Only the host decides the next destination.
type MotorState=Pick<Powertrain,'rpm'|'load'|'throttle'|'shiftCut'|'rolling'|'speed'>
export type Settings={motor?:MotorState,model:number,view:number,metric:boolean,limited:boolean,muted:boolean,assist?:boolean,damage?:import('./damage').Wear}
export type ArchiveState={lateral:number,yaw:number,side:number,steer:number,roll:number,turn:number}
export type State=Settings & {speed:number,gear:number,held:string[],archive?:ArchiveState}
const params=new URLSearchParams(location.search)
const host=params.get('journey')
const separate=location.protocol==='http:'&&['127.0.0.2','127.0.0.3'].includes(location.hostname)
  &&host==='http://127.0.0.1:'+location.port
export const linked=window!==parent&&(host===location.origin||separate)&&params.has('loop')
const requested=Number(params.get('car'))
export let model:number=linked&&validCar(requested)?requested:0
const send=(type:string,data:object={})=>{if(linked&&host)parent.postMessage({type,...data},host)}
export const forwardMotor=linked&&params.get('motor')==='host'?
  (packet:Float32Array,gain:number)=>send('loop:motor',{packet,gain}):undefined
// Also propagate mute between physics packets (flight, map or paused).
export function motorMuted(value:boolean){
 if(forwardMotor)send('loop:mute',{value})
}
export function motorState({rpm,load,throttle,shiftCut,rolling,speed}:Powertrain):MotorState{
 return {rpm,load,throttle,shiftCut,rolling,speed}
}
// Only relay handoff state. Controls are sampled locally by the original driver.
if(linked&&separate){
  const handoff=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'])
  window.addEventListener('keydown',e=>{
    if(!('fromPhone' in e)&&handoff.has(e.code)&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)send('loop:key',{code:e.code,down:true})
  },true)
  window.addEventListener('keyup',e=>!('fromPhone' in e)&&handoff.has(e.code)&&send('loop:key',{code:e.code,down:false}),true)
  window.addEventListener('pointerdown',e=>{
    const key=(e.target as Element)?.closest?.<HTMLElement>('[data-key]')?.dataset.key
    if(key==='KeyW'||key==='ArrowUp')send('loop:pedal',{id:e.pointerId,down:true})
  },true)
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    window.addEventListener(type,e=>send('loop:pedal',{id:(e as PointerEvent).pointerId,down:false}),true)
  }
  window.addEventListener('message',e=>{
    if(e.origin===host&&e.source===parent&&e.data?.type==='loop:release')
      window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowUp'}))
  })
  window.addEventListener('unhandledrejection',fail)
}
if(linked)window.addEventListener('message',event=>{
  if(event.source!==parent||event.origin!==host||event.data?.type!=='loop:retire')return
  // Keep pointer capture on a held pedal. Only the receiving speedometer
  // should be legible while the two chase cameras overlap.
  const hud=document.querySelector<HTMLElement>('#race,#hud')
  if(hud)hud.style.opacity='0'
})
export function chooseCar(index:number){
 if(!validCar(index))return
 model=index
 send('loop:car',{model})
}
// A cold destination may still be compiling after an accelerated drive.
 // Keep the portal alive at a low cadence while the finished driver is parked.
export let awaitingRoad=false
if(linked)addEventListener('message',e=>{
 if(e.source!==parent||e.origin!==host)return
 if(e.data?.type==='loop:unload'&&sent&&params.get('chapter')==='valdora'){
   const gl=document.querySelector('canvas')?.getContext('webgl2')
   gl?.getExtension('WEBGL_lose_context')?.loseContext()
 }
 if(e.data?.type==='loop:await')awaitingRoad=true
 if(e.data?.type==='loop:stop'||e.data?.type==='loop:retire')awaitingRoad=false
})

// Ignore warm-up and garage frames. Only motion in a live driver can
// notify the host. Crossing into another world will not start a new play.
let waitingForDrive=linked&&params.has('play')
export function moving(speed:number){
 if(waitingForDrive&&Math.abs(speed)>=1&&!document.hidden){
   waitingForDrive=false
   send('loop:moving')
 }
}

export function garageReady(){send('loop:garage')}
export function testPlaying(on:boolean){send('loop:listening',{on})}

// The phone sends a complete five-button state. Reapply it to the new
// driver on first paint, independently of physical keyboard handoffs.
if(linked){
 const codes=['KeyW','KeyS','KeyA','KeyD','Space']
 const actions=new Map([['mute','KeyV'],['lights','KeyL'],['recover','KeyR'],['camera','KeyC'],['assist','KeyF'],['pause','Escape'],['suspend','Escape']])
 let held=0
 const key=(code:string,down:boolean)=>window.dispatchEvent(Object.assign(
   new KeyboardEvent(down?'keydown':'keyup',{code,cancelable:true}),{fromPhone:true}))
 addEventListener('message',event=>{
   if(event.source!==parent||event.origin!==host||event.data?.type!=='loop:pad')return
   const {mask,action}=event.data
   const menu=document.querySelector<HTMLDialogElement>('#tourMenu[open]')
   const pit=document.querySelector('#pit:not(.fired)')
   if(Number.isInteger(mask)&&mask>=0&&mask<32){
     const next=menu||pit?0:mask
     codes.forEach((code,i)=>{if((held^next)&(1<<i))key(code,!!(next&(1<<i)))})
     held=next
     return
   }
   if(menu){
     if(action==='resume')menu.requestClose()
     return
   }
   if(pit&&(action==='closer'||action==='wider'||action==='fit')){
     const lens=action==='closer'?'in':action==='wider'?'out':'fit'
     pit.querySelector<HTMLButtonElement>('[data-lens="'+lens+'"]')?.click()
     return
   }
   if(pit&&(action==='next'||action==='previous')){
     pit.querySelector<HTMLButtonElement>('[data-swap="'+(action==='next'?1:-1)+'"]')?.click()
     return
   }
   const code=pit?(action==='listen'?'KeyT':action==='engine'?'KeyE':action==='lights'?'KeyH':undefined):actions.get(action)
   if(code){key(code,true);key(code,false)}
 })
}
export function enter(refresh?:()=>void,fit?:(index:number)=>Promise<void>){
 return new Promise<State>(resolve=>{
   const ready=()=>send('dimension:ready',{title:document.title,model})
   function receive(e:MessageEvent){
     if(e.origin!==host||e.source!==parent)return
     if(e.data?.type==='loop:refresh'){refresh?.();return}
     if(e.data?.type==='loop:fit'&&fit&&validCar(e.data.model)){
       fit(e.data.model).then(ready,fail)
       return
     }
     if(e.data?.type!=='dimension:enter')return
     window.removeEventListener('message',receive)
     resolve(e.data)
   }
   window.addEventListener('message',receive)
   ready()
 })
}
let last='',sent=false
// Frame is actually submitted before the host uncovers this renderer.
export function painted(){requestAnimationFrame(()=>send('loop:paint'))}
export function menuVisible(value:boolean,options?:{muted:boolean,metric:boolean,assist:boolean}){
 send('loop:paused',{value,muted:options?.muted,metric:options?.metric,assist:options?.assist})
}
export function requestMenu(){send('loop:menu')}
export function restart({metric,muted,assist}:{metric:boolean,muted:boolean,assist:boolean}){
 send('loop:restart',{metric,muted,assist})
}
// The Sphinx bore crosses a title boundary in place. No entry or state transfer.
export function reachedForest(){send('loop:forest')}
let protectedView=false,approaching=false
export function refreshRoad(){
 if(approaching)return
 approaching=true
 send('loop:approach')
}
export function protectFlyby(s:number){
 if(s>3640)refreshRoad()
 const hold=s>=1720&&s<2750
 if(hold!==protectedView){
   protectedView=hold
   send('loop:flyby',{hold})
 }
}
export function warm(car:number,limited:boolean){
 const id=car+'/'+limited
 if(linked&&!sent&&last!==id){
   send('loop:warm',{model:car,limited})
   last=id
 }
}
export function leave(settings:Settings,speed:number,gear:number,archive?:ArchiveState){
 if(!linked||sent)return
 sent=true
 send('loop:exit',{settings,speed,gear,archive})
}
// Opt-in, read-only instrumentation for browser checks.
export function observe(read:()=>object){
 if(linked&&params.has('inspect'))Object.assign(window,{loopRead:read})
}
export function fail(){
 if(linked)send('dimension:failed')
}
