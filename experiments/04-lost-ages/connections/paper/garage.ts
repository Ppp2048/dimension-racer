import * as T from 'three'
import {loadCar} from './drive/car.js'
import type {Vehicle} from '../jolt-vehicle-integration/vehicle.ts'

export const names={porsche:'Porsche 911 Turbo S',gt:'Velocity',car:'Obsidian',rift:'Rift 88',kestrel:'Kestrel 27',vesper:'Vesper 09',nocturne:'Toyota GR Supra Widebody',fastback:'1969 Ford Mustang Mach 1',carbon:'Koenigsegg Carbon',zonda:'Pagani Zonda R',aventador:'Lamborghini Aventador Roadster',amg:'Mercedes-AMG GT3',hybrid:'All-Terrain Hybrid Concept',daytona:'Ferrari Daytona SP3'}
const query=new URLSearchParams(location.search)
const keys=Object.keys(names) as (keyof typeof names)[]
const requested=query.get('vehicle')||keys[Number(query.get('car'))]
export let model=keys.find(k=>k===requested)??'porsche'
export let index=keys.indexOf(model)

export type Lens={eye:number[],rotation:number[],fov:number,exitFov?:number,travel?:number}
export function activate(key:keyof typeof names){
  model=key
  index=keys.indexOf(key)
}
export async function paperCar(modelKey=model){
  const rig=await loadCar(modelKey)
  const {root:body,wheels,damage,update:spin,setTravel,sit}=rig
  const root=new T.Group()
  root.name=names[modelKey]
  root.add(body)
  body.rotation.y=Math.PI
  body.name='Body'
  const lamps:T.MeshStandardMaterial[]=[]
  let triangles=0,lit=true,brake=false
  body.traverse((obj:T.Object3D)=>{
    if(!(obj instanceof T.Mesh))return
    if(obj.material.name==='Head')lamps.push(obj.material)
    triangles+=(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3
  })
  const rest=wheels.map((w:T.Object3D)=>w.position.y)
  const parked=()=>{damage.repair();body.position.y=0;spin(0,0,false,0)}
  function update(a:Vehicle,seconds:number){
    root.position.copy(a.pose.p)
    root.quaternion.copy(a.pose.q)
    body.position.y=-.738
    brake=a.braking
    const event=(a as Vehicle & {seriesContact?:{deltaV:number,point:number[]}|null}).seriesContact
    if(event)damage.contact(event)
    wheels.forEach((w:T.Object3D,i:number)=>{w.position.y=rest[i]+.738-a.wheels[3-i]})
    spin(a.speed,-a.steer/.33,brake,seconds)
  }
  const telemetry=()=>({lit,brake,triangles,head:lamps.length,tail:1,
    axle:wheels.map((w:T.Object3D)=>w.position.y),steer:wheels.map((w:T.Object3D)=>w.rotation.y),
    spin:wheels.map((w:T.Object3D)=>w.rotation.x)})
  const inverse=new T.Quaternion()
  function lens(camera:T.PerspectiveCamera):Lens{
    body.getWorldQuaternion(inverse).invert()
    return {eye:camera.position.clone().sub(body.getWorldPosition(new T.Vector3())).applyQuaternion(inverse).toArray(),
      rotation:inverse.multiply(camera.quaternion).toArray(),fov:camera.fov,travel:rig.travel}
  }
  function frame(camera:T.PerspectiveCamera,view:number){
    const lift=model==='rift'?2.12:model==='kestrel'?.58:0
    if(!lift)return
    if(view<=1){
      camera.translateZ(lift*1.78)
      camera.position.y+=lift*.77
      camera.rotateX(-.017*lift)
    }else camera.position.y+=lift
    camera.updateMatrixWorld()
  }
  return {root,body,sit,update,frame,lens,setTravel,telemetry,parked,toggle(){
    lit=!lit
    for(const m of lamps)m.emissiveIntensity=lit?2:0
  }}
}
