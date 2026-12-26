import {condition} from './damage'
import {roadGuard} from './stability'
import {Euler,MathUtils,Vector3} from 'three'
import {Sport} from '../strada-adoption/playable/pass/power'
import {mass} from '../jolt-vehicle-integration/vehicle'
import {isPass} from '../strada-adoption/playable/pass/route'
import type {Drive} from '../jolt-vehicle-integration/drive'
import type {Controls} from '../strada-adoption/input'
import type {Powertrain} from '../presentation-prototype/audio/signal'
import type {State} from './link'

// New road, new Jolt body. Apply incoming longitudinal momentum at its centre.
// Let the suspension, gearbox and tyre forces handle the next fixed tick.
export function inherit(d:Drive,controls:Controls,state:State,motor?:Powertrain){
 const a=d.car,forward=new Vector3(0,0,1).applyQuaternion(a.pose.q)
 if(a instanceof Sport){
   if(motor&&state.motor&&state.speed>0){
     const {rpm,throttle,load,shiftCut,rolling,speed}=state.motor
     const gear=state.gear
     Object.assign(motor,{rpm,gear,throttle,load,shiftCut,rolling,speed})
     Object.assign(a.box,{rpm,gear,throttle,load,cut:shiftCut})
   }
   a.tourGrip=true
   condition(d).restore(state.damage)
   a.stabilize=roadGuard(d,a)
   d.useLaneWidth=true
   // Match the receiving Celestial bend (~49 m/s) on Valdora's straight.
   // Spread deceleration over the approach instead of shedding it on entry.
   const finish=d.course.lanes.at(-1)
   if(d.course.start.road.id.startsWith('human/')&&finish&&isPass(finish)){
     finish.limit=finish.limit.map((v,i)=>Math.min(v,Math.sqrt(48**2+12*Math.max(0,finish.length-20-i))))
   }
 }
 // Respect the receiving pass's braking envelope even when the previous straight ends flat out.
 const entry=isPass(d.lane)?d.lane.limit[Math.ceil(d.s)]:83
 const speed=Math.max(0,Math.min(83,state.speed,entry))
 a.engine.push(forward.multiplyScalar(mass*(speed-a.speed)),a.pose.p)
 a.pose=a.engine.read()
 a.speed=speed
 // Preserve the line through the archive, including a driver steering off
 // centre. Express the pose in the tangent frame of the receiving slope.
 const t=state.archive
 if(t&&d.lane.road.id==='lost-ages/road-0'&&isPass(d.lane)&&a.engine.correct&&
    [t.lateral,t.yaw,t.side,t.steer,t.roll,t.turn].every(Number.isFinite)){
   const clamp=MathUtils.clamp
   const x=clamp(t.lateral,-4.26,4.26),g=d.lane.profile[13].g
   const pitch=Math.atan(g),heading=clamp(t.yaw,-1.35,1.35)
   const {p,q,velocity,spin}=a.pose
   p.x+=x
   q.setFromEuler(new Euler(pitch,0,0)).multiply(
      q.clone().setFromEuler(new Euler(0,Math.PI-heading,clamp(t.roll,-.32,.32),'YXZ')))
   const along=speed*Math.cos(heading)
   velocity.set(clamp(t.side,-22,22),along*Math.sin(pitch),-along*Math.cos(pitch))
   spin.y=clamp(t.turn,-3,3)
   a.steer=clamp(t.steer,-.54,.54)
   a.yaw=Math.PI-heading
   a.engine.correct(a.pose,true)
 }
 for(const code of state.held)controls.down(new KeyboardEvent('keydown',{code}))
}
