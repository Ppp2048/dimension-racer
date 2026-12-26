import {threshold as lightGate} from './threshold.mjs'
import * as T from 'three'
import {frame} from '../02-celestial-divide/src/route.js'
import {loadKit,bend} from './survey.mjs'

// Both renderers see the same bundles at the threshold. The centre stays
// clear up to the far horizon. Strands stay outside the chase camera.
async function strands(scene,threshold,at,limited){
  const kit=await loadKit('silk')
  return lightGate(scene,kit,threshold,at,false,threshold===13,limited)
}
export function bifrost(scene,rows){
  const finish=rows.length-21
  return strands(scene,finish,(s,x)=>{
    const {p,a,g}=rows[Math.min(rows.length-1,Math.floor(s))]
    const ds=s-Math.min(rows.length-1,Math.floor(s))
    return {x:p.x+Math.sin(a)*ds+Math.cos(a)*x,y:p.y+g*ds,z:p.z-Math.cos(a)*ds+Math.sin(a)*x,h:a}
  },new URLSearchParams(location.search).get('limited')==='1')
}
export function arrival(scene,limited){
  return strands(scene,13,(s,x)=>frame(Math.max(-99,s),x),limited)
}
