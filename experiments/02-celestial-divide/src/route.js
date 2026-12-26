// Horizontal arc length in metres. Positive headings turn towards +X.
export const LENGTH = 3000
export const HALF_WIDTH = 6
export const splits = [750, 1500, 2250, LENGTH]
const turns = [
  [-60,0], [65,0], [240, .46], [480,-.38], [750,.28],
  [960,-.52], [1150,.22], [1390,.58], [1580,-.26],
  [1890,-.48], [2090,.38], [2240,.18], [2440,-.51],
  [2690,.33], [2840,.49], [3090,-.55], [3320,.12], [3490,0], [3760,0]
].map(([s,h])=>[s*5/6,h])

function turn(s, rate) {
  for(let i=1; i<turns.length; i++) {
    const [start,a] = turns[i-1], [end,b] = turns[i]
    if (s > end) continue
    const f = Math.max(0, (s-start)/(end-start))
    return rate ? 6*f*(1-f)*(b-a)/(end-start) : a+(b-a)*f*f*(3-2*f)
  }
  return 0
}
export const curvature = s => turn(s,true)
const path = {0:[0,0]}
for (const dir of [-1,1]) {
  for (let i=0;i>=-100 && i<=3900;i+=dir) {
    const h=turn(i+dir/2,false), [x,z]=path[i]
    path[i+dir]=[x+dir*Math.sin(h),z-dir*Math.cos(h)]
  }
}
function altitude(s) {
  return 11*Math.sin(s/216)-5*Math.sin(s/104)+1.1*Math.sin(s/58)
}
export function frame(s, offset=0) {
  const i=Math.floor(s), [x,z]=path[i], h=turn(s,false)
  const sin=Math.sin(h), cos=Math.cos(h)
  return {x:x+(s-i)*sin+offset*cos, y:altitude(s), z:z-(s-i)*cos+offset*sin,
    h, pitch:Math.atan(altitude(s+.5)-altitude(s-.5))}
}
