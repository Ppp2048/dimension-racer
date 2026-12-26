import fs from 'node:fs'
fs.mkdirSync('work/scans',{recursive:true})
for(const key of ['fern_02','moss_01','single_root','root_cluster_01','tree_stump_01','rainforest_trail']){
 const path='work/scans/'+key+'.json'
 if(!fs.existsSync(path)){
 const r=await fetch('https://api.polyhaven.com/files/'+key,{headers:{'User-Agent':'DimensionRacer-LivingWilds/1.0 (local game art study)'}})
 if(!r.ok)throw Error(r.status)
 fs.writeFileSync(path,await r.text())
 }
 const f=JSON.parse(fs.readFileSync(path))
 console.log(key,Object.keys(f),JSON.stringify(f.gltf?.['1k'])?.slice(0,300))
}
