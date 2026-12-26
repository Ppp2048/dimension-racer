import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {sunVault} from './sun-vault.mjs'
import {materials} from '../02-celestial-divide/src/temple.js'
import {frame} from '../02-celestial-divide/src/route.js'

export async function palace(divide,limited){
 const [{scene},[Ashlar,Filigree,Cliff,Grove]]=await Promise.all([
   new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./observatory.glb'),materials()
 ])
 const Porcelain=new T.MeshStandardMaterial({map:Ashlar.map,normalMap:Ashlar.normalMap,normalScale:new T.Vector2(.33,.33),roughness:.43,color:0xffebcc})
 const Electrum=new T.MeshStandardMaterial({color:0xffc06b,metalness:.78,roughness:.31})
 const Lapis=new T.MeshStandardMaterial({color:0x1e3672,metalness:.45,roughness:.33,emissive:0x060e25,normalMap:Ashlar.normalMap,normalScale:new T.Vector2(.16,.16)})
 const Bronze=new T.MeshStandardMaterial({color:0x634232,metalness:.68,roughness:.45})
 const Starlight=new T.MeshBasicMaterial({color:new T.Color(.84,2.1,3.8)})
 const slots={Ashlar,Filigree,Cliff,Grove,Porcelain,Electrum,Lapis,Bronze,Starlight}
 scene.traverse(o=>{
   if(!o.isMesh)return
   if(!slots[o.material.name])throw Error('Unknown observatory material '+o.material.name)
   o.material=slots[o.material.name]
   o.receiveShadow=true
   o.castShadow=[Porcelain,Lapis,Bronze].includes(o.material)
 })
 const tower=scene.getObjectByName('Meridian'),dial=scene.getObjectByName('Astrolabe')
 tower.removeFromParent();dial.removeFromParent()
 // Each pair is displaced from the deck. The centre aisle remains open.
 // One instanced draw per finish for the fixed towers. Leave the rotating
 // orreries independent. Update instance transforms only at window boundaries.
 const towers=[]
 const bodies=tower.children.map(mesh=>{
   const batch=new T.InstancedMesh(mesh.geometry,mesh.material,16)
   batch.name=mesh.name
   batch.receiveShadow=true
   batch.castShadow=mesh.castShadow
   divide.add(batch)
   return batch
 })
 let segment
 const updateTowers=s=>{
   const cell=Math.floor(s/10)*10
   if(segment===cell)return
   segment=cell
   for(const batch of bodies){
     batch.count=0
     for(const item of towers)if(item.s>cell-90&&item.s<cell+450)
       batch.setMatrixAt(batch.count++,item.matrix)
     batch.instanceMatrix.needsUpdate=true
     batch.computeBoundingSphere()
   }
 }
 const vault=await sunVault(divide,slots,limited)
 const sites=[]
 for(const [s,x,scale] of [[87,24,.91],[110,-27,1.02],[225,43,1.27],[354,-32,1.12],
   [584,51,1.87],[714,-28,.88],[898,39,1.16],[1156,29,.92],[1420,-34,1.14],
   [1610,56,1.55],[1800,-32,.89],[2064,40,1.14],[2257,-25,.85],[2552,-42,1.14],
   [2748,52,1.63],[2960,28,.92]]){
   const p=frame(s,x),g=new T.Object3D()
   g.position.set(p.x,p.y-4*scale,p.z)
   g.scale.setScalar(scale)
   g.rotation.y=-p.h
   g.updateMatrix();towers.push({s,matrix:g.matrix})
 }
 for(const [s,x,h,size,tilt] of [[172,25,16,.81,.42],[509,-45,24,1.32,-.63],
    [817,34,16,1.1,.35],[1280,-46,22,1.38,-.57],[1677,-36,14,.96,.41],
    [2090,-31,15,1.1,-.46],[2378,36,20,1.23,-.45],[2867,-32,15,1.03,.68]]){
   const p=frame(s,x),g=dial.clone()
   g.position.set(p.x,p.y+h,p.z)
   g.rotation.set(-.19,-p.h+tilt,0,'YXZ')
   g.scale.setScalar(size)
   divide.add(g);sites.push({s,g,spin:tilt})
 }
 return {kit:scene,advance(s,time){
   updateTowers(s);vault(s,time)
   for(const site of sites){
     site.g.visible=site.s-s<430&&site.s-s>-98
     if(site.g.visible&&site.spin)site.g.rotation.z=site.spin*(limited?1:1+.061*time)
   }
 }}
}
