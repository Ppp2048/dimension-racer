// Experimental B only. Baseline wheel loop from jolt-vehicle-integration/vehicle.ts.
// Strada MIT adaptations and exact upstream ranges in PROVENANCE.md.
import { Vehicle, mounts, mass, reach, dt, type Input } from '../../jolt-vehicle-integration/vehicle.ts';
import { clamp, v } from '../../jolt-vehicle-integration/track.ts';

export const tuning = Object.freeze({
  rise:7.8, reverse:11.2, release:13.4, rack:19.5,
  drive:.79, frontBrake:.78, rearBrake:.968, wetLoss:.221/1.274,
  damper:2*(9.5/Math.sqrt(248))*Math.sqrt(36000*mass/4)
});

export class Candidate extends Vehicle {
  guided=false;
  wet=0;
  override advance(input:Input){
    const {p,q,velocity,spin}=this.pose;
    const speed=this.speed,abs=Math.abs(speed);
    const c=tuning;
    const rate=this.guided?c.rack:!input.turn?c.release:input.turn*this.steer<0?c.reverse:c.rise;
    this.steer+=clamp((input.turn-this.steer)*(1-Math.exp(-rate*dt)),-2.6*dt,2.6*dt);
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
      const load=clamp(36000*(reach-length)-c.damper*local.dot(normal),0,12500);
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
      // Strada chassis.js tire(), in newtons with Jolt loads and a velocity slip proxy.
      const grip=load*(rearSlide?.58:1.28)*(1-c.wetLoss*this.wet);
      const raw=Math.tanh(-lateral*(rearSlide?2.1:16)*(mass/4)/grip);
      const priority=this.braking?(mount.z>0?c.frontBrake:c.rearBrake):c.drive;
      const limit=grip*Math.sqrt(1-(priority*raw)**2);
      const x=clamp((drive+drag)*mass/4,-limit,limit);
      const room=Math.sqrt(Math.max(0,grip*grip-x*x));
      const tyre=side.multiplyScalar(clamp(grip*raw,-room,room)).addScaledVector(forward,x);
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
