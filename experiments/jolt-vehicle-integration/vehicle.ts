import type { Quaternion, Vector3 } from 'three';
import { clamp, v } from './track.ts';

export const dt=1/120,mass=1200,reach=.82,radius=.33;
export const mounts=[-1.33,1.33].flatMap(z=>[-.8,.8].map(x=>v(x,0,z)));
type Pose={p:Vector3;q:Quaternion;velocity:Vector3;spin:Vector3};
export interface Physics {
  read():Pose;
  correct?(pose:Pose,transform:boolean):void;
  reset(p:Vector3,yaw:number):void;
  ray(p:Vector3):{length:number;normal:Vector3}|undefined;
  push(impulse:Vector3,point:Vector3):void;
  step():void;
  dispose():void;
}
export interface Input {gas:number;turn:number;slide:boolean}
export const idle:Input={gas:0,turn:0,slide:false};
export class Vehicle {
  engine:Physics;
  pose:Pose;
  wheels=mounts.map(()=>reach);
  steer=0;
  speed=0;
  yaw=0;
  slip=0;
  contact=0;
  braking=false;
  impact=0;
  constructor(engine:Physics){
    this.engine=engine;
    this.pose=engine.read();
  }
  reset(p:Vector3,yaw:number) {
    this.engine.reset(p.clone().add(v(0,.75)),yaw);
    this.pose=this.engine.read();
    this.steer=this.speed=this.slip=this.impact=0;
    this.yaw=yaw;
    this.wheels.fill(.735);
  }
  advance(input:Input){
    const {p,q,velocity,spin}=this.pose;
    const speed=this.speed,abs=Math.abs(speed);
    this.steer+=clamp(input.turn-this.steer,-2.6*dt,2.6*dt);
    this.braking=input.slide||input.gas*speed<-.3;
    this.contact=0;
    for(const [index,mount] of mounts.entries()){
      const point=mount.clone().applyQuaternion(q).add(p);
      const hit=this.engine.ray(point);
      this.wheels[index]=hit?.length??reach;
      if(!hit)continue;
      const {normal,length}=hit;
      point.y-=length;
      const local=spin.clone().cross(point.clone().sub(p)).add(velocity);
      const load=clamp(36000*(reach-length)-4100*local.dot(normal),0,12500);
      if(!load)continue;
      this.contact++;
      const angle=this.yaw+(mount.z>0?this.steer:0);
      const forward=v(Math.sin(angle),0,Math.cos(angle)).projectOnPlane(normal).normalize();
      const side=normal.clone().cross(forward);
      const along=local.dot(forward),lateral=local.dot(side);
      const rearSlide=input.slide&&mount.z<0;
      const drive=input.gas===0||rearSlide ? -clamp(along*6,-(rearSlide?6:1.4),rearSlide?6:1.4) :
        input.gas*(this.braking?10:input.gas<0?clamp((8-abs)*2,0,3.8):6.7);
      const drag=-along*(.025+.006*abs);
      const tyre=side.multiplyScalar(-lateral*(rearSlide?2.1:16)).addScaledVector(forward,drive+drag);
      tyre.multiplyScalar(mass/4).clampLength(0,load*(rearSlide?.58:1.28));
      // Keep a modest roll moment at the contact patch for an arcade chassis.
      point.y+=.23;
      this.engine.push(tyre.addScaledVector(normal,load).multiplyScalar(dt),point);
    }
    this.engine.step();
    this.pose=this.engine.read();
    const dir=v(0,0,1).applyQuaternion(this.pose.q);
    this.yaw=Math.atan2(dir.x,dir.z);
    const vel=this.pose.velocity;
    this.speed=vel.dot(dir);
    this.slip=Math.abs(vel.x*Math.cos(this.yaw)-vel.z*Math.sin(this.yaw));
    this.impact=Math.max(0,velocity.distanceTo(vel)-.45);
  }
}
