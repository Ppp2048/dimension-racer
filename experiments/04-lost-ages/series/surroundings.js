import {HalfFloatType,MathUtils,PerspectiveCamera,PMREMGenerator,WebGLRenderTarget} from 'three'
import {patient,rehearse,settleScene} from './patient.js'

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
/** The same behind another world's drive. All that the picture will show is readied a few things at a time, then it is taken in one go. */
export async function photographCalmly(renderer,scene,at,hidden=[]){
  if(patient){
    renderer.debug.checkShaderErrors=false
    await settleScene(renderer,scene)
    const small=new WebGLRenderTarget(32,32,{type:HalfFloatType}),eye=new PerspectiveCamera(92,1,.3,1900)
    eye.position.copy(at)
    const seen=hidden.map(o=>o.visible)
    await rehearse(renderer,()=>{
      hidden.forEach(o=>{o.visible=false})
      const before=renderer.getRenderTarget()
      renderer.setRenderTarget(small)
      for(const [x,y] of [[0,0],[0,1.57],[0,3.14],[0,-1.57],[1.57,0],[-1.57,0]]){eye.rotation.set(x,y,0,'YXZ');renderer.render(scene,eye)}
      renderer.setRenderTarget(before)
      hidden.forEach((o,i)=>{o.visible=seen[i]})
    })
    small.dispose()
  }
  return photograph(renderer,scene,at,hidden)
}
/** Put on another photograph taken earlier. */
export const wearing=picture=>{if(picture&&picture!==view){view=picture;coats.forEach((own,m)=>wear(m,own))}}
/** How much of that light reaches the car: less in shade, dust or an eclipse. */
export function brightness(value){
  if(Math.abs(value-level)<.002)return
  level=MathUtils.clamp(value,0,4)
  if(view)coats.forEach((own,m)=>{m.envMapIntensity=own*level})
}
/** The photograph and its present brightness, for surfaces with their own shading. */
export const worldView=()=>({map:view,level})
