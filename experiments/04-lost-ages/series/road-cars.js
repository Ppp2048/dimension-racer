import {cars,loose,spec} from './cars.js'
import {assists,feel} from './physics.js'

/*
  The same real figures for the three worlds that bring their own solver:
  the Alpine chassis, and the Jolt wheels under the Unfinished World and
  Living Wilds. Each reads its numbers here instead of a generic car's.
*/
const clamp=(x,a,b)=>x<a?a:x>b?b:x
const fastest={porsche:330,aventador:350,daytona:340,carbon:400,zonda:325,amg:284,nocturne:290,fastback:215,hybrid:230}
// Read here, because not every world carries the shared motor code.
const initial=new URLSearchParams(globalThis.location?.search).get('vehicle')
const vehicle=()=>globalThis.document?.body?.dataset?.vehicle??initial
const known=id=>Object.hasOwn(cars,id||'')
let help,when=-1e9
export function aids(){
  const now=globalThis.performance?.now?.()??0
  if(!help||now-when>250){help=assists();when=now}
  return help
}

// Alpine. Its stock cars and its traffic keep the original tables.
const chassis=new Map()
function alpine(id,cfg,stock){
  if(!chassis.has(id)){
    const c=cars[id]
    chassis.set(id,{
      cfg:{...cfg,wb:c.wb,front:c.front,height:c.cg,drive:c.awd,redline:c.redline,gears:c.top,
        inertia:1.02*c.wb*c.wb*c.front*(1-c.front),
        aero:c.down/c.mass/69.44**2,delivery:Math.max(.035,c.lag),
        corner:clamp(11.2*6.4/c.edge,7.4,14),spring:clamp(1+(.46-c.cg)*1.6,.78,1.2),
        brakes:clamp(c.front+.17,.55,.74)},
      car:{...stock,power:c.power/.7457,weight:c.mass,speed:fastest[id],grip:1.08*c.mu/1.17}
    })
  }
  return chassis.get(id)
}
export const setupOf=(s,cfg,stock)=>!s.driver&&known(vehicle())?alpine(vehicle(),cfg,stock).cfg:cfg
export const carOf=(s,cfg,stock)=>!s.driver&&known(vehicle())?alpine(vehicle(),cfg,stock).car:stock
export function tellAlpine(s,surface='tarmac'){
  if(s.driver)return
  Object.assign(feel,{sliding:clamp(Math.max(Math.abs(s.rearSlip),Math.abs(s.frontSlip))/.16-.55,0,1)*(Math.abs(s.vel)>3?1:0),
    spin:s.tcs,lock:Math.max(s.hand*(s.vel>2?1:0),aids().abs?s.abs*.35:s.abs),speed:Math.hypot(s.vel,s.sideVel),
    shift:s.shift,throttle:s.throttle,loose:0,surface,when:globalThis.performance?.now?.()??0})
}

// Jolt. mass and wheel positions are the engine's own, so real cars appear
// as ratios to the 911 the route was built around.
const table=new Map()
export function jolt(world){
  const id=vehicle(),key=world+id
  if(!table.has(key)){
    const c=spec(id),earth=world==='wilds'?(loose[id]??1):1
    table.set(key,{top:c.top,redline:c.redline,power:c.power*1000*.893/c.mass,vmax:(known(id)?fastest[id]:330)/3.6,
      shift:c.shift,lag:Math.max(.035,c.lag),
      friction:clamp(c.mu/1.17*Math.sqrt(earth),.78,1.22),
      // Tyres that peak at a small angle answer the wheel sooner.
      bite:16*clamp(6.4/c.edge,.72,1.25),
      // A light nose washes out less; a light tail comes round sooner.
      balance:clamp((.5-c.front)*.28,-.05,.04),
      // Weight thrown forward by braking works the front tyres harder.
      dive:clamp(c.front+c.cg/c.wb*.66-.5,-.08,.12),
      awd:c.awd,brake:clamp(c.mu/1.17,.8,1.2)})
  }
  return table.get(key)
}
/** Share of drive at one wheel, against an even four-way split. */
export function share(car,front,gas,slide){
  if(gas<=0||slide)return 1
  return 1+.6*((front?car.awd:1-car.awd)*2-1)
}
export function tellJolt(v,input,world,spin,lock){
  const slip=clamp(v.slip/6-.18,0,1),fast=Math.abs(v.speed)
  Object.assign(feel,{sliding:slip*(fast>3?1:0),spin,lock:input.slide&&fast>2?1:lock,speed:fast,shift:v.box.shift,
    throttle:Math.max(0,input.gas),loose:world==='wilds'?.6:0,surface:world,when:globalThis.performance?.now?.()??0})
}
