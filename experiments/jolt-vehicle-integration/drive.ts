import { type Vector3 } from 'three';
import { type Course, type Lane, nearest, flat, clamp, v } from './track.ts';
import { Vehicle, dt, type Input, type Physics } from './vehicle.ts';

export const angle=(a:Vector3)=>Math.atan2(a.x,a.z);
export const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
export class Drive {
  course:Course;
  car:Vehicle;
  lane:Lane;
  s=0;
  options:{lane:Lane;turn:number}[]=[];
  selected=0;
  junctions=0;
  recoveries=0;
  distance=0;
  assist=true;
  useLaneWidth=false;
  // Signed pedal after the optional assist. Telemetry only.
  appliedGas=0;
  lastCrash=0;
  tick=0;
  constructor(course:Course,engine:Physics){
    this.course=course;
    this.car=new Vehicle(engine);
    this.lane=course.start;
    this.enter(course.start);
    this.place(13);
  }
  get next(){return this.options[this.selected].lane}
  get remaining(){return this.lane.length-this.s}
  private enter(lane:Lane){
    this.lane=lane;
    const incoming=angle(lane.at(lane.length).sub(lane.at(lane.length-10)));
    this.options=this.course.exits(lane.road.to).map(l=>({
      lane:l,turn:wrap(angle(l.at(10).sub(l.at(0)))-incoming)
    })).sort((a,b)=>b.turn-a.turn);
    this.selected=this.options.reduce((i,o,j)=>Math.abs(o.turn)<Math.abs(this.options[i].turn)?j:i,0);
  }
  choose(i:number){if(this.options[i])this.selected=i}
  private place(s:number){
    this.s=s;
    this.car.reset(this.lane.at(s),angle(this.lane.at(s+1).sub(this.lane.at(s-1))));
  }
  recover(){
    this.recoveries++;
    this.place(clamp(this.s,9,this.lane.length-10));
  }
  ahead(d:number){
    return d>this.remaining?this.next.at(d-this.remaining):this.lane.at(this.s+d);
  }
  // Pure pursuit is optional. It can only request wheel angles and pedals.
  // Direct steering takes priority, and the contact solver decides the path.
  private guided(input:Input):Input{
    const {speed,pose,yaw}=this.car;
    if(!this.assist||input.gas<0||input.slide||speed<-.5)return input;
    const look=clamp(4+speed*.28,4,10);
    const delta=flat(this.ahead(look).sub(pose.p));
    const err=wrap(angle(delta)-yaw);
    const turn=clamp(Math.atan2(2*2.66*Math.sin(err),Math.max(1,delta.length()))*1.13,-.56,.56);
    let limit=21;
    // Braking envelope from changes in heading, including the chosen exit.
    let heading=angle(this.ahead(3).sub(this.ahead(0)));
    for(let d=4;d<=40;d+=4){
      const next=angle(this.ahead(d+3).sub(this.ahead(d-1)));
      const bend=Math.abs(wrap(next-heading));
      limit=Math.min(limit,Math.sqrt(26/Math.max(.01,bend)+12*Math.max(0,d-7)));
      heading=next;
    }
    if(this.remaining<40){
      const corner=Math.abs(this.options[this.selected].turn);
      const target=clamp(6.8/Math.max(corner,.15),4,19);
      limit=Math.min(limit,Math.sqrt(target**2+12*Math.max(0,this.remaining-8)));
    }
    if(Math.abs(err)>.6)limit=Math.min(limit,5);
    const gas=input.gas>0 ? clamp((limit-speed)*.95,-1,1) : 0;
    return {gas,turn:input.turn||turn,slide:false};
  }
  step(input:Input){
    this.tick++;
    const car=this.car;
    const limit=.57/(1+.004*car.speed**2);
    const applied=this.guided({...input,turn:input.turn*limit});
    this.appliedGas=applied.gas;
    car.advance(applied);
    const p=car.pose.p;
    if(car.impact>1)this.lastCrash=this.tick;
    this.distance+=car.pose.velocity.length()*dt;
    const here=nearest(this.lane,p);
    this.s=here.s;
    if(this.remaining<10){
      // Commit to the actual outgoing corridor. A driver can override the hint.
      const outgoing=this.options.map(o=>({lane:o.lane,...nearest(o.lane,p)}))
        .filter(o=>o.s>3 && o.d<(this.useLaneWidth?o.lane.road.width*.5:5) && o.d<here.d)
        .sort((a,b)=>a.d-b.d);
      const best=outgoing[0];
      if(best&&car.speed>0){
        this.junctions++;
        this.enter(best.lane);
        this.s=best.s;
      }
    }
    if(p.y<-4)this.recover();
  }
}
