import type {Drive} from '../../jolt-vehicle-integration/drive';
import {dt} from '../../jolt-vehicle-integration/vehicle';

const tops=[0,8,14,21,29,38,49];
const unit=(x:number)=>Math.min(1,Math.max(0,x));

// Presentation telemetry. Jolt's arcade tyre controller has no crank or gearbox.
// Advance at the same fixed tick as the chassis, independent of rendering / mute.
export class Powertrain {
  rpm=900;
  gear=0;
  throttle=0;
  load=0;
  boost=0;
  slip=0;
  brake=0;
  rolling=0;
  speed=0;
  shiftCut=0;
  // Latches survive multiple physics ticks between rendered frames.
  shifts=0;
  vent=0;
  strike=0;
  private cooldown=0;
  private blowdown=0;
  private lock=0;
  private previousSpeed=0;

  tick(d:Drive,nitro=false){
    const a=d.car, speed=this.speed=a.pose.velocity.length();
    const forward=Math.abs(a.speed);
    const contact=a.contact/4;
    this.rolling=contact*unit(speed/21);
    this.slip=unit(contact*2)*unit((a.slip-.62)/3.4)*unit(speed/4);
    this.brake=a.braking?unit(speed/8)*contact:0;
    const pedal=this.throttle=a.braking?0:Math.abs(d.appliedGas);
    const old=this.gear;
    this.lock=Math.max(0,this.lock-dt);
    this.shiftCut=Math.max(0,this.shiftCut-dt/.16);
    if(forward<.31)this.gear=0;
    else if(a.speed<0)this.gear=-1;
    else if(old<=0)this.gear=1;
    else if(!this.lock){
      if(old<tops.length-1&&forward>tops[old])this.gear++;
      else if(old>1&&forward<tops[old-1]*.78)this.gear--;
      if(this.gear!==old){
        this.shifts++;
        this.lock=.32;
        this.shiftCut=1;
      }
    }
    const acceleration=(forward-this.previousSpeed)/dt;
    this.previousSpeed=forward;
    const demand=pedal*(.72+.22*unit(acceleration/5)+.16*unit(-acceleration/3))*
      (.35+.65*contact)+(nitro?.16:0);
    this.load+=(unit(demand)*(1-this.shiftCut)-this.load)*(1-Math.exp(-dt/.052));
    const revs=forward*6540/(tops[this.gear]||10);
    const target=Math.min(7200,Math.max(900+pedal*1080,revs)+this.load*280+(nitro?290:0));
    this.rpm+=(target-this.rpm)*(1-Math.exp(-dt/(this.shiftCut?.046:.077)));
    this.blowdown-=dt;
    if(this.boost>.29&&pedal<.15&&this.blowdown<=0){
      this.vent=this.boost;
      this.blowdown=.52;
    }
    this.boost+=(this.load*unit((this.rpm-1550)/3200)-this.boost)*(1-Math.exp(-dt/(pedal?.22:.085)));
    this.cooldown-=dt;
    if(a.impact>1&&this.cooldown<=0){
      this.strike=unit(a.impact/6);
      this.cooldown=.26;
    }
  }
  clearEvents(){this.vent=this.strike=this.shifts=0}
}
