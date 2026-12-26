import fs from 'node:fs'
const credits={}
for(const id of ['fern_02','moss_01','tree_stump_01','single_root','root_cluster_01','bark_brown_02','brick_moss_001','forest_ground_06']){
 const res=await fetch('https://api.polyhaven.com/info/'+id,{headers:{'User-Agent':'DimensionRacer-LivingWilds/1.0 (local game art study)'}})
 if(!res.ok)throw Error(res.status)
 const {name,authors}=await res.json()
 credits[id]={name,authors,url:'https://polyhaven.com/a/'+id,license:'CC0',terms:'https://polyhaven.com/license'}
 console.log(id,authors)
}
fs.writeFileSync('credits.json',JSON.stringify(credits,null,2)+'\n')
