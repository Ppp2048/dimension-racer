import './catalog.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const ledger={}
for(const k of ['fern_02','moss_01','single_root','tree_stump_01','root_cluster_01']){
 const f=JSON.parse(fs.readFileSync('work/scans/'+k+'.json'))
 const main=f.gltf['1k'].gltf
 const dir='work/scans/'+k+'/'
 fs.mkdirSync(dir+'textures',{recursive:true})
 for(const [file,{md5,url,size}] of Object.entries({[k+'.gltf']:main,...main.include,...(f.Alpha?{'alpha.png':f.Alpha['1k'].png}:{})})){
 if(!url.startsWith('https://dl.polyhaven.org/')||file.includes('..')||file.startsWith('/'))throw Error(url)
 const p=dir+file
 const data=fs.existsSync(p)?fs.readFileSync(p):Buffer.from(await (await fetch(url,{headers:{'User-Agent':'DimensionRacer-LivingWilds/1.0 (local game art study)'}})).arrayBuffer())
 if(data.length!==size||createHash('md5').update(data).digest('hex')!==md5)throw Error('Check '+file)
 if(!fs.existsSync(p))fs.writeFileSync(p,data)
 ledger[k+'/'+file]={size,url,md5}
 }
 const gl=JSON.parse(fs.readFileSync(dir+k+'.gltf'))
 console.log(k,gl.meshes.length,gl.materials.map(m=>m.name),gl.images.map(x=>x.uri))
}
fs.writeFileSync('sources.json',JSON.stringify(ledger,null,2)+'\n')
