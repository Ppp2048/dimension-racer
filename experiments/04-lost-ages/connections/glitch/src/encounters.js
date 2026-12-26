// Ruins rise out of the void on both sides and lock into an arch above the
// current. Nothing lands on the road, so the racing line stays clear.
export const REACH=21.5
export const arches=[
  {s:361,type:'tree'},
  {s:995,type:'pillar'},
  {s:1575,type:'tree'},
  {s:1960,type:'pillar'},
  {s:2460,type:'tree'}
]
/** Light spilling from an arch just behind the car, 0 to 1. */
export function pulse(s){
  const a=arches.find(a=>s>=a.s&&s-a.s<30)
  return a?(1-(s-a.s)/30)**2:0
}
