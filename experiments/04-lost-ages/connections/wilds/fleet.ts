import {telemetry as dash} from './series/tour.js'
import {retire} from './series/swap.js'
import * as T from 'three'
import {loadCar} from './desert-car.js'
import {survey} from './instruments.js'
import {cinema} from './series/cinema.js'
import {shots} from './series/shots.js'
import {STORY,tale} from './story/on.js'
import type {Vehicle} from '../jolt-vehicle-integration/vehicle.ts'

export const names={porsche:'Porsche 911 Turbo S',gt:'Velocity',car:'Obsidian',rift:'Rift 88',kestrel:'Kestrel 27',vesper:'Vesper 09',nocturne:'Toyota GR Supra Widebody',fastback:'1969 Ford Mustang Mach 1',carbon:'Koenigsegg Carbon',zonda:'Pagani Zonda R',aventador:'Lamborghini Aventador Roadster',amg:'Mercedes-AMG GT3',hybrid:'All-Terrain Hybrid Concept',daytona:'Ferrari Daytona SP3'}
const query=new URLSearchParams(location.search)
const key=query.get('vehicle')||'porsche'
export let model=(Object.hasOwn(names,key)?key:'porsche') as keyof typeof names
export type Lens={eye:number[],rotation:number[],fov:number,travel:number}
let match:{lens:Lens,age:number,view:number}|undefined
export function inherit(lens:Lens|undefined,view:number){
  match=lens?{lens,age:0,view}:undefined
}

// Jolt's local forward is +Z, while the imported car looks down -Z.
// Reconstruct the actual outgoing framing from the shell before easing out.
const eye=new T.Vector3(),rotation=new T.Quaternion(),local=new T.Quaternion()
const director=cinema(shots.wilds),toward=new T.Vector3()
const roads=new WeakMap<object,any>()
function direct(camera:T.PerspectiveCamera,car:T.Group,dt:number,busy:boolean,d:any){
  if(!roads.has(d.course))roads.set(d.course,survey(d.course))
  const {points,starts}=roads.get(d.course),s=starts.get(d.lane)+d.s
  const a=points[Math.max(0,Math.floor(s)-3)],b=points[Math.min(points.length-1,Math.floor(s)+9)]
  if(director.apply(camera,{s,car:car.position,forward:toward.set(b.x-a.x,0,b.z-a.z),dt,ready:!busy})){
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
}
export function frameCar(camera:T.PerspectiveCamera,car:T.Group,seconds:number,index:number,looking:boolean,d?:any,look?:{angle:number,rear:boolean}){
  const lift=model==='rift'?2.12:model==='kestrel'?.58:0
  if(lift){
    // Move along the active view's axis so a rear glance still frames the shell.
    if(index<=1){
      camera.translateZ(lift*1.78)
      camera.position.y+=lift*.77
      camera.rotateX(-.017*lift)
    }else camera.position.y+=lift
    camera.updateMatrixWorld()
  }
  if(d&&index<=1&&!STORY)direct(camera,car,seconds,looking||!!match,d)
  if(sitting(index===4&&!look?.rear&&!tale.api?.outside,camera,{look:-(look?.angle||0),dt:seconds})){match=undefined;return}
  if(!match)return
  if(index!==match.view||index===4||looking||match.age>2.5){match=undefined;return}
  const {lens,age}=match
  const weight=1-T.MathUtils.smoothstep(age,.22,2.5)
  const shell=car.children[0]
  local.multiplyQuaternions(car.quaternion,shell.quaternion)
  eye.fromArray(lens.eye).applyQuaternion(local).add(car.position)
    .addScaledVector(T.Object3D.DEFAULT_UP,shell.position.y)
  rotation.fromArray(lens.rotation).premultiply(local)
  camera.position.lerp(eye,weight)
  camera.quaternion.slerp(rotation,weight)
  camera.fov=T.MathUtils.lerp(camera.fov,lens.fov,weight)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  match.age+=seconds
}

let sitting:(on:boolean,camera:T.PerspectiveCamera,options:object)=>boolean=()=>false
let replace:(id:keyof typeof names)=>Promise<void>
export async function switchForest(id:keyof typeof names){
  await replace(id)
  document.body.dataset.vehicle=id
  document.getElementById('vehicle')!.textContent=names[id]
}
export async function forestCar(){
  const root=new T.Group()
  let active=await createBody(model,root)
  sitting=(on,camera,options)=>active.sit(on,camera,options)
  replace=async id=>{
    const previous=active
    previous.sit(false,null,{})
    const loaded=await createBody(id,root)
    if(!previous.telemetry().lit)loaded.toggle()
    retire(previous.body)
    active=loaded
    model=id
    root.name=names[id]
    window.dispatchEvent(new Event('sp-forest-body'))
  }
  return {root,parked:()=>active.parked(),toggle:()=>active.toggle(),
    telemetry:()=>active.telemetry(),update:(a:Vehicle,seconds:number)=>active.update(a,seconds)}
}
async function createBody(model:keyof typeof names,root:T.Group){
  const {root:body,wheels,damage,update:spin,setTravel,sit}=await loadCar(model)
  root.name=names[model]
  root.add(body)
  body.rotation.y=Math.PI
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
    if(match?.age===0)setTravel(match.lens.travel)
    const event=(a as Vehicle & {seriesContact?:{deltaV:number,point:number[]}|null}).seriesContact
    if(event)damage.contact(event)
    wheels.forEach((w:T.Object3D,i:number)=>{w.position.y=rest[i]+.738-a.wheels[3-i]})
    dash.metric=(document.getElementById('units') as HTMLSelectElement|null)?.value!=='mph'
    spin(a.speed,-a.steer/.33,brake,seconds)
  }
  const telemetry=()=>({lit,brake,triangles,head:lamps.length,tail:1,
    axle:wheels.map((w:T.Object3D)=>w.position.y),steer:wheels.map((w:T.Object3D)=>w.rotation.y),
    spin:wheels.map((w:T.Object3D)=>w.rotation.x)})
  return {body,sit,update,telemetry,parked,toggle(){
    lit=!lit
    for(const m of lamps)m.emissiveIntensity=lit?2:0
  }}
}
