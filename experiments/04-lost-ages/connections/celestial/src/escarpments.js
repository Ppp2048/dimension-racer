import * as T from 'three'
import {calmly,pause} from '../series/patient.js'
import {rangeSteps} from './ranges.js'
import {surface} from './geology.js'
import {frame,LENGTH,STORY} from './route.js'
import {crags,wards,shrines} from './asgard.js'

// Close silhouettes use real scan UVs. Between the outcrops a stratified,
// tapered rock core keeps the formation solid from the reverse camera too.
export async function escarpments(scene,scans,withRanges=true){
  const [{kit,moss,cliff,ridge,cap},stone]=await Promise.all([scans,surface('marble_cliff_02')])
  if(withRanges)await calmly(rangeSteps(scene,cap))
  const groups=[]
  const geo=id=>kit.getObjectByName(id).geometry
  const high=geo('mountainside_0'),low=geo('rock_face_02_0')
  const rocks=Array.from({length:6},(_,i)=>geo('rock_moss_set_01_'+i))
  const fragments=fracture(scene,rocks,moss,cliff)
  let seed=438
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function site(at,x,y,size){
    const s=at,p=frame(s,x),group=new T.Group()
    group.position.set(p.x,p.y+y,p.z)
    group.scale.setScalar(size)
    group.rotation.y=-p.h-Math.sign(x)*1.23
    scene.add(group)
    groups.push({s,group})
    const bedrock=[]
    return (geometry,material,x,y,z,w,h,d,angle)=>{
      const mesh=new T.Mesh(geometry,material)
      mesh.position.set(x,y,z)
      mesh.rotation.set((random()-.5)*.27,angle,(random()-.5)*.37)
      mesh.scale.set(w,h,d)
      mesh.receiveShadow=true
      // Low rock hides behind the balustrade in the marble, until the last bend.
      mesh.userData.unreflected=geometry!==high&&at<LENGTH-440
      if(material===moss){
        // Sample only the underlying formation. Loose stones never stack
        // on earlier instances, and gaps in the scan stay empty.
        const ray=new T.Raycaster(group.localToWorld(new T.Vector3(x,50,z)),new T.Vector3(0,-1,0))
        const hit=ray.intersectObjects(bedrock,false)[0]
        if(!hit)return
        mesh.position.y=group.worldToLocal(hit.point).y-.26*h
      }else{
        bedrock.push(mesh)
      }
      group.add(mesh)
      mesh.updateWorldMatrix(true,false)
    }
  }
  function core(){
    const positions=[],uv=[],index=[],colors=[]
    const n=36
    const edge=Array.from({length:n},()=>.82+.23*random())
    for(let j=0;j<=20;j++){
      const t=j/20
      for(let k=0;k<=n;k++){
        const a=k/n*Math.PI*2
        const r=Math.pow(Math.sin(Math.PI*t),.48)*(.63+t*.62)*edge[k%n]*(.94+.11*Math.sin(9*a+t*16))
        const x=Math.sin(a)*r,y=(t-1)*1.22,z=Math.cos(a)*r
        const i=positions.length/3
        positions.push(x,y,z)
        uv.push(k*9/n,y*5+.13*x)
        const tone=.16+.51*t+.08*random()
        colors.push(tone*.68,tone*.81,tone)
        if(j&&k)index.push(i-n-2,i-n-1,i,i-n-2,i,i-1)
      }
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setIndex(index)
    geometry.computeVertexNormals()
    return geometry
  }
  stone.vertexColors=true
  for(const [s,x,y,size] of crags){
    const put=site(s,x,y,size)
    await pause()
    put(core(),stone,0,-1,0,21,56,15,0)
    put(high,ridge,0,-13,0,3.4,2.7,3.2,random()*.8-.4)
    for(let i=-2;i<=2;i++){
      put(low,cliff,i*7,-10-9*random(),7,4.7,6+5*random(),3.6,.43*random()-.22)
    }
    for(let i=0;i<14;i++){
      const scale=.72+random()*1.84
      await pause()
      put(rocks[i%6],moss,random()*22-11,0,3+random()*6,scale,scale*(.81+.48*random()),scale,random()*6)
    }
  }
  for(const [s,x,y,size] of [...wards,...shrines]){
    const altar=Math.abs(x)<50
    await pause()
    const put=site(s,x,y,size*(altar?.32:1))
    for(const i of [-1,1]){
      put(high,ridge,18*i,-20,13,2.8,2.47,3.38,.59*i)
      put(low,cliff,12*i,-8.7,22,4.2,4.4,3.4,random()-.5)
    }
  }
  // One batch per shared scan per island. Keep the core separate so it
  // culls normally, and preserve vertex normals under nonuniform scaling.
  for(const {group} of groups){
    await pause()
    const buckets=new Map()
    for(const part of group.children){
      if(!buckets.has(part.geometry))buckets.set(part.geometry,[])
      buckets.get(part.geometry).push(part)
    }
    for(const parts of buckets.values()){
      // A single rock too: a material shared by both kinds of mesh is set up
      // again at every change between them.
      const batch=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length)
      parts.forEach((part,i)=>{
        part.updateMatrix()
        batch.setMatrixAt(i,part.matrix)
        group.remove(part)
      })
      batch.receiveShadow=true
      batch.userData.unreflected=parts[0].userData.unreflected
      group.add(batch)
    }
  }
  return s=>{
    fragments(s)
    for(const item of groups)item.group.visible=item.s>s-130&&item.s<s+490
  }
}

