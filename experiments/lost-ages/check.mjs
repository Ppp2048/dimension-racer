import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,Ray,} from 'three'
const bytes=readFileSync(new URL('LostAges.glb',import.meta.url))
// Skip embedded image decoding in Node. Preserve all geometry and transforms.
const size=bytes.readUInt32LE(12)
const gltf=JSON.parse(bytes.subarray(20,20+size))
for(const m of gltf.materials)delete m.pbrMetallicRoughness.baseColorTexture
bytes.write(JSON.stringify(gltf).padEnd(size),20)
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
scene.updateMatrixWorld()
const bins=new Map()
const cell=x=>Math.floor(x/5)
scene.traverse(o=>{
 if(!o.isMesh)return
 const {index,attributes}=o.geometry
 for(let i=0;i<index.count;i+=3){
 const pts=[0,1,2].map(j=>new Vector3().fromBufferAttribute(attributes.position,index.getX(i+j)).applyMatrix4(o.matrixWorld))
 if(pts.every(p=>p.y< -14)||pts.every(p=>p.y>20))continue
 const X=pts.map(p=>cell(p.x)),Z=pts.map(p=>cell(p.z))
 for(let x=Math.min(...X);x<=Math.max(...X);x++)for(let z=Math.min(...Z);z<=Math.max(...Z);z++){
 const key=x+','+z
 if(!bins.has(key))bins.set(key,[])
 bins.get(key).push(pts)
 }
 }
})
let count=0,failed=0
function test(x,z,h){
 count++
 const ray=new Ray(new Vector3(x,h+4,z),new Vector3(0,-1,0))
 let top=-Infinity
 for(const [a,b,c] of bins.get(cell(x)+','+cell(z))||[]){
 const hit=ray.intersectTriangle(a,b,c,false,new Vector3())
 if(hit)top=Math.max(top,hit.y)
 }
 if(Math.abs(top-h)>.11&&failed++<8)console.log(x,z,h,top)
}
const route=JSON.parse(readFileSync(new URL('routes.json',import.meta.url)))
for(const [x,y,a,h] of route){
 for(const offset of [-4,-2,0,2,4])test(x-offset*Math.sin(a),-y-offset*Math.cos(a),h)
}
console.log({count,failed})
if(failed)process.exitCode=1
