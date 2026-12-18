import * as T from 'three'
import {random} from './work/env/route.js'

// Distant canopy. Crossed atlas cards retain open branch silhouettes at low cost.
export function copse(){
 const xyz=[],uv=[],faces=[],rng=random(723)
 for(let i=0;i<5;i++){
   const a=i*2.4,x=Math.cos(a)*3,z=Math.sin(a)*3
   const w=3.7+rng()*3.2,h=7+rng()*9,id=i%4
   for(let j=0;j<3;j++){
     const k=xyz.length/3,yaw=a+j*Math.PI/3
     for(const v of [0,1])for(const u of [0,1]){
       const dx=(2*u-1)*w
       xyz.push(x+dx*Math.cos(yaw),v*h-1,z+dx*Math.sin(yaw))
       uv.push((id+u*.98+.01)*.25,(v*.98+.01)*.25)
     }
     faces.push(k,k+1,k+2,k+1,k+3,k+2)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(faces);g.computeVertexNormals()
 return g
}

// The lake is a shader at world Y=0. Its projection and wave distortion come
// from the same light rig as the distant Valdora shore, at different stations.
export function precinct(scene,renderer,u,source,material){
 const root=new T.Group(),rng=random(201812)
 root.name='Sanctuary of the rains'
 const placement=new Map(),p=new T.Object3D()
 function prop(name,x,y,z,size,turn=0,tint=[1,1,1]){
    if(!placement.has(name))placement.set(name,[])
    p.position.set(-126+x,y,-782+z)
    p.rotation.y=turn
    if(Array.isArray(size))p.scale.fromArray(size)
    else p.scale.setScalar(size)
    p.updateMatrix()
    placement.get(name).push([p.matrix.clone(),new T.Color(...tint)])
 }
 prop('reef',0,0,0,[1.92,1.38,1.83])
 prop('citadel',0,10,0,1.55,.38,[1.23,1.22,1.18])
 prop('crown',0,73.3,0,1.49,.38,[1.36,1.28,1.09])
 for(const s of [-1,1]){
   prop('crown',s*29,26,19,s<0?1.04:.82,.38)
   prop('pylon',s*29,5,19,[1.96,1.23,2])
   prop('crown',s*23,39,-16,.79,.38)
 }
 // Broken approach stair and submerged colonnade.
 for(let j=0;j<6;j++){
    const x=19+j*4.3,z=49+j*9
    for(const side of [-1,1]){
       prop('column',x+side*8,-1,z,[1.76,1.2+rng()*2.4,1.81])
       if(rng()>.43)prop('wall',x+side*7,-1,z,1.34,.37)
    }
 }
 for(let j=0;j<14;j++){
   const a=j*2.4,L=57+rng()*47
   const x=L*Math.cos(a),z=L*Math.sin(a),size=.19+rng()*.46
   prop('reef',x,-1,z,[size,size*2,size],a)
   if(j%3===0)prop('shrine',x,1.5,z,1.12+rng()*1.1,a)
   for(let k=0;k<7;k++)prop('thicket',x+15*size*Math.cos(k),size*(5+rng()*3),z+13*size*Math.sin(k),.58+size*rng(),k,[.7,.88,.75])
   if(j%2||j%3===0)prop('palm',x,3,z,2.43,a)
 }
 for(let j=0;j<156;j++){
   const tier=j%5,h=10+tier*9.6
   const a=j%4*Math.PI/2+.38,L=42-tier*6.56
   const shift=(rng()-.5)*L*1.97
   const x=L*Math.sin(a)+shift*Math.cos(a),z=L*Math.cos(a)-shift*Math.sin(a)
   if(Math.abs(shift)<7.5&&j%4===0)continue
   prop('thicket',x,h-.34,z,.23+rng()*.44,rng()*6,[.61+rng()*.5,.79+rng()*.25,.87])
   if(j%9===0)prop('palm',x,h,z,.97+rng()*.43,a)
 }
 for(let j=0;j<48;j++){
   const a=j*2.4,x=51*Math.cos(a),z=49*Math.sin(a)
   if(z>0&&Math.abs(x-.39*z)<9)continue
   prop('thicket',x,4,z,.53+rng()*.72,a)
 }
 for(const [name,list] of placement){
    const batch=new T.InstancedMesh(source.get(name),material(name),list.length)
    list.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
    batch.layers.set(7)
    batch.name='Lagoon '+name
    root.add(batch)
 }
 scene.add(root)
 const mirror=new T.PerspectiveCamera(),dir=new T.Vector3(),last=new T.Quaternion()
 mirror.layers.set(7)
 let station=-1000
 function reflect(camera,basin,d,force){
    if(!force&&Math.abs(d-station)<2.5&&Math.abs(camera.quaternion.dot(last))>.99985)return
    station=d;last.copy(camera.quaternion)
    mirror.position.copy(camera.position);mirror.position.y*=-1
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1
    camera.getWorldDirection(dir);dir.y*=-1
    mirror.lookAt(dir.add(mirror.position))
    mirror.fov=camera.fov+12;mirror.aspect=camera.aspect;mirror.far=camera.far
    mirror.updateProjectionMatrix();mirror.updateMatrixWorld()
    u.lagoVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const target=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
    try{
      renderer.setRenderTarget(basin.target)
      renderer.setClearAlpha(0)
      renderer.render(root,mirror)
    }finally{renderer.setRenderTarget(target);renderer.setClearAlpha(alpha)}
 }
 return {reflect,update:d=>{root.visible=d>=372&&d<=922}}
}
