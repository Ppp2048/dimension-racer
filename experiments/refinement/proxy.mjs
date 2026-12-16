import {Document,NodeIO} from '@gltf-transform/core'
import {weld} from '@gltf-transform/functions'
import fs from 'node:fs'
const d=process.argv[2]+'/v2/',doc=new Document(),scene=doc.createScene('Future road colliders'),buf=doc.createBuffer()
const layout=fs.existsSync(d+'layout.json')?JSON.parse(fs.readFileSync(d+'layout.json')):null
const spans=layout?Object.entries(layout.edges):[['Samples',{points:JSON.parse(fs.readFileSync(d+'routes.json')).map(([x,y,a,z])=>[x,y,z,a])}]]
for(const [name,edge] of spans){
 const p=[],idx=[],w=layout?6.95:4
 let prev
 for(let i=0;i<edge.points.length;i++){
  const [x,y,z,a]=edge.points[i]
  for(const t of [-w,w])p.push(x-t*Math.sin(a),z,-y-t*Math.cos(a))
  const j=i*2
  if(prev&&Math.hypot(x-prev[0],y-prev[1],z-prev[2])<3)idx.push(j-2,j,j-1,j,j+1,j-1)
  prev=[x,y,z]
 }
 const attr=(type,array)=>doc.createAccessor().setBuffer(buf).setType(type).setArray(array)
 const prim=doc.createPrimitive().setAttribute('POSITION',attr('VEC3',new Float32Array(p))).setIndices(attr('SCALAR',new Uint32Array(idx)))
 scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)).setExtras({role:'proxyCandidate',halfWidth:w,from:edge.start||'',to:edge.end||'',units:'metres'}))
}
await doc.transform(weld())
await new NodeIO().write(d+'Proxy.glb',doc)
const inventory={}
for(const key of ['Before','Exchange','Web']){
 const b=fs.readFileSync(d+key+'.glb'),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
 const triangles=j.nodes.reduce((n,o)=>n+(j.meshes[o.mesh]?.primitives.reduce((a,p)=>a+j.accessors[p.indices].count/3,0)||0),0)
 inventory[key]={bytes:b.length,triangles,nodes:j.nodes.length,meshes:j.meshes.length,images:j.images?.map(i=>i.name),materials:j.materials,animations:j.animations?.map(a=>[a.name,...a.channels.map(c=>[j.nodes[c.target.node].name,c.target.path])]),extensions:j.extensionsUsed}
 console.log(key,b.length,triangles)
}
fs.writeFileSync(d+'review/inventory.json',JSON.stringify(inventory,null,2))
