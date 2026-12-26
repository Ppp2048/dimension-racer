// Adapted from chassis.js setRatio / powertrain, Stage 2 Candidate and Jolt Vehicle.
import { Vehicle, mounts, mass, reach, dt, type Input } from '../../../jolt-vehicle-integration/vehicle.ts'
import { clamp, v,flat } from '../../../jolt-vehicle-integration/track.ts'
import { Drive,angle,wrap } from '../../../jolt-vehicle-integration/drive.ts'
import { tuning } from '../../physics/tuned.ts'
import { smooth,isPass } from './route.ts'
export const kmh=(speed:number)=>Math.abs(speed)*3.6
export const speedIn=(speed:number,imperial:boolean)=>kmh(speed)*(imperial?.621371:1)
export const distanceIn=(metres:number,imperial:boolean)=>metres*(imperial?.621371*5.28:1)
export const gears=[68,111,159,207,253,298,360,445]
const damp=(a:number,b:number,g:number)=>a+(b-a)*(1-Math.exp(-g*dt))
export class Gearbox{
  rpm=917;gear=1;shift=0;duration=0;cut=0;load=0;throttle=0
  advance(gas:number,u:number){
    const speed=kmh(u),mps=Math.abs(u)
    this.throttle=damp(this.throttle,gas>0?gas:0,gas>this.throttle?19:31)
    const point=.819+.15*this.throttle
    let next=clamp(this.gear,1,gears.length)
    while(next<gears.length&&speed>gears[next-1]*point)next++
    while(next>1&&speed<gears[next-2]*(.585+.172*this.throttle))next--
    if(next!==this.gear&&this.shift<=0){
      this.shift=this.duration=next>this.gear?.112:.126
      this.gear=next
    }
    this.shift=Math.max(0,this.shift-dt)
    const fraction=this.shift/(this.duration||1)
    this.cut=smooth(1,.77,fraction)*smooth(.03,.59,fraction)
    const redline=7200,coupled=speed/(u<0?48:gears[this.gear-1])*redline
    const clutch=917+this.throttle*2230-mps*119
    this.rpm=damp(this.rpm,clamp(Math.max(clutch,coupled),917,redline),this.shift>0?24:14)
    const rev=this.rpm/redline
    const opening=this.throttle*(1-smooth(.952,1.008,rev))
    this.load=damp(this.load,opening,opening>this.load?1/.084:20)
    const power=478000*.893/1640
    const torque=.735+.465*Math.sin(clamp((rev+.13)*2.522,0,Math.PI))+.04*smooth(70,170,speed)+.19*smooth(200,290,speed)
    const force=this.load*power*torque/(gears[this.gear-1]/3.6)*(1-.83*this.cut)
    const resist=power/(330/3.6)**3*mps*mps*.89+.129+.005*mps+(1-this.throttle)*(.373+.692*rev)
    if(gas*u<-.3)return gas*12-Math.sign(u)*resist
    if(gas<0)return gas*clamp((9-mps)*2,0,4.5)-Math.sign(u)*Math.min(mps*6,resist)
    if(!gas)return -clamp(u*6,-resist,resist)
    return force-Math.sign(u)*resist
  }
}

