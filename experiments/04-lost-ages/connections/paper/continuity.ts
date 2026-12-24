import * as T from 'three'
import type {Entry} from './passage'
import type {Vehicle} from '../jolt-vehicle-integration/vehicle'
import {dt,mass} from '../jolt-vehicle-integration/vehicle'
import {Sport} from '../strada-adoption/playable/pass/power'
import type {Powertrain} from '../presentation-prototype/audio/signal'

const {clamp,smoothstep,lerp}=T.MathUtils
const rack=(v:number)=>.54/(1+.0025*v*v)

// Jolt's body faces +Z and positive steering turns left. Both surrounding
// worlds use right-positive track coordinates and normalized wheel input.
export function enterRift(a:Vehicle,m:Powertrain,entry:Entry){
  const speed=clamp(entry.speed,0,90)
  const forward=new T.Vector3(0,0,1).applyQuaternion(a.pose.q)
  const right=new T.Vector3(-1,0,0).applyQuaternion(a.pose.q)
  const delta=forward.multiplyScalar(speed).addScaledVector(right,entry.lateral??0).sub(a.pose.velocity)
  a.engine.push(delta.multiplyScalar(mass),a.pose.p)
  a.pose=a.engine.read()
  a.speed=speed
  a.steer=-(entry.steer??0)*rack(speed)
  m.gear=entry.gear??m.gear
  m.rpm=entry.rpm??m.rpm
  m.speed=speed
  m.throttle=Number(entry.throttle||entry.held.some(k=>k==='KeyW'||k==='ArrowUp'))
  m.load=m.throttle
  if(a instanceof Sport){
    Object.assign(a.box,{gear:m.gear,rpm:m.rpm,throttle:m.throttle,load:m.load,shift:0,cut:0})
  }
}

export function clockMotion(a:Vehicle,row:{p:T.Vector3,a:number}){
  const {p,velocity}=a.pose
  const c=Math.cos(row.a),s=Math.sin(row.a)
  const lateral=velocity.x*c+velocity.z*s
  const along=velocity.x*s-velocity.z*c
  const heading=Math.PI-a.yaw-row.a
  return {
    speed:Math.hypot(along,lateral),lateral,along,
    heading:Math.atan2(Math.sin(heading),Math.cos(heading)),
    offset:(p.x-row.p.x)*c+(p.z-row.p.z)*s,
    steer:clamp(-a.steer/rack(a.speed),-1,1),
    slip:Math.min(1,a.slip/8)
  }
}

// Preserve the incoming lens through the flare. Ease off the vortex's
// expanded field of view before settling onto the paper camera.
export function arrival(entry:Entry,tick:number,limited:boolean){
  const eye=new T.Vector3(),rotation=new T.Quaternion()
  const lens=entry.lens
  let follow=!!lens
  return {
    match(camera:T.PerspectiveCamera,body:T.Group,now:number,view:number,looking:boolean){
      const t=(now-tick)*dt
      const duration=limited?.55:2.1
      if(view!==entry.view||looking||t>=duration)follow=false
      if(!follow||!lens)return
      body.getWorldQuaternion(rotation)
      eye.fromArray(lens.eye).applyQuaternion(rotation)
      body.getWorldPosition(cameraPosition)
      eye.add(cameraPosition)
      rotation.multiply(relative.fromArray(lens.rotation))
      const weight=1-smoothstep(t,.12,duration)
      camera.position.lerp(eye,weight)
      camera.quaternion.slerp(rotation,weight)
      const fov=lerp(lens.exitFov??lens.fov,lens.fov,smoothstep(t,0,.92))
      camera.fov=lerp(camera.fov,fov,weight)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    },
    rpm(now:number,rpm:number){
      return lerp(entry.rpm??rpm,rpm,smoothstep((now-tick)*dt,0,.72))
    }
  }
}
const cameraPosition=new T.Vector3(),relative=new T.Quaternion()
