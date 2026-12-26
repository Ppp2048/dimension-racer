import {Box3,CircleGeometry,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'

/*
  The car's lamps as light sources. A world's last pass reads this to lay the
  headlamp beams and the red of the brakes on the road, wherever the car is.
*/
export const lamps={on:1,root:null,front:[new Vector3(),new Vector3()],rear:new Vector3(),brake:0,reverse:0,when:-1e9}
const box=new Box3(),size=new Vector3(),mid=new Vector3()
function around(root,name){
  const found=new Box3()
  root.traverse(o=>{
    if(!o.isMesh||o.material?.name!==name)return
    o.geometry.boundingBox||o.geometry.computeBoundingBox()
    found.union(box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))
  })
  return found
}
/** Finds the lamps of a car once, in the car's own space, and gives it reversing lights. */
export function lampRig(root){
  root.updateMatrixWorld(true)
  const inverse=root.matrixWorld.clone().invert()
  const place=(name,back)=>{
    const b=around(root,name)
    if(b.isEmpty())b.set(new Vector3(-.8,.6,back?2:-2),new Vector3(.8,.7,back?2.1:-2.1))
    else b.applyMatrix4(inverse)
    return b
  }
  const head=place('Head'),tail=place('Tail',true)
  const nose=head.min.z<-1?-1:1,z=nose<0?head.min.z:head.max.z,end=nose<0?tail.max.z:tail.min.z
  const left=new Vector3(head.min.x*.82,(head.min.y+head.max.y)/2,z),right=left.clone().setX(head.max.x*.82)
  const back=new Vector3(0,(tail.min.y+tail.max.y)/2,end)
  // Two small white lamps, set into whatever panel sits below the tail lamps.
  const glow=new MeshBasicMaterial({name:'Reverse',color:0xf4f7ff,toneMapped:true}),disc=new CircleGeometry(.036,20),ray=new Raycaster(),lights=[]
  ray.layers.enableAll()
  const solid=[];root.traverse(o=>{if(o.isMesh&&!o.material?.transparent&&o.visible)solid.push(o)})
  tail.getSize(size)
  for(const side of [-1,1]){
    for(const drop of [.10,.05,.16,.0]){
      mid.set(side*Math.min(.62,Math.max(.4,tail.max.x*.74)),Math.max(.34,tail.min.y-drop),-nose*3.4)
      ray.set(root.localToWorld(mid.clone()),new Vector3(0,0,nose).transformDirection(root.matrixWorld))
      const hit=ray.intersectObjects(solid,false)[0]
      if(!hit)continue
      const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld).transformDirection(inverse)
      if(n.z*-nose<.35)continue
      const lamp=new Mesh(disc,glow),at=root.worldToLocal(hit.point.clone())
      lamp.position.copy(at).addScaledVector(n,.006)
      lamp.quaternion.setFromUnitVectors(new Vector3(0,0,1),n)
      lamp.scale.set(1.5,.72,1)
      lamp.name='Reversing lamp';lamp.visible=false;lamp.layers.mask=hit.object.layers.mask
      root.add(lamp);lights.push(lamp)
      break
    }
  }
  return {
    nose,
    update(braking,reverse,dt){
      const k=1-Math.exp(-dt*26)
      lamps.brake+=((braking?1:0)-lamps.brake)*k
      lamps.reverse+=((reverse?1:0)-lamps.reverse)*k
      for(const l of lights)l.visible=lamps.reverse>.05
      lamps.root=root;lamps.nose=nose;lamps.when=performance.now()
      lamps.front[0].copy(left);lamps.front[1].copy(right);lamps.rear.copy(back)
    }
  }
}
