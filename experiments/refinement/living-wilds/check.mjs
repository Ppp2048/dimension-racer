import {MeshoptDecoder} from 'meshoptimizer'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,Ray} from 'three'
const bytes=readFileSync(new URL('./exports/'+(process.argv[2]||'Wilds-web.glb'),import.meta.url))
// Node has no browser bitmap decoder. Inspect actual binary buffers with image bindings omitted in memory.
// The independent Chrome pass loads the full GLB, including textures.
const end=20+bytes.readUInt32LE(12)
const doc=JSON.parse(bytes.subarray(20,end))
console.log('materials',doc.materials.length,'images',doc.images.length,'clips',doc.animations?.length)
for(const mat of doc.materials){
 delete mat.normalTexture
 delete mat.pbrMetallicRoughness?.baseColorTexture
 delete mat.pbrMetallicRoughness?.metallicRoughnessTexture
}
doc.extensionsRequired=doc.extensionsRequired?.filter(e=>e!=='KHR_texture_basisu')
const header=Buffer.from(JSON.stringify(doc))
if(header.length>end-20)throw Error('header overflow')
bytes.fill(32,20,end)
header.copy(bytes,20)
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
scene.updateMatrixWorld()
const bins=new Map(),seams=new Map()
const cell=x=>Math.floor(x/5)
scene.traverse(o=>{
 if(!o.isMesh||o.name.startsWith('Braided_river'))return
 const {index,attributes}=o.geometry
 const part=(o.name.match(/^(\w+_Deck|Junction_\w+?)(?:_\d+)?$/)||[])[1]
 if(part&&!seams.has(part))seams.set(part,[])
 for(let i=0;i<index.count;i+=3){
 const pts=[0,1,2].map(j=>new Vector3().fromBufferAttribute(attributes.position,index.getX(i+j)).applyMatrix4(o.matrixWorld))
 if(part)for(let k=0;k<3;k++){
  const a=pts[k],b=pts[(k+1)%3]
  if(Math.abs(a.distanceTo(b)-14)<.001)seams.get(part).push([a,b])
 }
 if(pts.every(p=>p.y< -30)||pts.every(p=>p.y>50))continue
 const X=pts.map(p=>cell(p.x)),Z=pts.map(p=>cell(p.z))
 for(let x=Math.min(...X);x<=Math.max(...X);x++)for(let z=Math.min(...Z);z<=Math.max(...Z);z++){
 const key=x+','+z
 if(!bins.has(key))bins.set(key,[])
 bins.get(key).push([...pts,o.name])
 }
 }
})

