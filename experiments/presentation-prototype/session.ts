import {generate,dimensions,type Dimension,type Portal} from '../route-graph/graph';
import {course,v} from '../jolt-vehicle-integration/track';
import {Drive} from '../jolt-vehicle-integration/drive';
import {dt,mass,type Input} from '../jolt-vehicle-integration/vehicle';
import {Powertrain} from './audio/signal';
import {create} from '../jolt-vehicle-integration/jolt';

export const seed=2048;
export const graph=generate(seed);
export const portal=(id:Dimension)=>graph.edges.find((e):e is Portal=>e.kind==='portal'&&e.from.startsWith(id+'/'))!;
export function dimension(node:string){return dimensions.find(id=>node.startsWith(id+'/'))!}
export class Run{
  d!:Drive;
  motor=new Powertrain();
  elapsed=0;
  distance=0;
  points=0;
  fuel=100;
  nitro=100;
  boosting=false;
  drift=0;
  lastDrift=0;
  driftAt=-10;
  portalChosen=false;
  transfer?:string;
  async start(id:Dimension,arrival?:string){
    const track=course(seed,id);
    if(arrival)track.start=track.exits(arrival)[0];
    const world=await create(track);
    this.d?.car.engine.dispose();
    this.motor=new Powertrain();
    this.d=new Drive(track,world);
    this.portalChosen=false;this.transfer=undefined;
    if(arrival){this.fuel=Math.min(100,this.fuel+32);this.points+=500}
  }
  get target(){return portal(this.d.course.dimension)}
  get canWarp(){return this.target.from===this.d.lane.road.to}
  get score(){return Math.floor(this.distance+this.points)}
  get rpm(){return Math.round(this.motor.rpm)}
  choose(i:number){
    if(i===this.d.options.length&&this.canWarp)this.portalChosen=true;
    if(this.d.options[i]){this.portalChosen=false;this.d.choose(i)}
  }
  step(input:Input,nitro:boolean){
    const d=this.d,a=d.car;
    const before=d.junctions;
    this.boosting=nitro&&this.nitro>0&&input.gas>0&&a.speed>1;
    if(this.boosting){
      const strength=Math.max(0,Math.min(5,26-a.speed));
      a.engine.push(v(0,0,strength*dt*mass).applyQuaternion(a.pose.q),a.pose.p);
      this.nitro=Math.max(0,this.nitro-dt*24);
    }else if(!nitro)this.nitro=Math.min(100,this.nitro+dt*3);
    d.step(input);
    this.motor.tick(d,this.boosting);
    this.elapsed+=dt;
    const travel=a.pose.velocity.length()*dt;
    this.distance+=travel;
    this.fuel=Math.max(0,this.fuel-travel*(this.boosting?.022:.012));
    if(a.contact>=2&&a.speed>4&&a.slip>1.25&&a.impact<.25){
      const gain=dt*a.slip*24;
      this.drift+=gain;this.points+=gain;
      this.lastDrift=Math.floor(this.drift);this.driftAt=this.elapsed;
    }else this.drift=0;
    if(this.portalChosen&&this.canWarp&&d.remaining<3.5)this.transfer=this.target.to;
    if(before!==d.junctions){
      this.points+=100;this.portalChosen=false;
    }
  }
}
