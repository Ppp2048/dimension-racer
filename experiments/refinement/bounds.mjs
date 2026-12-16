import fs from 'node:fs'
for(const k of Object.keys(JSON.parse(fs.readFileSync('inventory.json')))){
 let b=fs.readFileSync(k+'/v2/Before.glb'),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
 const lines=[]
 for(let n of j.nodes)if(n.mesh!=null){
 const ps=j.meshes[n.mesh].primitives, a=ps.map(p=>j.accessors[p.attributes.POSITION]), coord=(x,i)=>Math.round(x+(n.translation?.[i]||0))
 lines.push(n.name+' '+[0,2,1].map(i=>[coord(Math.min(...a.map(x=>x.min[i])),i),coord(Math.max(...a.map(x=>x.max[i])),i)].map(v=>i===2?-v:v).join(':')).join(' ')+' '+ps.map(p=>j.materials[p.material]?.name).join('/'))
 }
 fs.writeFileSync(k+'/v2/review/parts.txt',lines.join('\n'))
 console.log(k,lines.length)
}
