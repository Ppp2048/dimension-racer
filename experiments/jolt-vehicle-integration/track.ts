import { Vector3, MathUtils } from 'three';
import { generate, type Dimension, type Road } from '../route-graph/graph.ts';
import { validate } from '../route-graph/validate.ts';

export const v = (x=0,y=0,z=0)=>new Vector3(x,y,z);
export const clamp = MathUtils.clamp;
export const flat = (p:Vector3)=>v(p.x,0,p.z);
export const short = (id:string)=>'J'+id.split('/')[1];
const pad = 11.5;
type Line = {a:Vector3,b:Vector3,dx:number,dz:number,len:number,s:number};
export type Lane = { road:Road, lines:Line[], length:number, at:(s:number)=>Vector3 };
export function nearest(lane:Lane,p:Vector3){
  let d2=Infinity,s=0;
  for(const l of lane.lines){
    const x=p.x-l.a.x,z=p.z-l.a.z;
    const t=clamp((x*l.dx+z*l.dz)/(l.len*l.len),0,1);
    const d=(x-l.dx*t)**2+(z-l.dz*t)**2;
    if(d<d2){d2=d;s=l.s+t*l.len}
  }
  return {s,d:Math.sqrt(d2)};
}

function sample(road:Road,base:number):Lane {
  const path=road.centerline.map(p=>v(p.x,(p.y-base)*.7+8,p.z));
  const lines:Line[]=[];
  let length=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1], b=path[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    lines.push({a,b,dx,dz,len,s:length});
    length+=len;
  }
  const y0=path[0].y, y1=path.at(-1)!.y;
  function at(s:number){
    s=clamp(s,0,length);
    const l=lines.find(l=>l.s+l.len>=s)??lines.at(-1)!;
    const p=l.a.clone().lerp(l.b,(s-l.s)/l.len);
    // Level sockets and smooth grades. A small ripple exercises the dampers.
    const shelf=Math.min(14,length*.2);
    const t=clamp((s-shelf)/(length-2*shelf),0,1);
    p.y=y0+(y1-y0)*t*t*(3-2*t)+.055*Math.sin(s*.68)*Math.sin(Math.PI*t)**2;
    return p;
  }
  return {road,lines,length,at};
}

export function course(seed:number,dimension:Dimension){
  const graph=generate(seed), problems=validate(graph);
  if(problems.length) throw Error(problems.join(', '));
  const nodes=graph.nodes.filter(n=>n.dimension===dimension);
  const lanes=graph.edges.filter((e):e is Road=>e.kind==='road'&&e.from.startsWith(dimension+'/'))
    .map(road=>sample(road,nodes[0].position.y));
  const exits=(id:string)=>lanes.filter(l=>l.road.from===id);
  const start=lanes.find(l=>exits(l.road.to).length>1&&!l.road.to.endsWith('/X'))!;
  const hubs=nodes.map(n=>({id:n.id,p:exits(n.id)[0].at(0)}));

  // Rasterize a union of swept 9 m lanes and junction pads. March the zero
  // contour once. Only exterior edges generate walls, including at merges.
  const step=1.25;
  const ox=Math.min(...hubs.map(n=>n.p.x))-40,oz=Math.min(...hubs.map(n=>n.p.z))-40;
  const nx=Math.ceil((Math.max(...hubs.map(n=>n.p.x))+40-ox)/step);
  const nz=Math.ceil((Math.max(...hubs.map(n=>n.p.z))+40-oz)/step);
  const field=new Float32Array(nx*nz).fill(1e3),height=new Float32Array(field.length);
  function stamp(a:Vector3,b:Vector3,r:number,l?:Line,lane?:Lane){
    const x0=Math.floor((Math.min(a.x,b.x)-r-ox)/step)-2,x1=Math.ceil((Math.max(a.x,b.x)+r-ox)/step)+2;
    const z0=Math.floor((Math.min(a.z,b.z)-r-oz)/step)-2,z1=Math.ceil((Math.max(a.z,b.z)+r-oz)/step)+2;
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const x=ox+i*step-a.x,z=oz+j*step-a.z,k=i+j*nx;
      const t=l?clamp((x*l.dx+z*l.dz)/l.len**2,0,1):0;
      const d=Math.hypot(x-t*(b.x-a.x),z-t*(b.z-a.z))-r;
      if(d<field[k]){
        field[k]=d;
        height[k]=l&&lane?lane.at(l.s+l.len*t).y:a.y;
      }
    }
  }
  for(const lane of lanes)for(const l of lane.lines)stamp(l.a,l.b,lane.road.width/2,l,lane);
  for(const n of hubs)stamp(n.p,n.p,pad);
  const surface:number[]=[],walls:number[]=[],boundary:[Vector3,Vector3][]=[];
  const xyz=(k:number)=>v(ox+(k%nx)*step,height[k],oz+Math.floor(k/nx)*step);
  const face=(target:number[],a:Vector3,b:Vector3,c:Vector3)=>{
    target.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
  };
  function clip(a:number,b:number,c:number){
    if(field[a]>0&&field[b]>0&&field[c]>0)return;
    const poly:Vector3[]=[], ids=[a,b,c];
    let enter:Vector3|undefined,leave:Vector3|undefined;
    for(let i=0;i<3;i++){
      const k=ids[i],n=ids[(i+1)%3];
      if(field[k]<=0)poly.push(xyz(k));
      if((field[k]>0)!==(field[n]>0)){
        const p=xyz(k).lerp(xyz(n),clamp(field[k]/(field[k]-field[n]),.001,.999));
        if(field[k]>0)enter=p;else leave=p;
        poly.push(p);
      }
    }
    for(let i=2;i<poly.length;i++)face(surface,poly[0],poly[i-1],poly[i]);
    if(enter&&leave){
      const l=leave.clone().add(v(0,1.05)),r=enter.clone().add(v(0,1.05));
      boundary.push([leave,enter]);
      face(walls,enter,leave,l);face(walls,enter,l,r);
    }
  }
  for(let z=0;z<nz-1;z++)for(let x=0;x<nx-1;x++){
    const k=x+z*nx;
    clip(k,k+nx,k+1);clip(k+1,k+nx,k+nx+1);
  }
  return {lanes,hubs,exits,start,surface,walls,boundary,seed,dimension};
}
export type Course=ReturnType<typeof course>;
