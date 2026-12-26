import {smooth,half} from '../strada-adoption/playable/pass/route.ts'
import {Vector3} from 'three'
import {height,END} from '../04-lost-ages/src/desert.js'

// Chainage is measured in metres along the centreline, never along world Z.
// Integrate backwards from the existing Wilds bore. Its origin and every
// station of the original forest, including the return gate, stay untouched.
export const mouth:number=END
export const span=240,join=mouth+span
const yaw=(t:number)=>.68*(smooth(18,110,t)-smooth(130,222,t))
const path=[new Vector3(0,36,0)]
for(let t=span-1;t>=0;t--){
  const a=(yaw(t)+yaw(t+1))/2
  path.unshift(path[0].clone().add(new Vector3(-Math.sin(a),0,Math.cos(a))))
}
export const offset=path[0].clone().sub(new Vector3(0,height(0,mouth),-mouth))
// Keep the vault, Sphinx mouth and bore clear. Only widen the open dune run.
export const width=(t:number)=>t<0
 ?5.35+1.65*smooth(140,240,t+mouth)*(1-smooth(-230,-115,t))
 :5.35+(half-5.35)*smooth(10,span-20,t)
export const crown=(t:number,x:number)=>-.00117*x*x*smooth(0,80,t)
export function centre(t:number){
  if(t<0)return {p:path[0].clone().add(new Vector3(0,0,-t)),a:0}
  return {p:path[t],a:yaw(t)}
}
