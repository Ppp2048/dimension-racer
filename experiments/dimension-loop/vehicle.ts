import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {porsche} from '../presentation-prototype/porsche/visual'
import type {Vehicle} from '../jolt-vehicle-integration/vehicle'
import {model,labels,chooseCar,linked} from './link'

// Literal URLs let Vite emit each GLB for Meshopt packing without fetching
// the entire fleet when a chapter starts.
const variants=[
 // Updated interiors from cars@3c683b8. Retain the previous GLBs for comparisons.
 null,new URL('../01-alpine-pass/public/gt.glb',import.meta.url),
 new URL('./fleet/3c683b8/carbon.glb',import.meta.url),
 new URL('./fleet/3c683b8/fastback.glb',import.meta.url),
 new URL('./fleet/3c683b8/zonda.glb',import.meta.url),
 new URL('./fleet/3c683b8/nocturne.glb',import.meta.url),
 new URL('./fleet/3c683b8/aventador.glb',import.meta.url),
 new URL('./fleet/3c683b8/amg.glb',import.meta.url),
 new URL('./fleet/3c683b8/hybrid.glb',import.meta.url),
 new URL('./fleet/3c683b8/daytona.glb',import.meta.url),
]
if(variants.length!==labels.length)throw Error('Missing Tour vehicle')
// Eye positions in metres above the road, relative to the chassis centre.
// Keep the existing glance, banking, FOV and head movement in both drivers.
const seats=[
 null,null, // factory camera for the original coupes
 [.393,.965,-.16], [.395,1.09,-.26], [.253,.867,.13], [.394,1.012,-.29],
 [.394,.944,-.035], [.39,1.072,-.558], [.39,1.326,-.215], [.39,.937,-.09]
]
const delta=new T.Vector3()
export function seatCamera(camera:T.Camera,rotation:T.Quaternion){
 const eye=seats[model]
 if(!eye)return
 delta.set(eye[0]-.345,eye[1]-1.105,eye[2]+.18).applyQuaternion(rotation)
 camera.position.add(delta)
 // Frame the revised cowl and instruments while keeping a clear road horizon.
 // The driver resets the camera quaternion before each pose.
 camera.rotateX(model===7?-.158:model===3||model===8?-.087:-.061)
 camera.updateMatrixWorld()
}

export async function tourCar(index:number=model):ReturnType<typeof porsche>{
 const url=variants[index]
 if(!url)return withBeams(await porsche())
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url.href)
 const root=new T.Group()
 root.name=labels[index]
 root.add(scene)
 const chassis=scene.getObjectByName('Chassis')
 if(chassis)chassis.name='Body' // shared anchor for the Unfinished World cutaway
 // Somu's cars face -Z. The Jolt rig uses +Z and measures ray reach from the chassis.
 scene.rotation.y=Math.PI
 const wheels=['RR','RL','FR','FL'].map(id=>{
   const pivot=scene.getObjectByName('Wheel'+id)
   if(!pivot)throw Error('Missing wheel '+id)
   const radius=pivot.position.y
   pivot.traverse(node=>{node.userData.wheel=true})
   const caliper=scene.getObjectByName('Caliper'+id)
   caliper?.traverse(node=>{node.userData.wheel=true})
   return {pivot,radius,caliper,rest:caliper?.position.y??0}
 })
 let triangles=0,lit=true,brake=false
 const head=new Set<T.MeshStandardMaterial>(),tail=new Set<T.MeshStandardMaterial>()
 scene.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
   // Some body and wheel elements share stock. Their paper reveal timings differ.
   if(o.userData.wheel)o.material=o.material.clone()
   const m=o.material
   if(m.name==='Head')head.add(m)
   if(m.name==='Tail')tail.add(m)
 })
 function lamps(on:boolean,stopping:boolean){
   lit=on;brake=stopping
   for(const m of head)m.emissiveIntensity=on?2:0
   for(const m of tail)m.emissiveIntensity=brake?7:on?1.32:.05
 }
 lamps(true,false)
 function parked(){
   scene.position.y=0
   for(const {pivot,radius,caliper,rest} of wheels){
     pivot.position.y=radius;pivot.rotation.set(0,0,0)
     if(caliper){caliper.position.y=rest;caliper.rotation.y=0}
   }
   lamps(lit,false)
 }
 function update(a:Vehicle,seconds:number){
   root.position.copy(a.pose.p);root.quaternion.copy(a.pose.q)
   scene.position.y=-.738
   for(let i=0;i<wheels.length;i++){
     const {pivot,radius,caliper,rest}=wheels[i]
     const travel=.738-a.wheels[i]
     pivot.position.y=radius+travel
     if(caliper){caliper.position.y=rest+travel;caliper.rotation.y=i>=2?a.steer:0}
     pivot.rotation.set((pivot.rotation.x-a.speed*seconds/radius)%(Math.PI*2),i>=2?a.steer:0,0,'YXZ')
   }
   if(brake!==a.braking)lamps(lit,a.braking)
 }
 const telemetry=()=>({triangles,lit,brake,head:head.size,tail:tail.size,
   calipers:wheels.map(w=>w.caliper?.rotation.y),axle:wheels.map(w=>w.pivot.position.y),steer:wheels.map(w=>w.pivot.rotation.y),spin:wheels.map(w=>w.pivot.rotation.x)})
 return withBeams({root,parked,update,telemetry,toggle:()=>lamps(!lit,brake)})
}

