import {isPass,sample,roadAt} from '../strada-adoption/playable/pass/route.ts'
import type {Course} from '../jolt-vehicle-integration/track.ts'
import type {Drive} from '../jolt-vehicle-integration/drive.ts'
export {bindRegion} from '../human-dimension/layout.ts'

// One directed, contiguous path per worker. A different itinerary must mount its own chart.
export function chart(course:Course){
  let hash=2166136261,station=0
  function mix(s:string){
    for(let i=0;i<s.length;i++)hash=Math.imul(hash^s.charCodeAt(i),16777619)
  }
  mix(JSON.stringify([course.dimension,course.seed]))
  const edges=course.lanes.map((lane,i)=>{
    if(!isPass(lane)||i&&course.lanes[i-1].road.to!==lane.road.from)throw Error('Disconnected graph chart')
    const {id,from,to,width}=lane.road
    const next=course.exits(to).map(x=>x.road.id)
    mix(JSON.stringify([id,from,to,width,lane.length,next]))
    const start=station
    station+=lane.length
    // Avoid browser/libm differences below 10 micrometres in a kilometre-scale chart.
    for(const {p,a,g,k,b} of lane.profile)mix(JSON.stringify([p.x,p.y,p.z,a,g,k,b].map(v=>Math.round(v*1e5))))
    return {start,end:station,id,from,to,next}
  })
  return {key:course.dimension+'/'+course.seed+'/'+(hash>>>0).toString(16),edges}
}

export function mount(course:Course,expected:string){
  const {key,edges}=chart(course)
  if(key!==expected)throw Error('No authored scenery for graph '+key)
  return (drive:Drive)=>{
    const i=course.lanes.indexOf(drive.lane),e=edges[i]
    if(drive.course!==course||!e||!isPass(drive.lane)||drive.lane.road.id!==e.id||
       !e.next.includes(drive.next.road.id))throw Error('Uncharted edge or branch')
    const r=sample(drive.lane,drive.s),cs=Math.cos(r.a),sn=Math.sin(r.a)
    return {dimension:course.dimension,graph:key,edge:e.id,local:drive.s,station:e.start+drive.s,
      position:r.p,elevation:r.p.y,grade:r.g,banking:r.b,curvature:r.k,
      tangent:[sn,r.g,-cs],lateral:[cs,r.b,sn],surface:roadAt(drive),
      from:e.from,to:e.to,previous:edges[i-1]?.id,exits:e.next,selected:drive.next.road.id}
  }
}
