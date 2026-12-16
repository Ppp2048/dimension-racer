// Check socket positions against the archived route samples and the source authoring declarations.
// Treat both legacy circuits as bidirectional. The per-mesh GLB probe script checks the surfaces.
import fs from 'node:fs'
const id=process.argv[2],dir=id+'/v2/',src=id==='lost-ages'?'../lost-ages/':'../environments/'+id+'/'
const py=fs.readFileSync(src+'build.py','utf8')
const nodes=JSON.parse(py.match(/^nodes=(\{[^}]+\})/m)[1].replaceAll("'",'"').replaceAll('(','[').replaceAll(')',']'))
const data=JSON.parse(fs.readFileSync(dir+'routes.json'))
const ports={N:[0,1],E:[1,0],S:[0,-1],W:[-1,0]}
const edges=[],sockets=new Set()
let cursor=0
function port(key){
 const [name,side]=key.split(' '),[x,y,h]=nodes[name],[u,v]=ports[side]
 if(sockets.has(key))throw Error('duplicate '+key)
 sockets.add(key)
 return [x+9*u,y+9*v,h]
}
const dist=([x,y,a,z],[u,v,h])=>Math.hypot(x-u,y-v,z-h)
for(const [,name,start,end] of py.matchAll(/^route\('([^']+)','([^']+)','([^']+)'/gm)){
 const a=port(start),b=port(end),first=cursor
 if(dist(data[cursor],a)>.001)throw Error(start)
 while(dist(data[cursor],b)>.001){
  let [x,y,angle,h]=data[cursor++]
  if(dist(data[cursor],[x,y,h])>1.1)throw Error(name+' sample gap')
 }
 edges.push({name,start,end,first,last:cursor++})
}
const seen=new Set()
function walk(n,except){
 if(seen.has(n))return
 seen.add(n)
 for(const edge of edges)if(edge!==except){
  const x=edge.start.split(' ')[0],y=edge.end.split(' ')[0]
  if(x===n)walk(y,except)
  if(y===n)walk(x,except)
 }
}
for(const e of edges){
 seen.clear();walk(Object.keys(nodes)[0],e)
 if(seen.size!==Object.keys(nodes).length)throw Error('No return route '+e.name)
}
const result={nodes,edges,sockets:sockets.size,independentCycles:edges.length+1-seen.size,allSpansOnLoops:true}
console.log(id,result.sockets,result.independentCycles)
fs.writeFileSync(dir+'review/links.json',JSON.stringify(result,null,2))
