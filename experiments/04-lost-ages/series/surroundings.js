import {MathUtils,PMREMGenerator} from 'three'

// A car should mirror the world it stands in. Photograph the finished scene
// once, from the road and without the cars, and light every car body with
// that. Materials register themselves, so later arrivals get it as well.
const coats=new Map()
let view=null,level=1
const wear=(m,own)=>{
  if(!view)return
  if(m.envMap!==view){m.envMap=view;m.needsUpdate=true}
  m.envMapIntensity=own*level
}
export function coat(root){
  root.traverse(o=>{
    for(const m of o.isMesh?[o.material].flat():[]){
      if(!m.isMeshStandardMaterial||coats.has(m))continue
      const own=m.envMapIntensity
      coats.set(m,own)
      m.addEventListener('dispose',()=>coats.delete(m))
      wear(m,own)
    }
  })
}
/** Render the scene around a point, leaving out whatever is in hidden. */
export function photograph(renderer,scene,at,hidden=[]){
  const seen=hidden.map(o=>o.visible)
  hidden.forEach(o=>{o.visible=false})
  const studio=new PMREMGenerator(renderer)
  try{
    view=studio.fromScene(scene,0,.3,1900,{position:at}).texture
  }finally{
    studio.dispose()
    hidden.forEach((o,i)=>{o.visible=seen[i]})
  }
  coats.forEach((own,m)=>wear(m,own))
  return view
}
/** How much of that light reaches the car: less in shade, dust or an eclipse. */
export function brightness(value){
  if(Math.abs(value-level)<.002)return
  level=MathUtils.clamp(value,0,4)
  if(view)coats.forEach((own,m)=>{m.envMapIntensity=own*level})
}
/** The photograph and its present brightness, for surfaces with their own shading. */
export const worldView=()=>({map:view,level})
