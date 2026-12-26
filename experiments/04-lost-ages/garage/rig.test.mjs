import {createServer} from 'vite'
import {chromium} from 'playwright'
import {fleet} from './fleet.js'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const server=await createServer({
 root:fileURLToPath(new URL('../',import.meta.url)),configFile:false,
 server:{host:'127.0.0.1',port:5287,strictPort:true,hmr:false},
 plugins:[{name:'inspection',resolveId(id){if(id==='/vehiclecheck.js')return id},
 load(id){if(id==='/vehiclecheck.js')return `
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 import {vehicleRig} from '/series/renderer.js'
 window.inspect=async id=>{
  const {scene}=await new GLTFLoader().loadAsync('/'+id+'.glb')
  const rig=vehicleRig(scene,id,'bench')
  const materials=[]
  scene.traverse(o=>{if(o.isMesh)materials.push(o.material)})
  rig.update(0,0,false,.01)
  const brake=materials.find(m=>m.name==='Tail')
  const off=brake.emissiveIntensity
  rig.update(11,.5,true,.05)
  const checks=[brake.emissiveIntensity>off,materials.some(m=>m.name==='Head'&&m.emissiveIntensity>0)]
  const pivot=scene.getObjectByName('Cockpit_Steering')
  const turn=pivot.quaternion.clone()
  rig.update(20,-.5,false,.1)
  const pod=scene.getObjectByName('Cockpit')
  checks.push(pivot.quaternion.angleTo(turn)>.1,pod.userData.instruments[0]===72)
  rig.update(30,0,false,.1)
  checks.push(pod.userData.instruments[0]===108)
  rig.update(11,.5,true,.05)
  for(const corner of ['FL','FR','RL','RR']){
   const w=scene.getObjectByName('Wheel'+corner)
   const c=scene.getObjectByName('Caliper'+corner)
   let rotor
   w.traverse(o=>{if(o.material?.name==='Drilled rotor')rotor=o})
   checks.push(!!rotor,Math.abs(w.rotation.x)>.1,corner[0]==='F'?Math.abs(w.rotation.y)>.1:w.rotation.y===0,
     !!c&&c.parent!==w&&c.rotation.x===0&&c.rotation.y===w.rotation.y)
  }
  rig.update(4,0,false,.01)
  checks.push(brake.emissiveIntensity===off)
  const original=new Map()
  scene.traverse(o=>{if(o.isMesh)original.set(o,o.geometry)})
  const contact={point:[.46,.46,-2],deltaV:14}
  rig.damage.contact({...contact,deltaV:1})
  checks.push([...original].every(([o,g])=>o.geometry===g))
  rig.damage.contact(contact)
  const measure=()=>{
   let max=0
   for(const [o,g] of original){
    if(o.geometry===g)continue
    const a=o.geometry.attributes.position.array,b=g.attributes.position.array
    for(let i=0;i<a.length;i++)max=Math.max(max,Math.abs(a[i]-b[i]))
   }
   return max
  }
  const first=measure()
  rig.damage.contact(contact)
  checks.push(first>0,measure()===first)
  rig.damage.contact({...contact})
  checks.push(measure()>first)
  for(const point of [[1,.45,0],[0,.45,2],[-1,.45,1]]){
   rig.damage.repair()
   rig.damage.contact({point,deltaV:12})
   checks.push(measure()>0)
  }
  scene.getObjectByName('Cockpit').traverse(o=>{if(o.isMesh)checks.push(o.geometry===original.get(o))})
  rig.damage.repair()
  checks.push([...original].every(([o,g])=>o.geometry===g))
  return checks
 }`},
 configureServer(s){s.middlewares.use('/inspect',(req,res)=>{res.setHeader('Content-Type','text/html');res.end('<script type="module" src="/vehiclecheck.js"></script>')})}
 }]})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e.message))
 await page.goto('http://127.0.0.1:5287/inspect')
 await page.waitForFunction(()=>window.inspect!==undefined)
 for(const id of Object.keys(fleet).slice(0,8)){
  const checks=await page.evaluate(key=>window.inspect(key),id)
  console.log(id,checks.map((ok,i)=>ok?null:i).filter(i=>i!==null))
  assert.ok(checks.every(Boolean))
 }
}finally{await browser.close();await server.close()}
