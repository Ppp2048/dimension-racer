import * as T from 'three'
import {frame,LENGTH} from './route.js'
import {STEEL_START} from './finale.js'

// Follow the deck tangent so uprights, reflections and lower lamps travel at
// the same speed as the road. One static batch per material for the last span.
export function guardRail(scene){
  const rail=new T.Group(), marker=new T.Object3D()
  const tubes=[],uprights=[],lights=[]
  function place(list,s,x,y,scale,lean=0){
    const p=frame(s,x)
    marker.position.set(p.x,p.y+y,p.z)
    marker.rotation.set(p.pitch,-p.h,lean,'YXZ')
    marker.scale.set(...scale)
    marker.updateMatrix()
    list.push(marker.matrix.clone())
  }
  for(let s=STEEL_START;s<LENGTH+30;s+=4){
    for(const side of [-1,1]){
      for(const [height,radius] of [[.27,.088],[.55,.058],[1.015,.033]]){
        place(tubes,s+2,side*6.16,height,[radius,radius,4.04])
      }
      place(uprights,s,side*6.16,.63,[.063,.93,.086],-.25*side)
      place(lights,s+1,side*6.095,.303,[.068,.067,1.94])
    }
  }
  const steel=new T.MeshStandardMaterial({color:0x273746,metalness:.67,roughness:.39})
  const emission=new T.MeshBasicMaterial({color:new T.Color(2.1,1.05,.38)})
  function batch(geometry,material,transforms){
    const mesh=new T.InstancedMesh(geometry,material,transforms.length)
    transforms.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
    mesh.receiveShadow=true
    rail.add(mesh)
  }
  batch(new T.CylinderGeometry(1,1,1,10).rotateX(Math.PI/2),steel,tubes)
  batch(new T.BoxGeometry(),steel,uprights)
  batch(new T.BoxGeometry(),emission,lights)
  scene.add(rail)
  return (s,tour)=>rail.visible=!!tour&&s>STEEL_START-500
}
