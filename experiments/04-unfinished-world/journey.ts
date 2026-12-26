import { choices, itinerary, type Dimension, type Junction, type Portal, type RouteGraph } from '../route-graph/graph.ts'
import { v, type Lane } from '../jolt-vehicle-integration/track.ts'
import type { Drive } from '../jolt-vehicle-integration/drive.ts'
import {elevation} from './ramps'
import { half as sourceHalf, strip, sample, smooth, point, type Pass, type PassLane } from '../strada-adoption/playable/pass/route.ts'
import type { Sample } from '../strada-adoption/playable/session.ts'
import { dt } from '../jolt-vehicle-integration/vehicle.ts'
import { lockSeconds } from '../wilds-journey/entry.ts'

export const half=5.4, horizon=90, gate=3840, length=3900
export const plates=[
  [0,'Event horizon'],[horizon,'Blank folio'],[435,'First marks'],[785,'Ink wash'],
  [1040,'Pop-up valley'],[1290,'Victorian terraces'],[1600,'Toy shop'],[1850,'Paper flight'],[2090,'The bindery'],
  [2400,'City of bells'],[2830,'Concertina'],[3280,'Bookbinder'],[3640,'The great clock'],[gate,'Handoff']
] as const
const world=(s:number):Dimension=>s<horizon?'glitched-reality':s<gate?'unfinished-world':'lost-ages'

// Same one-metre survey, plate boundaries and landmark stations. Alternating
// tangent easements keep curvature continuous at the mouths of the bends.
// Clear the launch, receiving and gateway sight lines before turning again.
export const sweeps=[
  [395,745,.34],[786,1038,-.26],
  [1065,1315,.28],[1340,1630,-.35],
  [1720,2040,.39],[2070,2335,-.32],[2365,2605,.22],
  [2808,2957,-.104],[3158,3390,.17],[3615,3780,-.152]
] as const