type Rig=Awaited<ReturnType<typeof porsche>>

// Three specializes the entire scene for each light count. Keep two beams
// even when the bumper view hides the body or L turns the headlights off.
// Reuse the 911 lights and fit equivalent beams on the common +Z chassis.
function withBeams(car:Rig):Rig{
 if(!linked)return car
 const body=car.root.children[0],pair=new T.Group(),beams:T.SpotLight[]=[]
 body.traverse(o=>{if(o instanceof T.SpotLight)beams.push(o)})
 if(!beams.length)for(const x of [-.61,.61]){
   const lamp=new T.SpotLight(0xe6f4ff,78,22,.39,.65,1.5)
   lamp.position.set(x,.595,2.14)
   lamp.target.position.set(x*1.95,0,9.2)
   beams.push(lamp)
 }
 for(const beam of beams)pair.add(beam,beam.target)
 car.root.add(pair)
 let lit=true
 function sync(){
   pair.position.y=body.position.y
   for(const lamp of beams){
     lamp.visible=true
     lamp.intensity=lit?78:0
   }
 }
 return {...car,
   toggle(){car.toggle();lit=!lit;sync()},
   parked(){car.parked();sync()},
   update(a,seconds){car.update(a,seconds);sync()}
 }
}

// Scenery, probes, lamps and the passage renderer share this anchor. The
// incoming rig still owns its wheel pivots and lamp closures after reparenting.
export function fitRig(driver:Rig,active:Rig){
 const anchor=driver.root
 anchor.add(...active.root.children.slice())
 anchor.name=active.root.name
 Object.assign(driver,active,{root:anchor,update(a:Vehicle,dt:number){
   active.update(a,dt)
   anchor.position.copy(a.pose.p);anchor.quaternion.copy(a.pose.q)
 }})
 anchor.userData.refit?.()
}

export function releaseRig(root:T.Group){
 const resources=new Set<T.BufferGeometry|T.Material|T.Texture>()
 root.traverse(o=>{
   if(!(o instanceof T.Mesh||o instanceof T.Line))return
   resources.add(o.geometry)
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
     resources.add(m)
     // The environment probe belongs to the chapter, including the paper sky.
     for(const [key,value] of Object.entries(m))
       if(key!=='envMap'&&value instanceof T.Texture)resources.add(value)
   }
 })
 root.clear()
 for(const resource of resources)resource.dispose()
}

// Loading can fail. Keep every part of the old car until the new GLB and
// wheel rig are ready. Never touch the physics body or its simulation clock.
export async function changeRig(driver:Rig,index:number){
 const next=await tourCar(index)
 if(next.telemetry().lit!==driver.telemetry().lit)next.toggle()
 releaseRig(driver.root)
 fitRig(driver,next)
 chooseCar(index)
}
