// One local edge per sequential C trial. Mirror +X left to Strada right.
let edge
export let LENGTH
export function bind(f){
  if(f&&edge)throw Error('Concurrent C trial')
  edge=f
  LENGTH=f?.road.start.length
}
export const heading=s=>-edge.heading(s), curve=s=>-edge.curvature(s)
export const bank=s=>edge.bank(s), grade=()=>edge.grade, altitude=s=>10+s*edge.grade
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>(1-t)*a+t*b
export function smooth(a,b,x){
  const f=clamp((x-a)/(b-a),0,1)
  return f*f*(3-2*f)
}
export const bridges=[], ranges=()=>null, tunnelShade=()=>0, noise=()=>0, nearestJoint=()=>0, shoulderContact=()=>0
export const lineup=[{power:518,weight:1510,speed:305,grip:1.08,edge:.994}]
