export const APPROACH = 1800
export const HALF_WIDTH = 5
export const LENGTH = APPROACH
export const TUNNELS = [
  { start:325, end:490 }, { start:885, end:1090 }, { start:1500, end:APPROACH }
]
export const splits = [885, APPROACH]
export const halfWidth = () => HALF_WIDTH

// The first bend opens the lake view, then cuts deep into the mountain.
const keys = [
  [-181,-.64], [-36,-.05], [0,-.05], [128,.43], [304,-.14], [445,-.31],
  [550,-.16], [713,.38], [859,-.20], [1000,-.42], [1165,.02],
  [1278,.37], [1447,-.25], [1530,-.28], [1690,0], [1800,0]
]
function turn(s, derivative=false){
  for(let i=1;i<keys.length;i++) {
    const [a,from]=keys[i-1], [b,to]=keys[i]
    if(s>b)continue
    const k=Math.max(0,(s-a)/(b-a))
    if(derivative)return 6*k*(1-k)*(to-from)/(b-a)
    return from+(to-from)*k*k*(3-2*k)
  }
  return 0
}
export const curvature=s=>turn(s,true)
const map=[]
map[APPROACH]=[0,0]
for(let i=APPROACH-1;i>=-180;i--){
  const h=turn(i+.5),[x,z]=map[i+1]
  map[i]=[x-Math.sin(h),z+Math.cos(h)]
}
function altitude(s) {
  const d=s-APPROACH
  return 1.55*Math.sin(d/117)+.54*Math.sin(d/79)+.41*Math.sin(d/125)-.0015486*d
    +5.35*(1-Math.cos(d/285))+2.1*(1-Math.cos(d/88))
}
export function frame(s,offset=0) {
  // Continue the exit grade for camera lookahead beyond the finish.
  if(s>=APPROACH) {
    const grade=altitude(APPROACH+.5)-altitude(APPROACH-.5)
    return {x:offset,y:grade*(s-APPROACH),z:APPROACH-s,h:0,pitch:Math.atan(grade)}
  }
  const i=Math.floor(s), [x,z]=map[i], h=turn(s)
  const si=Math.sin(h),co=Math.cos(h)
  return {x:x+(s-i)*si+offset*co, y:altitude(s),z:z-(s-i)*co+offset*si,
    h,pitch:Math.atan(altitude(s+.5)-altitude(s-.5))}
}

// No dependence on the simulation clock. Stopping the car or recovering
// inside a tunnel must not queue another teleport.
export function passage(s) {
  const tunnel=TUNNELS.findIndex(t=>s>=t.start&&s<t.end)+1
  const progress=(a,b)=>Math.min(1,Math.max(0,(s-a)/(b-a)))
  return {tunnel,
    power:progress(1610,1745)*(1-progress(1810,1920))}
}
