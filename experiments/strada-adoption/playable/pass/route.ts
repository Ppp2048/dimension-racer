// MIT route.js and road.js adaptations. See ../PROVENANCE.md.
import { MathUtils, Vector3 } from 'three'
import {clamp,course,nearest,v,type Lane,type Course} from '../../../jolt-vehicle-integration/track.ts'
import {type Drive,wrap} from '../../../jolt-vehicle-integration/drive.ts'
const mix=MathUtils.lerp
export function smooth(a:number,b:number,x:number){
  const f=clamp((x-a)/(b-a),0,1)
  return f*f*(3-2*f)
}
export function random(seed:number){
  let x=seed|0
  return ()=>{
    x=x+0x6d2b79f5|0
    let t=Math.imul(x^x>>>15,1|x)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}
function hash(i:number){
  let k=Math.imul(i^0x51b7028f,0x68e31da4)
  k=Math.imul(k^(k>>>14),0x1b56c4e9)
  return ((k^k>>>13)>>>0)/2147483648-1
}
export function noise(x:number,z:number){
  const i=Math.floor(x),j=Math.floor(z),fx=smooth(0,1,x-i),fz=smooth(0,1,z-j)
  const k=i+j*9311
  return mix(mix(hash(k),hash(k+1),fx),mix(hash(k+9311),hash(k+9312),fx),fz)
}
function sampleSpline(points:number[][],d:number,i:number){
  const [a,y]=points[i], [b,t]=points[i+1], [c,r]=points[Math.max(0,i-1)], [e,q]=points[Math.min(i+2,points.length-1)]
  const f=(d-a)/(b-a)
  const m0=(t-r)*(b-a)/(b-c),m1=(q-y)*(b-a)/(e-a)
  return mix(y,t,f*f*(3-2*f))+f*(1-f)*((1-f)*m0-f*m1)
}
const headings=[[0,0],[740,0],[930,0],[1170,.75],[1350,.44],[1490,1.08],[1650,.27],[1780,.86],[1910,.48],[2000,.44],[2050,.56],[2150,3.31],[2200,3.45],[2370,2.62],[2570,3.12],[2820,3.03],[3000,3.03],[4000,3.03]]
const heights=[[0,36],[600,36],[800,36],[1150,49],[1450,70],[1760,88],[2050,94],[2250,91],[2580,74],[3070,48],[3450,36],[4000,36]]
export const half=4.585
export const bridge=[520,760],tunnel=[1210,1380]
export type Profile={p:Vector3,a:number,g:number,k:number,b:number}
export type PassLane=Lane & {profile:Profile[],name:string,zone:'road'|'bridge'|'tunnel',last:boolean,limit:number[]}
export const isPass=(l:Lane):l is PassLane=>'profile' in l
export function sample(l:PassLane,s:number){
  s=clamp(s,0,l.length)
  const i=Math.min(Math.floor(s),l.length-1),u=s-i,f=l.profile[i],t=l.profile[i+1]
  return {p:f.p.clone().lerp(t.p,u),a:mix(f.a,t.a,u),g:mix(f.g,t.g,u),b:mix(f.b,t.b,u),k:mix(f.k,t.k,u)}
}
export function point(r:Profile,l=0,h=0){
  return v(r.p.x+l*Math.cos(r.a),r.p.y+h+l*r.b-.00117*l*l,r.p.z+l*Math.sin(r.a))
}
export function normal(r:Profile,l:number){
  return v(Math.cos(r.a),r.b-.00234*l,Math.sin(r.a)).cross(v(Math.sin(r.a),r.g,-Math.cos(r.a))).normalize()
}
// One indexed ribbon feeds the GPU and Jolt. Material coordinates continue across edges.
export const xs=[-half,-3.96,-2.36,0,2.36,3.96,half]
export function strip(rows:Profile[]){
  const positions:number[]=[],normals:number[]=[],indices:number[]=[],uv:number[]=[],n=xs.length
  for(let d=0;d<rows.length;d++)for(let i=0;i<n;i++){
    const x=xs[i],j=d*n+i
    positions.push(...point(rows[d],x).toArray())
    const tangent=point(rows[Math.min(rows.length-1,d+1)],x).sub(point(rows[Math.max(0,d-1)],x))
    const a=rows[d].a
    normals.push(...v(Math.cos(a),rows[d].b-.00234*x,Math.sin(a)).cross(tangent).normalize().toArray())
    uv.push(x,d)
    if(i&&d)indices.push(j-n-1,j-n,j-1,j-n,j,j-1)
  }
  return {positions:Float32Array.from(positions),normals,uv,indices}
}

export function buildPass(straight=false){
  const length=straight?6000:3900
  const rows:Profile[]=[]
  let h=0,y=0
  for(let d=0;d<=length;d++){
    while(!straight&&d>headings[h+1][0])h++
    while(!straight&&d>heights[y+1][0])y++
    const a=straight?0:sampleSpline(headings,d,h)
    const p=v(0,straight?36:sampleSpline(heights,d,y))
    if(d){
      const prev=rows[d-1],theta=(a+prev.a)*.5,len=Math.sqrt(1-(p.y-prev.p.y)**2)
      p.x=prev.p.x+Math.sin(theta)*len;p.z=prev.p.z-Math.cos(theta)*len
    }
    rows.push({p,a,g:0,k:0,b:0})
  }
  // Centred derivatives inside, one-sided at the open ends.
  rows[0].g=rows[1].p.y-rows[0].p.y
  rows[length].g=rows[length].p.y-rows[length-1].p.y
  for(let i=1;i<length;i++){
    const r=rows[i]
    r.g=(rows[i+1].p.y-rows[i-1].p.y)*.5
    r.k=(rows[i+1].a-rows[i-1].a)*.5
    r.b=clamp((rows[Math.min(length,i+15)].a-rows[Math.max(0,i-15)].a)*-.114,-.065,.065)
  }
  const ribbon=strip(rows),surface:number[]=[],walls:number[]=[]
  for(const j of ribbon.indices)surface.push(ribbon.positions[3*j],ribbon.positions[3*j+1],ribbon.positions[3*j+2])
  for(let i=1;i<=length;i++)for(const sign of [-1,1]){
    const a=point(rows[i-1],sign*half),b=point(rows[i],sign*half)
    const c=a.clone().add(v(0,1.05)),d=b.clone().add(v(0,1.05))
    for(const p of sign>0?[a,c,b,c,d,b]:[a,b,c,c,b,d])walls.push(...p.toArray())
  }
  const ends=straight?[1000,2000,3000,4000,5000,length]:[520,760,1210,1380,1730,1990,2220,2630,3090,length]
  const names=['Launch straight','North viaduct','Pine sweep','Granite tunnel','The esses','Summit lookout','Switchback','South descent','Lake curve','Finish straight']
  const limit=rows.map(r=>Math.sqrt(5.2/Math.max(.0001,Math.abs(r.k))))
  for(let i=length-1;i>=0;i--)limit[i]=Math.min(limit[i],Math.sqrt(limit[i+1]**2+13))
  const lanes:PassLane[]=ends.map((end,i)=>{
    const start=ends[i-1]??0,profile=rows.slice(start,end+1),centerline=profile.map(r=>r.p)
    const lines=centerline.slice(1).map((b,s)=>{
      const a=centerline[s],dx=b.x-a.x,dz=b.z-a.z
      return {a,b,dx,dz,len:Math.hypot(dx,dz),s}
    })
    const id='living-wilds/'+(straight?'runway':'pass')
    return {road:{kind:'road',id:id+'-'+i,from:id+i,to:id+(i+1),width:half*2,centerline},
      name:straight?'Speed trial':names[i],last:end===length,profile,lines,length:end-start,
      zone:start===bridge[0]?'bridge':start===tunnel[0]?'tunnel':'road',limit:limit.slice(start,end+1),
      at(s){return sample(this,s).p}}
  })
  // Terminal has a short runout beyond the timing line for the existing Drive lookahead.
  const last=lanes.at(-1)!,tail=last.at(last.length),forward=tail.clone().sub(last.at(last.length-1))
  const runout:Lane={...last,road:{...last.road,id:'living-wilds/runout',from:last.road.to,to:'living-wilds/end'},
    lines:[],length:80,at:s=>tail.clone().addScaledVector(forward,s)}
  const road:Course={seed:2048,dimension:'living-wilds',lanes,start:lanes[0],surface,walls,boundary:[],
    hubs:lanes.map(l=>({id:l.road.from,p:l.at(0)})),exits:id=>[...lanes,runout].filter(l=>l.road.from===id)}
  return {road,rows,ribbon,straight}
}
export type Pass=ReturnType<typeof buildPass>

// All runtime lookups begin with the current Drive and follow its selected exit only.
export function roadAt(d:Drive,ahead=0){
  let lane=d.lane,s=d.s+ahead
  if(s>lane.length&&!(isPass(lane)&&lane.last)){s-=lane.length;lane=d.next}
  if(!d.course.lanes.includes(lane))throw Error('Foreign edge')
  const legacy=lane as Lane & {bank?:(s:number)=>number,wet?:(s:number)=>number}
  const frame=()=>{
    if(isPass(lane))return sample(lane,s)
    const start=lane.at(s-2),p=lane.at(s),end=lane.at(s+2),delta=end.clone().sub(start)
    const a=Math.atan2(delta.x,-delta.z)
    const bend=wrap(Math.atan2(end.x-p.x,p.z-end.z)-Math.atan2(p.x-start.x,start.z-p.z))
    return {p,a,b:legacy.bank?.(s)??0,g:delta.y/Math.max(.01,Math.hypot(delta.x,delta.z)),k:s>2&&s<lane.length-2?bend/2:0}
  }
  const r=frame()
  return {...r,dimension:d.course.dimension,edge:lane.road.id,width:lane.road.width,
    forward:v(Math.sin(r.a),r.g,-Math.cos(r.a)).normalize(),side:v(Math.cos(r.a),r.b,Math.sin(r.a)),
    surface:'asphalt',wet:!!legacy.wet?.(s),zone:isPass(lane)?lane.zone:'road'}
}

// Retain the actual seed graph and its exterior contour. Resample the longitudinal profile once per shared vertex.
export function smoothGraph(){
  const c=course(2048,'living-wilds')
  for(const l of c.lanes){
    const at=l.at,y0=at(0).y,y1=at(l.length).y
    l.at=s=>{
      const p=at(s),shelf=Math.min(15,l.length*.22),t=clamp((s-shelf)/(l.length-2*shelf),0,1)
      p.y=mix(y0,y1,t*t*(3-2*t));return p
    }
  }
  const heights=new Map<string,number>()
  function height(x:number,z:number){
    const key=x+','+z
    if(!heights.has(key)){
      const p=v(x,0,z)
      let distance=Infinity,y=0
      for(const lane of c.lanes){
        const hit=nearest(lane,p)
        if(hit.d<distance){distance=hit.d;y=lane.at(hit.s).y}
      }
      heights.set(key,y)
    }
    return heights.get(key)!
  }
  for(let i=0;i<c.surface.length;i+=3)c.surface[i+1]=height(c.surface[i],c.surface[i+2])
  for(let i=0;i<c.walls.length;i+=3)c.walls[i+1]=height(c.walls[i],c.walls[i+2])+([2,4,5].includes(i/3%6)?1.05:0)
  for(const pair of c.boundary)for(const p of pair)p.y=height(p.x,p.z)
  return c
}
