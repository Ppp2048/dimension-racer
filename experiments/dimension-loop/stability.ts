import {condition} from './damage'
import {Euler,Vector3} from 'three'
import type {Drive} from '../jolt-vehicle-integration/drive'
import {wrap} from '../jolt-vehicle-integration/drive'
import {dt} from '../jolt-vehicle-integration/vehicle'
import {clamp} from '../jolt-vehicle-integration/track'
import {isPass,sample,smooth} from '../strada-adoption/playable/pass/route'
import type {Sport} from '../strada-adoption/playable/pass/power'

// Linked Tour only. Resolve against the current ribbon after Jolt's contact
// solve, before Drive commits a junction or samples its next steering target.
export function roadGuard(d:Drive,car:Sport){
  const damage=condition(d)
  const side=new Vector3(),forward=new Vector3(),angles=new Euler(0,0,0,'YXZ')
  return ()=>{
    const lane=d.lane
    if(!isPass(lane)||!car.tourGrip||!car.engine.correct)return
    const {p,q,velocity,spin}=car.pose
    const r=sample(lane,d.s)
    const c=Math.cos(r.a),s=Math.sin(r.a)
    side.set(c,0,s)
    forward.set(s,0,-c)
    const offset=(p.x-r.p.x)*c+(p.z-r.p.z)*s
    const x=Math.abs(offset),sign=Math.sign(offset)
    const along=velocity.dot(forward),outward=velocity.dot(side)*sign
    angles.setFromQuaternion(q,'YXZ')
    const heading=wrap(angles.y+r.a-Math.PI)
    // Allow for both corners of the 1.82 x 4 m hull, even in a slide.
    const margin=1.07*Math.abs(Math.cos(heading))+2.1*Math.abs(Math.sin(heading))
    // The joined desert narrows continuously into both masonry openings.
    const envelope=lane as typeof lane & {halfAt?:(s:number)=>number}
    const room=(envelope.halfAt?.(d.s)??lane.road.width*.5)-margin-x
    const sand=lane.road.id.startsWith('lost-ages/road-')&&lane.zone==='road'
    let changed=false,poseChanged=false
    // Respect the stopping distance into blind crests, even at full throttle
    // in manual mode. Preserve ordinary steering, braking and deliberate jumps.
    const limit=lane.limit[Math.min(lane.length,Math.ceil(d.s+Math.max(0,along)*.12))]
    const approach=lane.last&&lane.road.id.startsWith('human/')||lane.road.id.startsWith('unfinished-world/plate-')&&lane.name==='Archive tunnel'
    const excess=along-limit*(approach?1:sand?1.02:1.32)
    if(excess>0){
      velocity.addScaledVector(forward,-Math.min(excess,15*dt))
      changed=true
    }
    // Cushion the outside tyres before the side wall can catch a corner.
    // Preserve tangent speed and give the player immediate turn-away authority.
    const pressure=1-smooth(0,1.15,room-Math.max(0,outward)*.15)
    if(pressure>0){
      if(outward>0){
        const allowed=Math.max(0,room*4)
        velocity.addScaledVector(side,-sign*Math.max(0,outward-allowed)*pressure)
        changed=true
      }
      if(room<0){
        p.addScaledVector(side,room*sign)
        changed=poseChanged=true
      }
      if(along>1&&heading*sign<0){
        const yaw=-r.k*along-clamp(heading*5,-2.8,2.8)
        if((yaw-spin.y)*sign>0){
          spin.y+=(yaw-spin.y)*pressure*(1-Math.exp(-28*dt))
          changed=true
        }
      }
    }
    // Countersteer towards the direction of travel when the rear breaks
    // loose. Without rate damping a rail scrape can start a repeating fishtail.
    if(along>2){
      const drift=wrap(heading+Math.atan2(velocity.dot(side),along))
      const yawError=spin.y+r.k*along
      const slip=Math.abs(drift+yawError*.088)
      const strength=car.braking?smooth(.26,.49,slip):smooth(.063,.22,slip)
      if(strength>0){
        spin.y-=strength*(yawError+clamp(5*drift,-2.5,2.5))*(1-Math.exp(-26*dt))
        changed=true
      }
    }
    // Dampen excess lean about the car's longitudinal axis. Limit extreme
    // attitudes without pinning the suspension or removing airborne motion.
    const roll=angles.z,pitch=angles.x
    if(Math.abs(roll)>.14||Math.abs(pitch)>.42){
      const axisX=Math.sin(angles.y),axisZ=Math.cos(angles.y)
      const rate=spin.x*axisX+spin.z*axisZ
      if(roll*rate>0){
        const damp=rate*smooth(.14,.32,Math.abs(roll))
        spin.x-=damp*axisX
        spin.z-=damp*axisZ
      }
      if(Math.abs(pitch)>.42&&(spin.x*axisZ-spin.z*axisX)*pitch>0){
        spin.x=rate*axisX
        spin.z=rate*axisZ
      }
      angles.z=clamp(roll,-.32,.32)
      angles.x=clamp(pitch,-.52,.52)
      if(roll!==angles.z||pitch!==angles.x){q.setFromEuler(angles);poseChanged=true}
      changed=true
    }
    damage.tick(dt,sign,heading,room,outward,outward-velocity.dot(side)*sign,along,car.contact>0)
    if(changed)car.engine.correct(car.pose,poseChanged)
  }
}
