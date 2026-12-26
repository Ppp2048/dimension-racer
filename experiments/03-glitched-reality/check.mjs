import {Vector3,Ray,Mesh} from 'three'
import {current} from './src/threads.js'
import {frame,ROAD} from './src/course.js'
const scene=new Mesh(current())
const bins=new Map()
const cell=x=>Math.floor(x/5)
scene.traverse(o=>{
 const {index,attributes}=o.geometry
 for(let i=0;i<index.count;i+=3){
 const pts=[0,1,2].map(j=>new Vector3().fromBufferAttribute(attributes.position,index.getX(i+j)).applyMatrix4(o.matrixWorld))
 if(pts.every(p=>p.y< -14)||pts.every(p=>p.y>28))continue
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
 const ray=new Ray(new Vector3(x,h+6,z),new Vector3(0,-1,0))
 let top=-Infinity
 for(const [a,b,c] of bins.get(cell(x)+','+cell(z))||[]){
 const hit=ray.intersectTriangle(a,b,c,false,new Vector3())
 if(hit)top=Math.max(top,hit.y)
 }
 if(Math.abs(top-h)>.11&&failed++<8)console.log(x,z,h,top)
}
for(let s=.1;s<ROAD;s+=.5){
 for(const offset of [-4,-2,0,2,4]){
   const p=frame(s,offset)
   test(p.x,p.z,p.y)
 }
}
console.log({count,failed})
if(failed)process.exitCode=1
