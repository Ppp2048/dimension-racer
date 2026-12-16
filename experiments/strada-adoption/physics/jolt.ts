import { Drive } from '../../jolt-vehicle-integration/drive.ts';
import { create } from '../../jolt-vehicle-integration/jolt.ts';
import { nearest, short, v } from '../../jolt-vehicle-integration/track.ts';
import { dt, type Input } from '../../jolt-vehicle-integration/vehicle.ts';
import { type fixture } from './fixtures.ts';
import { Candidate, tuning } from './tuned.ts';

export async function jolt(f:ReturnType<typeof fixture>,variant:'A'|'B',observe:boolean){
  const engine=await create(f.road);
  const d=new Drive(f.road,engine);
  const candidate=variant==='B'?new Candidate(engine):null;
  d.assist=f.assist;
  if(candidate){
    candidate.guided=d.assist;
    candidate.yaw=d.car.yaw;
    candidate.wheels=d.car.wheels.slice();
    d.car=candidate; // Same body, already placed by Drive at s=13.
  }
  const car=d.car;
  // Untimed replay only. Resolve actual tyre impulse into normal and tangent.
  let sum=0,peak=0,samples=0;
  if(observe){
    const {ray,push}=engine;
    let normal=v();
    engine.ray=p=>{
      const hit=ray(p);
      if(hit)normal=hit.normal;
      return hit;
    };
    engine.push=(impulse,p)=>{
      const load=impulse.dot(normal);
      const capacity=1.28*(1-(candidate?.wet??0)*tuning.wetLoss);
      const use=impulse.clone().projectOnPlane(normal).length()/(load*capacity);
      peak=Math.max(peak,use);
      sum+=use;samples++;
      push(impulse,p);
    };
  }
  const path:string[]=[],crossings:number[]=[];
  let resets=0;
  const reset=engine.reset;
  engine.reset=(p,yaw)=>{resets++;reset(p,yaw)};
  return {
    step(input:Input){
      if(f.graph&&path.length===d.junctions){
        path.push(short(d.lane.road.from));
        const target=!d.junctions&&f.name==='fork'?'JX':d.lane.road.to.endsWith('/X')?'J7':null;
        d.choose(d.options.findIndex(o=>target?short(o.lane.road.to)===target:!o.lane.road.to.endsWith('/X')));
      }
      if(f.name==='wall'&&d.tick===480)d.recover();
      if(candidate)candidate.wet=f.wet(d.s);
      const before=d.lane,prev=car.pose.p;
      d.step(input);
      if(before!==d.lane){
        const pos=car.pose.p;
        if(before.road.to!==d.lane.road.from||d.s!==nearest(d.lane,pos).s||
           prev.distanceTo(pos)>car.pose.velocity.length()*dt+.001||d.car!==car||resets)
          throw Error('Discontinuous edge transition');
        crossings.push(d.tick);
      }
    },
    read(){
      const {p,q,spin,velocity}=car.pose;
      const extent=f.name==='wall'?[v(.91),v(0,.24),v(0,0,2)].reduce((x,a)=>x+Math.abs(a.applyQuaternion(q).x),0):0;
      return {s:d.s,d:nearest(d.lane,p).d,u:car.speed,v:car.slip,r:spin.y,lock:car.steer,
        speed:velocity.length(),impact:car.impact,overlap:Math.max(0,Math.abs(p.x)+extent-4.5),
        up:1-2*(q.x*q.x+q.z*q.z),contact:car.contact,wheels:car.wheels,resets,path,crossings,
        edge:d.lane.road.id,state:[...p.toArray(),...q.toArray(),...velocity.toArray(),...spin.toArray(),
          ...car.wheels,car.speed,car.slip,car.steer,car.contact,car.impact,d.s,d.distance,d.junctions,d.selected,resets]};
    },
    grip(){return {mean:sum/samples,peak}},
    dispose(){engine.dispose()}
  };
}
