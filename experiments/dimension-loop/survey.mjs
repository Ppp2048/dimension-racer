import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

export async function loadKit(name){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  return (await loader.loadAsync('./'+name+'.glb')).scene
}
export function bend(g,origin,at){
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),s=origin-p.getZ(i),r=at(s,x)
    p.setXYZ(i,r.x,p.getY(i)+r.y,r.z)
  }
  p.needsUpdate=true
  g.computeBoundingSphere()
  return g
}
