import {choices,itinerary,type Portal,type RouteGraph} from '../route-graph/graph.ts'
import {isPass,type PassLane} from '../strada-adoption/playable/pass/route.ts'
import type {Course,Lane} from '../jolt-vehicle-integration/track.ts'
import type {Drive} from '../jolt-vehicle-integration/drive.ts'
import {chart} from '../visual-fidelity/world.ts'

export const order=['human','celestial-divide','glitched-reality','unfinished-world','lost-ages','living-wilds'] as const
export const threshold=90
export const label={'lost-ages':'Lost Ages · The Mouth','living-wilds':'Living Wilds','human':'Valdora · Lake district'}
type World=keyof typeof label
export function world(l:Lane):World{
 const w=l.road.id.split('/')[0]
 if(w!=='lost-ages'&&w!=='living-wilds'&&w!=='human')throw Error('Unknown journey edge')
 return w
}
function cross(a:Lane,b:Lane):Portal{
 const from=world(a),to=world(b)
 if(order[(order.indexOf(from)+1)%order.length]!==to)throw Error('Wrong world order')
 if(a.at(a.length).distanceTo(b.at(0))>.00001)throw Error('Open seam')
 return {kind:'portal',id:from+'→'+to,from:a.road.to,to:b.road.from}
}
const routes=new WeakMap<Course,ReturnType<typeof connect>>()
export function bindJourney(c:Course){
 const result=connect(c)
 routes.set(c,result)
 return result
}
function connect(c:Course){
 // Keep the original chart for the worker and collider. Only split the first edge's
 // sample ownership. Drive caches exits in its constructor so bind before Session.init.
 const survey=chart(c),lanes=c.lanes
 const first=lanes[0],last=lanes.at(-1)!
 if(!isPass(first)||lanes.length!==10||survey.edges[9].start!==3090)throw Error('Pass changed')
 const [tail]=c.exits(last.road.to)
 const mouth:PassLane={...first,road:{...first.road,id:'lost-ages/mouth',from:'lost-ages/in',to:'lost-ages/exit',
   centerline:first.road.centerline.slice(0,threshold+1)},lines:first.lines.slice(0,threshold),zone:'tunnel',name:'The Mouth',
   length:threshold,profile:first.profile.slice(0,threshold+1),limit:first.limit.slice(0,threshold+1)}
 first.lines=first.lines.slice(threshold).map(l=>({...l,s:l.s-threshold}))
 first.length-=threshold
 first.profile=first.profile.slice(threshold)
 first.limit=first.limit.slice(threshold)
 first.road.centerline=first.road.centerline.slice(threshold)
 for(const l of [last,tail])for(const key of ['id','from','to'] as const)l.road[key]=l.road[key].replace('living-wilds/','human/')
 lanes.unshift(mouth)
 c.start=mouth
 c.hubs.unshift({id:mouth.road.from,p:mouth.at(0)})
 const names=['The Mouth','Veil of rain','Cloud bridge','River gardens','Fig cathedral','Lion avenue','Hanging city','Switchback','Blackwater','Sun gate','Valdora']
 lanes.forEach((l,i)=>{
   if(!isPass(l))throw Error('Expected survey')
   l.name=names[i]
   if(i===4)l.zone='road'
   c.hubs[i].id=l.road.from
   c.hubs[i].p=l.at(0)
 })
 const portals=[cross(mouth,first),cross(lanes.at(-2)!,last)]
 const all=[...lanes,tail]
 // The old five-world union lacks human. Graph traversal only reads node IDs.
 const graph={version:1,seed:c.seed,start:mouth.road.from,
   nodes:all.map(l=>({id:l.road.from,position:l.at(0),dimension:world(l)})),
   edges:[...all.map(l=>l.road),...portals]} as RouteGraph
 const path=lanes.flatMap(l=>[l.road.id,...portals.filter(p=>p.from===l.road.to).map(p=>p.id)])
 itinerary(graph,graph.start,path)
 c.exits=id=>choices(graph,id).flatMap(e=>e.kind==='portal'?choices(graph,e.to):[e])
   .map(e=>all.find(l=>l.road.id===e.id)!)
 Object.assign(c,{dimension:world(mouth)})
 return {graph,survey,portals,path}
}
export function returnPortal(d:Drive){
 const plan=routes.get(d.course)
 return plan?.portals.some(p=>p.from===d.lane.road.to&&p.to===d.next.road.from&&world(d.next)==='human')??false
}
export function cursor(c:Course,key:string){
 const plan=routes.get(c)
 if(!plan||key!==plan.survey.key)throw Error('Missing survey')
 const starts=new Map<Lane,number>()
 let d=0
 for(const l of c.lanes){starts.set(l,d);d+=l.length}
 return (drive:Drive)=>{
   const at=starts.get(drive.lane)
   if(at===undefined||drive.course!==c||!c.exits(drive.lane.road.to).includes(drive.next))throw Error('Unknown exit')
   return {station:at+drive.s,edge:drive.lane.road.id,dimension:world(drive.lane)}
 }
}