export class Sport extends Vehicle {
  // Opt in only on entry to the linked Tour. Preserve the comparison rigs.
  tourGrip=false
  stabilize?:()=>void
  variant=false
  guided=false
  wet=0
  box=new Gearbox()
  override reset(p:typeof this.pose.p,yaw:number){
    super.reset(p,yaw)
    this.box=new Gearbox()
  }
  override advance(input:Input){
    const {p,q,velocity,spin}=this.pose;
    const speed=this.speed;
    const c=tuning;
    const accel=this.box.advance(input.gas,speed);
    const rate=this.guided?c.rack:!input.turn?c.release:input.turn*this.steer<0?c.reverse:c.rise;
    this.steer+=clamp((input.turn-this.steer)*(this.variant?(1-Math.exp(-rate*dt)):1),-2.6*dt,2.6*dt);
    this.braking=input.slide||input.gas*speed<-.3;
    this.contact=0;
    for(const [index,mount] of mounts.entries()){
      const point=mount.clone().applyQuaternion(q).add(p);
      // A vertical ray exactly on a quantized shared edge can miss both faces.
      // Probe the same contact patch, never extrapolate across a missing surface.
      const hit=this.engine.ray(point)??this.engine.ray(point.clone().add(v(.002,0,.003)))??
        this.engine.ray(point.clone().add(v(-.002,0,-.003)));
      this.wheels[index]=hit?.length??reach;
      if(!hit)continue;
      const {normal,length}=hit;
      point.y-=length;
      const local=spin.clone().cross(point.clone().sub(p)).add(velocity);
      const load=clamp(36000*(reach-length)-(this.variant?c.damper:4100)*local.dot(normal),0,12500);
      if(!load)continue;
      this.contact++;
      const angle=this.yaw+(mount.z>0?this.steer:0);
      const forward=v(Math.sin(angle),0,Math.cos(angle)).projectOnPlane(normal).normalize();
      const side=normal.clone().cross(forward);
      const along=local.dot(forward),lateral=local.dot(side);
      const rearSlide=input.slide&&mount.z<0;
      const demand=rearSlide?-clamp(along*6,-6,6):accel;
      const drive=demand*load/(mass/4*9.81);
      // Gearbox.advance already includes aerodynamic and rolling resistance.
      // Strada chassis.js tire(), in newtons with Jolt loads and a velocity slip proxy.
      // Increase cornering stiffness before saturation. Keep the same friction
      // circle, load transfer, wet penalty and intentional handbrake breakaway.
      const planted=this.tourGrip&&!this.braking&&speed>0
      const rear=mount.z<0
      const mu=planted?(rear?1.42:1.37):1.28
      const stiffness=planted?(rear?24:21):16
      const grip=load*(rearSlide?.58:mu)*(1-c.wetLoss*this.wet);
      const raw=Math.tanh(-lateral*(rearSlide?2.1:stiffness)*(mass/4)/grip);
      const priority=this.braking?(mount.z>0?c.frontBrake:c.rearBrake):c.drive;
      const limit=grip*Math.sqrt(1-(priority*raw)**2);
      const x=clamp(drive*mass/4,-limit,limit);
      const room=Math.sqrt(Math.max(0,grip*grip-x*x));
      const tyre=this.variant?side.multiplyScalar(clamp(grip*raw,-room,room)).addScaledVector(forward,x):
        side.multiplyScalar(-lateral*(rearSlide?2.1:16)).addScaledVector(forward,drive)
          .multiplyScalar(mass/4).clampLength(0,grip);
      // Keep a modest roll moment at the contact patch for an arcade chassis.
      point.y+=.23;
      this.engine.push(tyre.addScaledVector(normal,load).multiplyScalar(dt),point);
    }
    this.engine.step();
    this.pose=this.engine.read();
    this.stabilize?.()
    const dir=v(0,0,1).applyQuaternion(this.pose.q);
    this.yaw=Math.atan2(dir.x,dir.z);
    const vel=this.pose.velocity;
    this.speed=vel.dot(dir);
    this.slip=Math.abs(vel.x*Math.cos(this.yaw)-vel.z*Math.sin(this.yaw));
    this.impact=Math.max(0,velocity.distanceTo(vel)-.45);
  }
}

// Pass-specific cruise. Keep Drive's fixed tick, route ownership and physical contact.
export function pedals(d:Drive,input:Input,assist:boolean){
  const a=d.car
  if(!isPass(d.lane))return input
  const speed=Math.max(0,a.speed)
  const scale=.57/(1+.004*speed**2)
  const manual=clamp(.54/(1+.0025*speed**2),.004,.54)
  // Manual digital steering used to request much more curvature than the
  // tyres could hold. Scale by wheelbase and speed, keeping low-speed lock
  // and allowing for the difference between front and rear tyre slip.
  const bounded=a instanceof Sport&&a.tourGrip&&!input.slide&&input.gas>=0&&a.speed>0
  const lock=bounded?Math.min(manual,Math.atan2(2.66*13.4,speed*speed)+.012):manual
  const turn=input.turn*lock/scale
  if(!assist||input.gas<0||input.slide||a.speed<-.5)return {...input,turn}
  const look=clamp(4+speed*.32,4,32)
  const delta=flat(d.ahead(look).sub(a.pose.p))
  const err=wrap(angle(delta)-a.yaw)
  const pilot=clamp(Math.atan2(2*2.66*Math.sin(err),Math.max(1,delta.length()))*1.13,-.56,.56)
  const target=d.lane.limit[Math.min(d.lane.length,Math.ceil(d.s+speed*.25))]
  const deficit=target-speed
  const gas=input.gas>0?clamp(.24+deficit*.361,-1,input.gas):0
  return {gas,turn:turn||pilot/scale,slide:false}
}
