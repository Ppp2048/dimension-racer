export const APPROACH = 3000
export const HALF_WIDTH = 5
export const LENGTH = APPROACH
export const TUNNELS = [
  { start:325, end:490 }, { start:885, end:1090 }, { start:APPROACH-300, end:APPROACH }
]
export const PRACTICE = TUNNELS[2].start-70
export const RIDGE = 1878
export const splits = [TUNNELS[1].start, RIDGE, APPROACH]
export const halfWidth = () => HALF_WIDTH

// The first bend opens the lake view, then cuts deep into the mountain.
const keys = [
  [-181,-.64], [-36,-.05], [0,-.05], [128,.43], [304,-.14], [445,-.31],
  [550,-.16], [713,.38], [859,-.20], [1000,-.42], [1165,.02],
  [1278,.37], [1458,-.29], [1658,-.52], [1864,.33], [2024,.41],
  [2218,-.43], [2328,-.09], [2478,.37], [2647,-.25], [2730,-.28],
  [2890,0], [APPROACH,0]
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
function valley(d) {
  return 1.55*Math.sin(d/117)+.54*Math.sin(d/79)+.41*Math.sin(d/125)-.0015486*d
    +5.35*(1-Math.cos(d/285))+2.1*(1-Math.cos(d/88))
}
// The new 1,200 m lakeside section rejoins at the same elevation, heading
// and grade. Original grades before and after the two joins remain intact.
const entry=1278, exit=2478, join=exit-APPROACH
const slope=valley(join+.5)-valley(join-.5)
function altitude(s){
  if(s<=entry)return valley(join+s-entry)
  if(s>=exit)return valley(s-APPROACH)
  const frequency=2*Math.PI/(exit-entry), t=(s-entry)*frequency
  return valley(join)+slope*Math.sin(2*t)/(2*frequency)
    +4*(1-Math.cos(t))-2.7*(1-Math.cos(2*t))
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
    power:progress(APPROACH-190,APPROACH-55)*(1-progress(APPROACH+10,APPROACH+120))}
}
