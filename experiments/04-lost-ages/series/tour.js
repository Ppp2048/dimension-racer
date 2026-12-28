import {ids} from './dynamics.js'

export const telemetry={rpm:900,gear:1,metric:true}
// A strip gives one fixed burst. Lifting off or braking cuts the thrust
// but the clock keeps running, as it would on a real shot of nitrous.
export const SHOT=1.7,THRUST=9
export class Burst {
  left=0
  pushing=false
  fire(){this.left=SHOT}
  step(speed,gas,brake,dt){
    if(!(dt>0&&dt<=.25)||this.left<=0){this.pushing=false;return 0}
    const use=Math.min(dt,this.left)
    this.left=this.left-dt<1e-8?0:this.left-dt
    // Eased pedals fade towards zero without reaching it.
    this.pushing=gas>.2&&!(brake>.05)&&speed>3
    return this.pushing?THRUST*Math.min(1,gas*1.4)*use/dt:0
  }
}

// The paper city is one long run of fast bends. Ease the shove off before it
// carries the car past the speed those bends can hold.
const ceilings={paper:62}
export const headroom=(world,speed)=>Math.max(.08,Math.min(1,((ceilings[world]??110)-speed)/14))

const worlds=['alpine','celestial','glitch','paper','desert','wilds']
const awards=[
 ['First ignition','Drive over a boost strip'],
 ['Double century','Reach 200 km/h'],
 ['Grand tour','Drive in all six worlds'],
 ['Full collection','Drive all eight touring cars']
]
const key='dimension-sp/medals-1'
const read=()=>{try{return new Set(JSON.parse(localStorage.getItem(key))||[])}catch{return new Set()}}
const earned=read()
function counts(){
 return [+earned.has('boost'),+earned.has('speed'),worlds.filter(w=>earned.has(w)).length,ids.filter(v=>earned.has(v)).length]
}
const goals=[1,1,6,8]
export function trophies(){
 const score=counts()
 return awards.map(([title,info],i)=>
  '<li class="'+(score[i]>=goals[i]?'won':'')+'"><b>'+title+'</b> · '+score[i]+'/'+goals[i]+'<br>'+info+'</li>').join('')
}
const valid=new Set([...ids,...worlds,'boost','speed'])
function merge(items){
 const prev=counts()
 let changed=false
 for(const item of items)if(valid.has(item)&&!earned.has(item)){earned.add(item);changed=true}
 if(!changed)return
 if(!document.body.classList.contains('sp-story'))try{localStorage.setItem(key,JSON.stringify([...earned]))}catch{}
 counts().forEach((n,i)=>{
  if(n===goals[i]&&prev[i]<n&&badge){
   badge.textContent='★ '+awards[i][0]
   clearTimeout(hide)
   hide=setTimeout(()=>badge.textContent='',3000)
  }
 })
}
let badge,hide,panel,meter,streaks,pen,lastInput=0
const shot=new Burst()
const local=/^(localhost|127\.0\.0\.1)$/
/** Send a message to the page that hosts the tour. */
export function relay(message){
 if(window===top)return
 const origin=location.ancestorOrigins?.[location.ancestorOrigins.length-1]||new URL(document.referrer||location.href).origin
 if(origin===location.origin||local.test(location.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1):5198$/.test(origin))top.postMessage(message,origin)
}
const share=()=>relay({spAwards:[...earned]})
export const trusted=e=>(e.origin===location.origin||local.test(location.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1):(519[5-8]|5250|5260)$/.test(e.origin))&&(window===top||e.source===top)
if(typeof window!=='undefined'){
 addEventListener('message',e=>{
   if(!e.data?.spAwards||!Array.isArray(e.data.spAwards)||e.data.spAwards.length>16)return
   if(e.origin!==location.origin&&!(local.test(location.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1):(519[5-8]|5250|5260)$/.test(e.origin)))return
   if(window!==top&&e.source!==top)return
   merge(e.data.spAwards)
   if(window===top&&e.source!==window)e.source?.postMessage({spAwards:[...earned]},e.origin)
 })
 addEventListener('storage',e=>{if(e.key===key)merge(read())})
}
export const live=()=>performance.now()-lastInput<300&&!document.querySelector('dialog[open]')
export function ignite(){
 if(!live())return false
 shot.fire()
 return true
}
export const burst=()=>live()&&shot.left>0?(shot.pushing?1:.22)*Math.min(1,shot.left*4):0
export function pauseNitro(){
 if(panel)panel.style.opacity=streaks.style.opacity='0'
}
function controls(){
 streaks=document.createElement('canvas');streaks.id='sp-streaks'
 streaks.width=480;streaks.height=270
 streaks.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;opacity:0;mix-blend-mode:screen'
 pen=streaks.getContext('2d')
 panel=document.createElement('div')
 panel.id='sp-boost'
 panel.setAttribute('aria-hidden','true')
 panel.innerHTML='<b>BOOST</b><i><i></i></i>'
 panel.style.cssText='position:fixed;top:13%;left:50%;width:132px;margin-left:-66px;opacity:0;pointer-events:none;z-index:4;color:#eaf7ff;text-align:center;font:italic 700 22px/1 "Barlow Condensed",Barlow,system-ui;letter-spacing:.16em;text-shadow:0 0 14px #2f9dff,0 1px 3px #000a'
 meter=panel.lastChild
 meter.style.cssText='display:block;height:3px;margin-top:7px;background:#ffffff2e;transform:skewX(-24deg);overflow:hidden'
 meter.firstChild.style.cssText='display:block;height:100%;background:linear-gradient(90deg,#3f7bff,#8fe6ff);transform-origin:0 0'
 badge=document.createElement('div');badge.id='sp-badge'
 badge.setAttribute('role','status')
 badge.style.cssText='position:fixed;top:31%;left:0;width:100%;text-align:center;color:#fff0ba;text-shadow:0 1px 5px #000;pointer-events:none;z-index:5;font:bold 16px system-ui'
 document.body.append(streaks,panel,badge)
 share()
}
const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
const rays=Array.from({length:64},(_,i)=>({a:i*2.39996,r:(i*.618)%1,v:.7+(i*.377)%1,w:.5+(i*.713)%1.1}))
let shown=false
export function overlay(level,dt){
 if(!panel)return
 if(level<.02){
   if(shown){shown=false;panel.style.opacity=streaks.style.opacity='0'}
   return
 }
 shown=true
 panel.style.opacity=String(Math.min(1,level*1.6))
 meter.firstChild.style.transform='scaleX('+(shot.left/SHOT).toFixed(3)+')'
 if(calm)return
 streaks.style.opacity=(level*.8).toFixed(3)
 const {width:w,height:h}=streaks
 pen.clearRect(0,0,w,h)
 for(const ray of rays){
   // Keep the road ahead clear. Streaks live in the outer half of the view.
   ray.r=(ray.r+ray.v*dt*1.9)%1
   const r=.5+.75*ray.r,len=.05+.2*ray.r
   const x=Math.cos(ray.a),y=Math.sin(ray.a)
   pen.strokeStyle='rgba(176,220,255,'+(.62*Math.sin(Math.PI*ray.r)*level).toFixed(3)+')'
   pen.lineWidth=ray.w*(.5+ray.r)
   pen.beginPath()
   pen.moveTo(w/2+x*r*w*.5,h*.46+y*r*h*.56)
   pen.lineTo(w/2+x*(r+len)*w*.5,h*.46+y*(r+len)*h*.56)
   pen.stroke()
 }
}
export function boost(world,speed,gas,brake,dt,rpm,gear){
 if(typeof window==='undefined'||!document.body)return 0
 telemetry.rpm=rpm
 telemetry.gear=gear
 const {mode,vehicle}=document.body.dataset
 if(['standby','transfer','loading','pause','menu'].includes(mode))return 0
 telemetry.speed=speed
 telemetry.gas=Number(gas)||0
 telemetry.brake=Number(brake)||0
 telemetry.world=world
 telemetry.at=performance.now()
 if(!panel&&speed<2.99)return 0
 if(!panel)controls()
 lastInput=performance.now()
 const force=shot.step(speed,gas,brake,dt)*headroom(world,speed)
 if(speed>3&&(!earned.has(world)||(ids.includes(vehicle)&&!earned.has(vehicle))||(force&&!earned.has('boost'))||(speed>=200/3.6&&!earned.has('speed')))){
   merge([world,vehicle,force?'boost':'',speed>=200/3.6?'speed':''])
   share()
 }
 return force
}
