// The survey is in Blender XY metres with elevation in column four.
import samples from './routes.json' with {type:'json'}
const scale=1.68
const path=[]
export const stops=[]
const corners=[]
let metres=0
function add([x,z,,y]){
  x*=scale;z*=scale
  const last=path.at(-1)
  if(last)metres+=Math.hypot(x-last.x,-z-last.z,y-last.y)
  path.push({x,y,z:-z,s:metres})
}
// Exactly tangent to both 9 m junction arms, including straight transfers.
function leg(label,start,end,junction){
  const b=samples[start]
  if(junction){
    const a=path.at(-1),[x,z]=junction
    if(Math.hypot(b[0]-a.x/scale,b[1]+a.z/scale)<16)corners.push(metres+7.3*scale)
    for(let i=1;i<24;i++){
      const t=i/24,u=1-t
      add([a.x/scale*u*u+2*x*u*t+b[0]*t*t,-a.z/scale*u*u+2*z*u*t+b[1]*t*t,0,a.y])
    }
  }
  for(let i=start;;i+=Math.sign(end-start)){
    add(samples[i])
    if(i===start){
      stops.push([metres,label])
    }
    if(i===end)break
  }
}
leg('Refraction',27,409)
leg('East rim',1155,1506,[-34,184])
leg('Shear',1507,1990,[202,66])
leg('The Drop',410,836,[0,-198])
export const ROAD=metres
export const LENGTH=ROAD+158
export const CAPTURE=ROAD-98
stops.push([330,'Fault line'],[stops[2][0]+410,'Caldera'])
stops.sort((a,b)=>a[0]-b[0])
export const splits=stops.slice(1).map(([s])=>s).concat(LENGTH)
stops.push([ROAD-230,'Event horizon'],[LENGTH,'Singularity'])
// Wide pockets can be explored on either side of the filaments. Narrow
// gradually for the right-angle turn and the gravitational capture.
export function halfWidth(s){
  const width=5.65+14*ramp(s,0,180)*(1-ramp(s,ROAD-430,ROAD-100))
  return 5.65+(width-5.65)*Math.min(...corners.map(c=>ramp(Math.abs(s-c),32,230)))
}
export const ramp=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)))
export function cornerSpeed(s){
  let target=83
  for(const end of corners){
    const gap=end-s
    if(gap>=-11)target=Math.min(target,Math.sqrt(121+32*Math.max(0,gap-10)))
  }
  return target
}
function at(s){
  let a=0,b=path.length-1
  while(b-a>1){
    const m=(a+b)>>1
    if(path[m].s<=s)a=m
    else b=m
  }
  const p=path[a],q=path[b],u=(s-p.s)/(q.s-p.s)
  return {x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u,z:p.z+(q.z-p.z)*u}
}
export function frame(s,offset=0){
  s=Math.min(ROAD,s)
  const a=at(s-1.3),b=at(s+1.3),p=at(s)
  p.h=Math.atan2(b.x-a.x,a.z-b.z)
  p.pitch=Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z))
  p.x+=Math.cos(p.h)*offset
  p.z+=Math.sin(p.h)*offset
  return p
}
export function curvature(s){
  const turn=frame(s+2).h-frame(s-2).h
  return Math.atan2(Math.sin(turn),Math.cos(turn))/4
}
