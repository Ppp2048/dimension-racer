import { clamp, course, v, type Course, type Lane } from '../../jolt-vehicle-integration/track.ts';

export const seed=2048;
export const bends={dry:[36,36], wet:[36,36], bank:[36,36], esses:[32,-32], hairpin:[12,12]};
export const names=['flat','up','down','pulse',...Object.keys(bends),'wall','loop','fork'];
export function fixture(name:string) {
  const graph=name==='loop'||name==='fork';
  const radii=Object.hasOwn(bends,name)?bends[name as keyof typeof bends]:undefined;
  const grade=name==='up'?.06:name==='down'?-.06:0;
  const half=name==='hairpin'?Math.PI*6:radii?32:0;
  const start=40,end=start+2*half;
  const curvature=(s:number)=>!radii||s<start||s>=end?0:1/radii[Number(s>=start+half)];
  const heading=(s:number)=>!radii?0:clamp(s-start,0,half)/radii[0]+clamp(s-start-half,0,half)/radii[1];
  const bank=(s:number)=>name==='bank'?.06*clamp(Math.min(s-start+10,end+10-s)/10,0,1):0;
  const wet=(s:number)=>Number(name==='wet'&&s>=start&&s<end);
  const ticks=graph?7200:radii?1200:name==='wall'?720:name==='pulse'?480:960;
  const assist=graph||!!radii;
  const road=graph?course(seed,'living-wilds'):strip(name,grade,heading,bank);
  return {name,graph,assist,road,grade,heading,curvature,bank,wet,ticks,start,end,radii};
}

// Each fixture is one 9 m ribbon, with 1 m chords, inward facing walls and a level spawn datum.
function strip(name:string,grade:number,heading:(s:number)=>number,bank:(s:number)=>number):Course {
  const points=[v(0,10)],surface:number[]=[],walls:number[]=[],lines:Lane['lines']=[];
  const length=320;
  function section(s:number,x:number) {
    return points[s].clone().add(v(Math.cos(heading(s))*x,-bank(s)*x,-Math.sin(heading(s))*x));
  }
  function quad(out:number[],a:ReturnType<typeof v>,b:typeof a,c:typeof a,d:typeof a) {
    for(const p of [a,b,c,b,d,c])out.push(p.x,p.y,p.z);
  }
  for(let s=0;s<length;s++){
    const h=heading(s+.5),dx=Math.sin(h),dz=Math.cos(h);
    const a=points[s],b=a.clone().add(v(dx,grade,dz));
    points.push(b);
    lines.push({a,b,dx,dz,s,len:1});
    const l=section(s,-4.5),r=section(s,4.5),L=section(s+1,-4.5),R=section(s+1,4.5);
    quad(surface,l,L,r,R);
    const lift=v(0,1.05);
    quad(walls,L,l,L.clone().add(lift),l.clone().add(lift));
    quad(walls,r,R,r.clone().add(lift),R.clone().add(lift));
  }
  const start:Lane={road:{kind:'road',id:name,from:'in',to:'out',width:9,centerline:points},lines,length,
    at(s){s=clamp(s,0,length);const i=Math.min(length-1,Math.floor(s));return points[i].clone().lerp(points[i+1],s-i)}};
  return {start,lanes:[start],exits:()=>[start],hubs:[],boundary:[],surface,walls,seed,dimension:'living-wilds'};
}

export function request(name:string,t:number){
  let gas=1,turn=0;
  if(['flat','up','down'].includes(name))gas=t<360?1:t<480?0:-1;
  if(name==='pulse')turn=t<300||t>=372?0:t<318||t>=354?.55:-.55;
  if(name==='wall'){
    turn=t>=240&&t<330?1:0;
    gas=t>=330&&t<480?0:1;
  }
  return {gas,turn,slide:false};
}
