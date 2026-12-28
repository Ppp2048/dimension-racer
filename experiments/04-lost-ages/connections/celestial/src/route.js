// Horizontal arc length in metres. Positive headings turn towards +X.
// Chapter two of the story runs on past the last bend. Free drive keeps its three kilometres.
export const STORY = globalThis.SP_STORY || new URLSearchParams(globalThis.location?.search || '').get('story') === '2'
export const LENGTH = STORY ? 5440 : 3000
export const HALF_WIDTH = 6
export const splits = [750, 1500, 2250, LENGTH]
const turns = [
  [-60,0], [65,0], [240, .46], [480,-.38], [750,.28],
  [960,-.52], [1150,.22], [1390,.58], [1580,-.26],
  [1890,-.48], [2090,.38], [2240,.18], [2440,-.51],
  [2690,.33], [2840,.49], [3090,-.55], [3320,.12], [3490,0], [3760,0]
].map(([s,h])=>[s*5/6,h])
// A long straight for the Fracture, then the bends of the race, then a straight into the light.
if (STORY) turns.splice(-3, 3, [2800,.35], [2905,.04], [3310,-.04], [3480,-.42], [3700,.12], [3900,.40],
  [4120,-.48], [4320,.42], [4540,-.28], [4760,.52], [4980,-.36], [5180,0], [6500,0])
/** Every bend that turns the road by a fifth of a radian or more: where it starts, ends, and which way it goes. */
export const corners = turns.slice(1).map(([end,b],i) => ({from:turns[i][0],to:end,side:Math.sign(b-turns[i][1]),turn:Math.abs(b-turns[i][1])})).filter(c => c.turn > .2 && c.from > 60)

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
  for (let i=0;i>=-100 && i<=LENGTH+900;i+=dir) {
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
