import {join,mouth,centre,offset,width,crown} from './passage.ts'
import {sample,half as bore,xs as rails,type Pass,type PassLane,type Profile} from '../strada-adoption/playable/pass/route.ts'
import {wrap,type Drive} from '../jolt-vehicle-integration/drive.ts'
import {v,type Lane} from '../jolt-vehicle-integration/track.ts'
import {frame as sky} from '../02-celestial-divide/src/route.js'
import {frame as rift,ROAD} from '../03-glitched-reality/src/course.js'
import {height} from '../04-lost-ages/src/desert.js'

// Only survey coordinates come from the external chapters. Rebuild all lane
// lookups and the static Jolt triangle soup before Session creates Drive.
const dimensions={celestial:'celestial-divide',glitched:'glitched-reality',ages:'lost-ages'} as const
type Source=keyof typeof dimensions
export const chapter=new URLSearchParams(location.search).get('chapter')||'valdora'
export const joined=chapter==='ages'&&new URLSearchParams(location.search).has('loop')
export const scenic=Object.hasOwn(dimensions,chapter)
export const title:Record<string,string>={valdora:'Valdora',celestial:'Celestial Divide',glitched:'Glitched Reality',ages:'Lost Ages',wilds:'Living Wilds'}
export const end=chapter==='glitched'?Math.floor(ROAD):chapter==='valdora'?3880:chapter==='wilds'?3090:3000
// The existing recovery plane is at Y=-4. Keep surveyed negative elevations above it in physics space.
export const datum=80
const origins=new WeakMap<Lane,number>()
export function station(d:Drive){
 const s=(origins.get(d.lane)??0)+d.s
 // Drive retains lane ownership for three metres into the next section.
 // Keep road effects moving during that overlap, including wide outside lines.
 if(d.remaining>.001||!d.next.lines.length)return s
 const a=d.next.lines[0],p=d.car.pose.p
 return s+Math.max(0,Math.min(3,((p.x-a.a.x)*a.dx+(p.z-a.a.z)*a.dz)/a.len))
}
export function fitRoad(pass:Pass){
 const c=pass.road,world=dimensions[chapter as Source]
 if(!world)throw Error('Missing Jolt survey')
 const half=chapter==='celestial'?5.8:chapter==='ages'?5.35:7.25
 const forest=joined?{lanes:c.lanes,hubs:c.hubs,exits:c.exits,surface:c.surface,walls:c.walls}:undefined
 const length=joined?join:end+32 // braking margin beyond the trigger and lookahead for Cameras
 const rows:Profile[]=[]
 for(let s=0;s<=length;s++){
   if(joined&&s>=mouth){
     const {p,a}=centre(s-mouth)
     rows.push({p:p.clone(),a,b:0,g:0,k:0})
     continue
   }
   const f=chapter==='ages'?{x:0,z:-s,y:height(0,s),h:0}:chapter==='celestial'?sky(Math.min(3000,s)):rift(Math.min(end,s)) as {x:number,y:number,z:number,h:number}
   const p=joined?v(f.x,f.y,f.z).add(offset):v(f.x,f.y+datum,f.z)
   const prev=rows[s-1]
   if(s>end&&chapter!=='ages')p.copy(prev.p).addScaledVector(prev.p.clone().sub(rows[s-2].p),1)
   rows.push({p,a:prev?prev.a+wrap(f.h-prev.a):f.h,b:0,g:0,k:0})
 }
 c.surface=[];c.walls=[]
 const xs=[-half,-half*.5,0,half*.5,half]
 let last:ReturnType<typeof v>[]=[]
 for(let i=0;i<=length;i++){
   const r=rows[i],before=rows[Math.max(0,i-1)],after=rows[Math.min(length,i+1)]
   r.k=(after.a-before.a)*.5
   r.g=(after.p.y-before.p.y)*.5
   const t=i-mouth
   const line=joined?rails.map(l=>{
     const x=l*width(t)/bore
     return v(r.p.x+x*Math.cos(r.a),t<0?height(x,i)+offset.y:r.p.y+crown(t,x),r.p.z+x*Math.sin(r.a))
   }):xs.map(x=>v(r.p.x+x*Math.cos(r.a),chapter==='ages'?height(x,i)+datum:r.p.y,r.p.z+x*Math.sin(r.a)))
   if(i){
     for(let j=1;j<line.length;j++){
       for(const p of [last[j-1],last[j],line[j-1],last[j],line[j],line[j-1]])c.surface.push(p.x,p.y,p.z)
     }
     for(const j of [0,line.length-1]){
       const a=last[j],b=line[j],u=a.clone().add(v(0,1.1)),w=b.clone().add(v(0,1.1))
       for(const p of j?[a,u,b,u,w,b]:[a,b,u,u,b,w])c.walls.push(p.x,p.y,p.z)
     }
   }
   last=line
 }
 // Same cruise envelope as the paper road. Bound vertical acceleration on the dunes.
 const limits=rows.map((r,i)=>{
   const crest=i?Math.max(0,rows[i-1].g-r.g):0
   return Math.min(Math.sqrt(5.2/Math.max(.0001,Math.abs(r.k))),Math.sqrt(6/Math.max(.0001,crest)))
 })
 for(let i=length-1;i>=0;i--)limits[i]=Math.min(limits[i],Math.sqrt(limits[i+1]**2+13))
 const lanes:PassLane[]=[]
 for(let start=0;start<length;){
   const to=joined&&start<mouth?Math.min(mouth,start+200):length-start<320?length:start+200
   const profile=rows.slice(start,to+1),centerline=profile.map(row=>row.p)
   const lines=centerline.slice(1).map((b,s)=>{
     const a=centerline[s],dx=b.x-a.x,dz=b.z-a.z
     return {a,b,dx,dz,len:Math.hypot(dx,dz),s}
   })
   const offsetFromMouth=start-mouth
   const lane:PassLane & {halfAt?:(s:number)=>number}={road:{kind:'road',id:world+'/road-'+start,from:world+'/'+start,to:world+'/'+to,width:2*(joined?width(offsetFromMouth):half),centerline},
     halfAt:joined?s=>width(offsetFromMouth+s):undefined,
     profile,lines,length:to-start,limit:limits.slice(start,to+1),zone:joined&&start>=mouth?'tunnel':'road',last:!joined&&to===length,name:title[chapter],
     at(s){return sample(this,s).p}}
   lanes.push(lane);origins.set(lane,start);start=to
 }
 const final=lanes.at(-1)!,tail=rows[length].p,forward=tail.clone().sub(rows[length-1].p)
 const runout:Lane={road:{...final.road,id:world+'/runout',from:final.road.to,to:world+'/end'},length:80,lines:[],at:s=>tail.clone().addScaledVector(forward,s)}
 pass.rows=rows;c.lanes=lanes;c.start=lanes[0];c.dimension=world
 c.hubs=lanes.map(l=>({id:l.road.from,p:l.at(0)}))
 c.exits=id=>id===final.road.to?[runout]:lanes.filter(l=>l.road.from===id)
 if(forest){
   const first=forest.lanes[0]
   if(first.road.id!=='lost-ages/mouth'||tail.distanceTo(first.at(0))>1e-6)throw Error('Disconnected Sphinx bore')
   final.road.to=first.road.from
   final.name='Gallery of the Sun'
   let start=join
   for(const lane of forest.lanes){origins.set(lane,start);start+=lane.length}
   c.lanes=[...lanes,...forest.lanes]
   c.hubs=c.hubs.concat(forest.hubs)
   c.surface=c.surface.concat(forest.surface)
   c.walls=c.walls.concat(forest.walls)
   const forward=new Map(lanes.slice(1).map(l=>[l.road.from,l]))
   c.exits=id=>id===first.road.from?[first]:forward.has(id)?[forward.get(id)!]:forest.exits(id)
 }
}