// A fresh survey on the pass builder's one-metre grid. No authored track is edited.
// Keep profile, Drive nearest-line queries, walls and the Jolt soup on the same datum.
export function bindBook(pass:Pass,tunnel=false) {
  const chapterAt=(s:number)=>tunnel&&s>=gate?'unfinished-world' as const:world(s)
  const {road:c,rows}=pass
  if(rows.length!==length+1)throw Error('Unexpected pass grid')
  for(const [i,r] of rows.entries()){
    r.a=0
    for(const [start,end,angle] of sweeps)r.a+=angle*smooth(start,end,i)
    r.p.set(0,36+elevation(i)+8*smooth(510,910,i)-11*smooth(1120,1550,i)+9*smooth(1700,2060,i)
      -7*smooth(2220,2650,i)+4*smooth(3110,3400,i),0)
    if(i){
      const prev=rows[i-1],a=(r.a+prev.a)*.5,n=Math.sqrt(1-(r.p.y-prev.p.y)**2)
      r.p.x=prev.p.x+Math.sin(a)*n
      r.p.z=prev.p.z-Math.cos(a)*n
    }
  }
  c.surface.length=c.walls.length=0
  for(const [i,r] of rows.entries()){
    const prev=rows[Math.max(0,i-1)],next=rows[Math.min(length,i+1)]
    r.k=(next.a-prev.a)*.5
    r.b=-3.42*r.k
    r.g=(next.p.y-prev.p.y)*.5
    if(i)for(const side of [-half,half]){
      const a=point(prev,side),b=point(r,side),u=a.clone().add(v(0,1.05)),w=b.clone().add(v(0,1.05))
      for(const p of side>0?[a,u,b,u,w,b]:[a,b,u,u,b,w])c.walls.push(...p.toArray())
    }
  }
  const ribbon=pass.ribbon=strip(rows)
  // Preserve the shared strip topology. Resample the actual widened crown
  // from the same profile as the walls rather than scaling the render mesh.
  for(let j=0;j<ribbon.uv.length/2;j++){
    const x=ribbon.uv[2*j]*half/sourceHalf,i=ribbon.uv[2*j+1]
    ribbon.uv[2*j]=x
    point(rows[i],x).toArray(ribbon.positions,3*j)
    const tangent=point(rows[Math.min(length,i+1)],x).sub(point(rows[Math.max(0,i-1)],x))
    const r=rows[i]
    v(Math.cos(r.a),r.b-.00234*x,Math.sin(r.a)).cross(tangent).normalize().toArray(ribbon.normals,3*j)
  }
  for(const j of ribbon.indices)c.surface.push(...ribbon.positions.subarray(j*3,j*3+3))
  const limit=rows.map(r=>Math.sqrt(5.2/Math.max(.0001,Math.abs(r.k))))
  // Match the 38.5 m/s entry limit of the first dune over the approach.
  if(tunnel)for(let i=gate-290;i<=length;i++)
    limit[i]=Math.min(limit[i],Math.sqrt(37.6**2+12*Math.max(0,gate-18-i)))
  for(let i=length-1;i>=0;i--)limit[i]=Math.min(limit[i],Math.sqrt(limit[i+1]**2+13))
  const nodes=new Map<string,Junction>(),portals:Portal[]=[],path:string[]=[]
  const lanes:PassLane[]=[]
  for(const [i,[start,name]] of plates.entries()){
    const end:number=plates[i+1]?.[0]??length,dimension=chapterAt(start)
    const profile=rows.slice(start,end+1),centerline=profile.map(r=>r.p)
    const lines=centerline.slice(1).map((b,s)=>{
      const a=centerline[s],dx=b.x-a.x,dz=b.z-a.z
      return {a,b,dx,dz,len:Math.hypot(dx,dz),s}
    })
    const from=dimension+'/'+start,to=dimension+'/'+end,id=dimension+'/plate-'+i
    for(const [key,k] of [[from,start],[to,end]] as const)nodes.set(key,{id:key,dimension,position:rows[k].p})
    const prev=lanes.at(-1)
    if(prev&&prev.road.to!==from){
      const portal:Portal={kind:'portal',id:prev.road.to+'→'+from,from:prev.road.to,to:from}
      portals.push(portal);path.push(portal.id)
    }
    lanes.push({road:{kind:'road',id,from,to,centerline,width:half*2},profile,lines,name:tunnel&&start>=3640?'Archive tunnel':name,
      limit:limit.slice(start,end+1),length:end-start,last:end===length,zone:'road',at(s){return sample(this,s).p}})
    path.push(id)
  }
  c.lanes=lanes;c.start=lanes[0];c.dimension=world(0)
  c.hubs=[...nodes.values()].map(n=>({id:n.id,p:v().copy(n.position)}))
  const graph:RouteGraph={version:1,seed:c.seed,start:c.start.road.from,nodes:[...nodes.values()],
    edges:[...lanes.map(l=>l.road),...portals]}
  itinerary(graph,graph.start,path)
  const last=lanes.at(-1)!,tail=rows[length].p,forward=tail.clone().sub(rows[length-1].p)
  const runout:Lane={...last,road:{...last.road,id:'lost-ages/runout',from:last.road.to,to:'lost-ages/end'},
    length:80,lines:[],at:s=>tail.clone().addScaledVector(forward,s)}
  c.exits=id=>id===last.road.to?[runout]:choices(graph,id)
    .flatMap(e=>e.kind==='portal'?choices(graph,e.to):[e]).map(e=>lanes.find(l=>l.road.id===e.id)!)
  const offsets=new Map<Lane,number>(lanes.map((l,i)=>[l,plates[i][0]]))
  function cursor(d:Drive){
    const start=offsets.get(d.lane)
    if(start===undefined||d.course!==c)throw Error('Foreign route cursor')
    // Drive commits 3 m inside the next edge. Interpolate the visual
    // cursor across that interval without advancing physical ownership.
    const end=start+d.lane.length
    const row=rows[end],delta=d.car.pose.p
    const ahead=d.remaining<.01?Math.max(0,Math.min(3,
      (delta.x-row.p.x)*Math.sin(row.a)-(delta.z-row.p.z)*Math.cos(row.a))):0
    return {station:start+d.s+ahead,edge:d.lane.road.id,dimension:chapterAt(start)}
  }
  // Same fixed-tick handoff as Wilds Entry, armed separately for both directed edges.
  let remaining=0,gas=0
  const fired=new Set<string>()
  function step(d:Drive,input:Sample,tick:(x:Sample)=>void){
    const speed=d.car.speed
    if(!remaining&&speed>0&&d.remaining<=Math.min(16,.21*speed)){
      const link=portals.find(p=>p.from===d.lane.road.to&&p.to===d.next.road.from)
      if(link&&!fired.has(link.id)){
        fired.add(link.id);remaining=Math.round(lockSeconds/dt);gas=Math.max(0,Math.min(1,d.appliedGas))
      }
    }
    if(!remaining){
      tick(input)
      c.dimension=cursor(d).dimension
      return
    }
    const t=smooth(0,1,(1-remaining*dt/lockSeconds)*2.4)
    tick({gas:gas+(speed<5?.43-gas:.21-gas)*t,turn:0,assist:true,choice:-1,slide:false,boost:false,recover:false})
    c.dimension=cursor(d).dimension
    remaining--
  }
  return {graph,path,cursor,step,fired,get locked(){return remaining>0}}
}