// Keep the scan UVs on large fragments. Small chips share one light mesh.
// A section can be hidden as a unit once it falls behind the camera.
function fracture(scene,rocks,moss,cliff){
  // The boulder scan is an atlas with empty black space between its islands.
  // Primitive chips need a tiling surface instead, or they sample the gaps.
  const chip=cliff.clone(),boulder=moss.clone()
  chip.color.set(0xb9bfe0)
  boulder.color.set(0xaab5d6).multiplyScalar(1.9)
  // Cool bounce from the cloud sea below, seen on the unlit faces.
  for(const m of [chip,boulder]){
    m.emissive.set(0x5a64a8)
    m.emissiveMap=m.map
    m.emissiveIntensity=.34
  }
  const shapes=[new T.DodecahedronGeometry(1),rocks[1],rocks[3]]
  const sections=[]
  let seed=87
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const tr=new T.Object3D()
  for(let start=0;start<LENGTH;start+=300){
    const ruins=start>=1250&&start<2250||STORY&&start>=2650&&start<3450
    const group=new T.Group(),batches=shapes.map(()=>[])
    for(let i=0;i<(ruins?54:5);i++){
      const s=start+rand()*300
      const d=(i%2?1:-1)*((ruins?21:50)+rand()*138)
      const p=frame(s,d)
      const size=.16+Math.pow(rand(),3)*(ruins?5.4:2.7)
      tr.position.set(p.x,p.y+(rand()-.4)*Math.abs(d)*.54,p.z)
      tr.rotation.set(rand()*2,rand()*6,rand()*5)
      tr.scale.set(size,size*(.5+1.4*rand()),size*.79)
      tr.updateMatrix()
      batches[size<1.35?0:1+i%2].push({p:tr.position.clone(),e:tr.rotation.clone(),k:tr.scale.clone(),matrix:tr.matrix.clone(),w:.05+rand()*.24})
    }
    batches.forEach((matrices,i)=>{
      if(!matrices.length)return
      const mesh=new T.InstancedMesh(shapes[i],i?boulder:chip,matrices.length)
      matrices.forEach(({matrix},j)=>mesh.setMatrixAt(j,matrix))
      mesh.frustumCulled=false
      group.add(mesh)
      group.userData.drift=(group.userData.drift||[]).concat({mesh,matrices})
    })
    scene.add(group)
    sections.push({start,group})
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  return s=>{
    const t=still?0:performance.now()/1000
    for(const {start,group} of sections){
      group.visible=start<s+420&&start>s-500
      if(!group.visible||still)continue
      // Weightless masonry tumbles slowly and rides the swell of the clouds.
      for(const {mesh,matrices} of group.userData.drift||[]){
        matrices.forEach(({p,e,k,w},i)=>{
          tr.position.set(p.x,p.y+Math.sin(t*w*2.4+p.x)*1.3,p.z)
          tr.rotation.set(e.x+t*w,e.y+t*w*.7,e.z)
          tr.scale.copy(k)
          tr.updateMatrix()
          mesh.setMatrixAt(i,tr.matrix)
        })
        mesh.instanceMatrix.needsUpdate=true
      }
    }
  }
}