const layout=JSON.parse(readFileSync(new URL('./exports/layout.json',import.meta.url)))
const {edges,nodes}=layout
const sockets={},graph={},faults=[]
let checks=0,length=0,maxGrade=0,minRadius=Infinity,lowest=Infinity,highest=-Infinity
function probe(tag,x,y,h,headroom=6){
 checks++
 const ray=new Ray(new Vector3(x,h+180,-y),new Vector3(0,-1,0))
 let top=-Infinity,deck=-Infinity,hitName
 for(const [a,b,c,n] of bins.get(cell(x)+','+cell(-y))||[]){
  const hit=ray.intersectTriangle(a,b,c,false,new Vector3())
  if(!hit)continue
  if(hit.y>h+headroom&&!/^Hills|^Escarpment/.test(n))continue
  if(hit.y>top){top=hit.y;hitName=n}
  if(/Deck|Junction/.test(n))deck=Math.max(deck,hit.y)
 }
 if(Math.abs(deck-h)>.09||top>h+.09)faults.push({tag,x,y,h,top,deck,hitName})
}
for(const [name,{points,start,end,length:L}] of Object.entries(edges)){
 length+=L
 const [a,b]=[start,end].map(k=>k.split('.')[0])
 ;(graph[a]??=[]).push(b)
 for(const [key,p] of [[start,points[0]],[end,points.at(-1)]]){
  if(sockets[key])throw Error('Duplicate '+key)
  sockets[key]=p
  // Require the same complete cross edge on both exported modules within 1 mm.
  const ends=[-7,7].map(t=>new Vector3(p[0]-t*Math.sin(p[3]),p[2],-p[1]-t*Math.cos(p[3])))
  for(const part of [name+'_Deck','Junction_'+key.split('.')[0]]){
   const joined=seams.get(part)?.some(pair=>ends.every(v=>pair.some(q=>q.distanceTo(v)<.001)))
   if(!joined)throw Error('Seam mismatch '+part+' at '+key)
  }
  const [x,y,z]=nodes[key.split('.')[0]]
  if(Math.abs(Math.hypot(p[0]-x,p[1]-y)-18)>1e-4||Math.abs(p[2]-z)>1e-6)throw Error('Socket mismatch '+key)
 }
 points.forEach(([x,y,z,a],i)=>{
  lowest=Math.min(lowest,z);highest=Math.max(highest,z)
  if(i){
   const [u,v,w,b]=points[i-1],d=Math.hypot(x-u,y-v)
   maxGrade=Math.max(maxGrade,Math.abs(z-w)/d)
   if(d>.9)minRadius=Math.min(minRadius,d/Math.abs(Math.sin(a-b)))
  }
  for(const t of [-5.6,-4,-2,0,2,4,5.6])probe(name,x-Math.sin(a)*t,y+Math.cos(a)*t,z)
 })
}
for(const [name,[x,y,z]] of Object.entries(nodes)){
 const seen=new Set()
 function visit(n){if(!seen.has(n)){seen.add(n);graph[n].forEach(visit)}}
 visit(name)
 if(seen.size!==Object.keys(nodes).length)throw Error('Isolated route '+name)
 for(const side of ['L','R']){
  const [a,b]=sockets[name+'.Stem'],[c,d]=sockets[name+'.'+side]
  // Quadratic fillet from stem to branch, reversed when used as a merge.
  for(let j=0;j<=40;j++){
   const t=j/40,s=1-t
   const angle=Math.atan2(s*(y-b)+t*(d-y),s*(x-a)+t*(c-x))
   for(const k of [-4,-2,0,2,4]){
    probe(name+side,a*s*s+2*x*t*s+c*t*t-k*Math.sin(angle),b*s*s+2*y*t*s+d*t*t+k*Math.cos(angle),z)
   }
  }
 }
}
for(const [name,[x,y,z,a]] of Object.entries(layout.reserves)){
 const p=edges[name].points
 const nearest=p.reduce((best,q,i)=>Math.hypot(q[0]-x,q[1]-y)<Math.hypot(p[best][0]-x,p[best][1]-y)?i:best,0)
 for(const [u,v,h] of p.slice(nearest-11,nearest+12)){
  for(const t of [-5,0,5])probe(name+' reserve',u-t*Math.sin(a),v+t*Math.cos(a),h,11)
 }
}
// Enumerate simple laps and check every segment crossing, including self-crossings.
const laps=[],crossings=[]
function walk(node,names,seen){
 if(node==='Delta'&&names.length){laps.push(names);return}
 if(seen.includes(node))throw Error('Loop bypasses Delta')
 for(const [name,e] of Object.entries(edges))if(e.start.split('.')[0]===node)
  walk(e.end.split('.')[0],[...names,name],[...seen,node])
}
walk('Delta',[],[])
if(laps.length!==12||new Set(laps.flat()).size!==12)throw Error('Route coverage')
const segments=Object.entries(edges).flatMap(([name,{points}])=>
 points.slice(1).map((q,i)=>({name,i,p:points[i],q})))
for(let i=0;i<segments.length;i++){
 const {name,p:[x,y,z],q:[u,v,h]}=segments[i]
 for(let j=i+2;j<segments.length;j++){
  const other=segments[j],a=other.p[0],b=other.p[1]
  if(Math.abs(x-a)>2.1||Math.abs(y-b)>2.1)continue
  const dx=other.q[0]-a,dy=other.q[1]-b
  const det=(u-x)*dy-(v-y)*dx
  if(Math.abs(det)<1e-10)continue
  const t=((a-x)*dy-(b-y)*dx)/det,w=((a-x)*(v-y)-(b-y)*(u-x))/det
  if(t>=0&&t<1&&w>=0&&w<1)crossings.push({name,other:other.name,
   verticalSeparation:Math.abs(z+(h-z)*t-other.p[2]-w*(other.q[2]-other.p[2]))})
 }
}
if(crossings.length!==0)throw Error('Unexpected crossing')
console.log({laps:laps.length,crossings,joins:Object.keys(sockets).length,checks,length,lowest,highest,maxGrade,minRadius,graph,failed:faults.length})
if(faults.length){
 console.log([...new Set(faults.map(f=>f.tag+' '+f.hitName))],faults.slice(0,2))
 process.exitCode=1
}
