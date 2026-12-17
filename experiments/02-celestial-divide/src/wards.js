import * as T from 'three'
import {marbleStatue} from './stonework.js'
import {frame} from './route.js'
import {wards,shrines,skywalks,hasFalls} from './asgard.js'
import {spillway} from './falls.js'

export function buildWards(scene,kit,blocks,figure,scan){
  const items=[],water=spillway()
  const gold=new T.MeshStandardMaterial({color:0xe59a42,metalness:.72,roughness:.3})
  const sun=new T.Mesh(new T.SphereGeometry(1.08,28,16),new T.MeshBasicMaterial({color:new T.Color(4.2,1.85,.48)}))
  const orbit=new T.Mesh(new T.TorusGeometry(1.63,.096,8,48),gold)
  const goddess=figure.clone()
  goddess.traverse(mesh=>{
    if(!mesh.isMesh)return
    mesh.material=mesh.material.clone()
    marbleStatue(mesh.material,scan,true)
    mesh.castShadow=mesh.receiveShadow=true
  })
  function place([s,x,y,size],name,yaw){
    const root=new T.Group(),p=frame(s,x),lod=new T.LOD()
    root.position.set(p.x,p.y+y,p.z)
    root.rotation.y=yaw-p.h
    root.scale.setScalar(size)
    root.add(lod)
    for(const far of [false,true]){
      const piece=blocks.getObjectByName(name+(far?'Far':'')).clone()
      piece.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=!far})
      lod.addLevel(piece,far?145*size:0,.08)
    }
    scene.add(root)
    items.push({s,root})
    return root
  }
  for(const s of skywalks)place([s,0,0,1],'Skywalk',0)
  for(const point of wards){
    const [s,x]=point
    const group=place(point,s===1150?'Solstice':'Ward',-Math.sign(x)*(1.13+.16*Math.cos(s)))
    const island=kit.getObjectByName('KeelFar').clone()
    island.position.y=-4.7
    island.scale.set(.95,1.21,.71)
    group.add(island)
    if(hasFalls(point))group.add(water.create())
  }
  for(const point of shrines){
    const side=Math.sign(point[1])
    const shrine=place(point,'Altar',-side*.53)
    const idol=goddess.clone()
    idol.scale.set(-side*12,12,12)
    idol.position.y=4.63+.952*12
    shrine.add(idol)
    const globe=sun.clone()
    globe.position.set(-side*3.32,24.77,4.42)
    const ring=orbit.clone()
    ring.rotation.set(.33,.42,.01)
    globe.add(ring)
    shrine.add(globe)
  }
  return (s,t)=>{
    water.update(t)
    for(const o of items)o.root.visible=o.s-s<490&&o.s-s>-140
  }
}
