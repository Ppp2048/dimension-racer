import * as T from 'three'
import { frame } from './course.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Deck, keel, mast and two curved sail surfaces share one vertex-coloured mesh.
function cutter(){
  const parts=[]
  function add(shape,color){
    const g=shape.index?shape.toNonIndexed():shape
    const shade=new T.Color(color)
    const count=g.attributes.position.count
    const tint=new Float32Array(count*3)
    for(let i=0;i<count;i++)shade.toArray(tint,3*i)
    g.setAttribute('color',new T.BufferAttribute(tint,3))
    g.deleteAttribute('uv')
    g.computeVertexNormals()
    parts.push(g)
  }
  function patch(rows,color){
    const points=[],indices=[]
    const n=rows[0].length
    for(const row of rows)for(const position of row){
      const k=points.length/3
      points.push(...position)
      if(k>=n&&k%n)indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setIndex(indices)
    add(g,color)
  }
  const interval=Array.from({length:19},(_,i)=>i/18)
  const rail=(t,y,side)=>[(t-.5)*9,y+t*t*.13,side*1.32*(1-t**3)*(.83+.42*t)]
  for(const side of [-1,1]){
    patch([interval.map(t=>rail(t,.7,side)),interval.map(t=>rail(t,.08,side*.86))],0xe0dbca)
    patch([interval.map(t=>rail(t,.08,side*.86)),interval.map(t=>rail(t,-.24,side*.6))],0x1f3643)
    const sail=(u,v)=>{
      const w=side===1?3.65:4.12
      return [-.34+side*(.14+w*u)*(1-v*.98),1.45+v*(side===1?8.5:10.25)+u*.09,.67*(1-v)*Math.sin(Math.PI*u)]
    }
    patch(interval.map(t=>interval.map(u=>sail(u,t))),side===1?0xe2d9ba:0xfff6df)
  }
  patch([-1,1].map(side=>interval.map(t=>rail(t,.7,side))),0x998363)
  add(new T.CylinderGeometry(.031,.078,11.34,6).translate(-.34,6.25,0),0x3d4653)
  add(new T.BoxGeometry(3.7,.61,1.67).translate(-.81,.93,0),0xf7efdf)
  add(new T.BoxGeometry(3.15,.26,1.72).translate(-.86,1.04,0),0x25414e)
  return mergeGeometries(parts)
}

export function moorings(scene,y){
  const model=cutter()
  const sailcloth=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.77})
  const reflection=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.18,depthWrite:false})
  const positions=[[107,-114,.9,.5],[161,-139,.74,-.31],[233,-88,.9,.68],
    [487,-142,.8,.38],[1129,-75,.73,.49],[1272,-104,.84,.7],[1341,-119,.69,-.1],
    [1509,-136,.82,.29],[2080,-115,1.03,-.62],[2242,-141,.74,.33],[2473,-127,.81,-.84]]
  const fleet=positions.map(([s,x,scale,yaw])=>{
    const p=frame(s,x)
    const boat=new T.Mesh(model,sailcloth)
    const glint=new T.Mesh(model,reflection)
    boat.position.set(p.x,y,p.z)
    glint.position.copy(boat.position)
    boat.rotation.y=glint.rotation.y=yaw
    boat.scale.setScalar(scale)
    glint.scale.set(scale,-scale*.69,scale)
    scene.add(boat,glint)
    return {s,boat,glint}
  })
  return (s,t)=>fleet.forEach(({s:at,boat,glint},i)=>{
    boat.visible=glint.visible=at>s-55&&at<s+365
    boat.rotation.x=.052*Math.sin(.77*t+i*34)
    glint.rotation.x=-boat.rotation.x
    boat.position.y=y+.074*Math.cos(t+i*4)
  })
}
