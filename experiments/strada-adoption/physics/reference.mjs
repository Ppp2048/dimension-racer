// Node-only adapter. Resolve exactly four source blobs from the commit, never HEAD.
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { dt } from '../../jolt-vehicle-integration/vehicle.ts'

export const pin='49c6e860c5370dbeac152e8b1a59f57cb88c219a'
const root=process.env.STRADA_ROOT||'E:/strada-reference'
const modules=['chassis.js','ride.js','thermals.js','casing.js']
let chassis,road
async function load(){
  const hooks=registerHooks({
    resolve(spec,ctx,next){
      if(spec==='strada:chassis.js')return {url:spec,shortCircuit:true}
      if(!ctx.parentURL?.startsWith('strada:'))return next(spec,ctx)
      const file=spec.slice(2)
      if(modules.includes(file))return {url:'strada:'+file,shortCircuit:true}
      if(['motor.js','route.js','bays.js','road-detail.js'].includes(file))
        return {url:new URL('./road.mjs',import.meta.url).href,shortCircuit:true}
      throw Error('Unexpected Strada dependency '+spec)
    },
    load(url,ctx,next){
      if(!url.startsWith('strada:'))return next(url,ctx)
      const source=execFileSync('git',['-C',root,'show',pin+':src/'+url.slice(7)],{encoding:'utf8'})
      return {format:'module',source,shortCircuit:true}
    }
  })
  try{chassis=await import('strada:chassis.js');road=await import('./road.mjs')}
  finally{hooks.deregister()}
}

export async function reference(f,limited){
  if(f.graph||f.name==='wall')throw Error('C has no world contact or graph ownership')
  if(!chassis)await load()
  road.bind(f)
  const s={carId:0,car:road.lineup[0],time:0,d:13,l:0,cover:0,rain:0,wetness:0,
    manual:false,autopilot:f.assist,assist:'sport',event(){},
    get kmh(){return Math.abs(this.vel)*3.6},setRatio(snap){return chassis.setRatio(this,snap)}}
  chassis.resetChassis(s)
  return {
    step(input){
      s.time+=dt
      s.wetness=s.rain=f.wet(s.d)
      // Context run only. Approximate Drive's 26/(4/R) bend speed from spawn.
      const gas=limited?road.clamp((Math.sqrt(6.5*f.radii[0])-s.vel)*.95,-1,1):input.gas
      chassis.stepChassis(s,{throttle:Math.max(0,gas),brake:Math.max(0,-gas),turn:-input.turn,hand:0},dt)
      chassis.suspension(s,dt)
    },
    read(){
      const wheels=s.ride.wheels
      return {s:s.d,d:Math.abs(s.l),u:s.vel,v:s.sideVel,r:-s.rot,lock:-s.steer,
        speed:Math.hypot(s.vel,s.sideVel),grip:Math.max(...wheels.map(w=>w.contactUse)),
        state:[s.d,s.l,s.vel,s.sideVel,s.rot,s.yaw,s.steer,s.gear,s.rpm,s.heave,s.pitch,s.roll,
          s.frontSlip,s.rearSlip,...wheels.flatMap(w=>[w.travel,w.load,w.contactUse])]}
    },
    dispose(){road.bind(null)}
  }
}
