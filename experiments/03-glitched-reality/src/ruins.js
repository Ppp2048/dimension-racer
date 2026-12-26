import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {frame,ramp} from './course.js'
import {falls} from './encounters.js'

// Branch radius is conserved across splits. Merge the twigs once so the
// moving fossil is a single draw, even when there are hundreds of branches.
function fossil(random){
  const parts=[]
  function limb(p,dir,len,r,level){
    const mid=p.clone().addScaledVector(dir,len*.55)
    mid.z+=(random()-.5)*len*.21
    const end=p.clone().addScaledVector(dir,len)
    const curve=new T.CatmullRomCurve3([p,mid,end])
    const shape=new T.TubeGeometry(curve,4,r,level>1?7:4,false)
    const pos=shape.attributes.position
    for(let i=0;i<pos.count;i++){
      const t=shape.attributes.uv.getX(i)
      const a=new T.Vector3().fromBufferAttribute(pos,i).lerp(curve.getPointAt(t),t*(level?.29:.94))
      pos.setXYZ(i,a.x,a.y,a.z)
    }
    parts.push(shape)
    if(!level)return
    const tip=dir.clone().add(new T.Vector3(random()*.33-.16,.11,random()*.29-.15)).normalize()
    limb(end,tip,len*.77,r*.68,level-1)
    for(let j=0;j<2;j++){
      const a=random()*4+j*Math.PI
      const b=dir.clone().add(new T.Vector3(Math.sin(a),-.16,Math.cos(a))).normalize()
      limb(j?mid:end,b,len*(.43+.28*random()),r*.48,level-1)
    }
  }
  limb(new T.Vector3(),new T.Vector3(0,1,0),3.96,.77,5)
  return mergeGeometries(parts)
}
function column(){
  const shapes=[new T.CylinderGeometry(.91,1.31,12.9,18).translate(0,6.45,0)]
  for(const y of [.12,.54,1.15,4,8.2,11.7,12.2,12.68])
    shapes.push(new T.CylinderGeometry(1.43-y*.023,1.48-y*.023,.23,24).translate(0,y,0))
  return mergeGeometries(shapes)
}
export async function ruins(scene){
  let seed=216
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const texture=await new T.TextureLoader().loadAsync('./marble_cliff_01_diffuse_1k.jpg')
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.colorSpace=T.SRGBColorSpace
  texture.repeat.set(2,4)
  const material=new T.MeshStandardMaterial({map:texture,color:0x8a6c61,roughness:.8})
  const bronze=new T.MeshStandardMaterial({map:texture,color:0xfec282,roughness:.46,metalness:.36})
  const ember=new T.MeshBasicMaterial({color:new T.Color(2.6,.42,.085)})
  const tree=fossil(random),pillar=column()
  const events=falls.map(({s,side,type})=>{
    const p=frame(s,-side*11)
    const anchor=new T.Group()
    anchor.position.set(p.x,p.y+.36,p.z)
    anchor.rotation.y=-p.h
    const body=new T.Mesh(type==='tree'?tree:pillar,type==='tree'?material:bronze)
    anchor.add(body)
    const chips=new T.InstancedMesh(new T.IcosahedronGeometry(.13),ember,52)
    chips.frustumCulled=false
    anchor.add(chips)
    scene.add(anchor)
    return {s,side,anchor,body,chips}
  })
  // Dead groves and the disintegrating outer colonnade are off the current.
  const sites=[[246,-1,tree],[845,1,pillar],[1460,1,tree],[1870,-1,pillar],[2320,-1,tree]]
  const dummy=new T.Object3D()
  const banks=sites.map(([s,side,geo])=>{
    const group=new T.InstancedMesh(geo,geo===tree?material:bronze,14)
    for(let i=0;i<14;i++){
      const p=frame(s+10*i,side*(38+random()*19))
      dummy.position.set(p.x,p.y-19+random()*16,p.z)
      dummy.rotation.set(random()*.67,-p.h,side*(random()-.4))
      dummy.scale.setScalar(.65+random()*2.64)
      dummy.updateMatrix()
      group.setMatrixAt(i,dummy.matrix)
    }
    scene.add(group)
    return {group,s}
  })
  return (distance,t,limited)=>{
    for(const {s,group} of banks){
      group.visible=Math.abs(distance-s)<490
      group.position.y=limited?0:Math.sin(t*.6+s)*2.2
    }
    for(const {s,side,anchor,body,chips} of events){
      const gap=s-distance
      anchor.visible=gap<259&&gap>-6
      if(!anchor.visible)continue
      const u=ramp(gap,165,51)
      const fall=u*u*(3-2*u)
      body.rotation.z=-side*(.08+fall*1.46)
      body.position.y=-ramp(gap,0,-5)*5
      dummy.rotation.set(0,0,0)
      for(let i=0;i<52;i++){
        const q=(i*.618+(limited?0:t*.62))%1
        dummy.position.set(side*(i*.249+Math.sin(i)*q)*fall,.15+q*3.3,Math.cos(i)*q*2.81)
        dummy.scale.setScalar((1-q)*(.32+fall*.89))
        dummy.updateMatrix()
        chips.setMatrixAt(i,dummy.matrix)
      }
      chips.instanceMatrix.needsUpdate=true
    }
  }
}
