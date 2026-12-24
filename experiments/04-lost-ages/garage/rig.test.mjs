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
