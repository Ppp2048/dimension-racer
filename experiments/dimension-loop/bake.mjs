// Build shared temple geometry once, including per-corner baked occlusion.
// No image resampling or material conversion. The runtime rebinds the
// original shader families to named slots in the kit.
import {MeshStandardMaterial} from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {readFileSync} from 'node:fs'
import {buildTemple} from '../02-celestial-divide/src/temple.js'
import {instruments} from './architecture.mjs'

export async function bake(){
  const mats=['Ashlar','Filigree','Cliff','Grove'].map(name=>{
    const m=new MeshStandardMaterial({vertexColors:true});m.name=name;return m
  })
  const ao=readFileSync(new URL('../02-celestial-divide/public/temple-ao.bin',import.meta.url))
  const kit=buildTemple(mats)
  let at=0
  kit.traverse(mesh=>{
    if(!mesh.isMesh||mesh.material===mats[3])return
    const c=mesh.geometry.attributes.color.array
    for(let i=0;i<c.length;i+=3){
      const v=ao[at++]/255
      c[i]*=v;c[i+1]*=.94*v+.06;c[i+2]*=.84*v+.16
    }
  })
  if(at!==ao.length)throw Error('Temple occlusion mismatch')
  const dial=instruments()
  kit.add(...dial.children.slice())
  // The original temple uses a pre-pivot release of Three.
  kit.traverse(o=>{o.pivot??=null})
  return asGLB(kit)
}
export async function asGLB(kit){
  // GLTFExporter only uses readAsArrayBuffer for this texture-free GLB.
  globalThis.FileReader??=class {
    async readAsArrayBuffer(blob){
      this.result=await blob.arrayBuffer()
      this.onloadend?.()
    }
  }
  const result=await new GLTFExporter().parseAsync(kit,{binary:true})
  return Buffer.from(result)
}
