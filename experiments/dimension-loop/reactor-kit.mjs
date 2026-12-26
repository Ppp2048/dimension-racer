import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Offline source. All five ruptures reuse the same sockets and deck cells.
export function reactorKit(){
  const kit=new T.Group()
  function part(name,geometry){
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial())
    mesh.name=name
    kit.add(mesh)
  }
  function rim(r,t,count,length,z){
    const arcs=[]
    for(let i=0;i<count;i++){
      arcs.push(new T.TorusGeometry(r,t,6,12,length*2*Math.PI/count)
        .rotateZ(i*2*Math.PI/count).translate(0,0,z))
    }
    return arcs
  }
  part('Field',mergeGeometries([...rim(4.35,.09,6,.88,0),...rim(4.06,.042,36,.46,0),...rim(3.7,.046,3,.68,.4)]))
  part('Yoke',mergeGeometries([...rim(4.61,.26,6,.71,-.18),...rim(3.86,.16,6,.7,-.25)]))
  part('Plasma',new T.OctahedronGeometry(1.42,1))
  part('Stream',new T.PlaneGeometry(1,1,48,1))
  part('Cell',new T.BoxGeometry(1,1,1))
  return kit
}
