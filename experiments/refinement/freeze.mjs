import fs from 'node:fs'
import {posix} from 'node:path'
import {createHash} from 'node:crypto'
const index=JSON.parse(fs.readFileSync('inventory.json'))
const normalize=p=>p.replaceAll('\\','/')
const normalized=record=>Object.fromEntries(Object.entries(record).map(([path,value])=>[normalize(path),value]))
const hashes={}
const shared=JSON.parse(fs.readFileSync('../../tools/shared-blends.json'))
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
function verified(path) {
 const digest=sha(path)
 const pair=shared[posix.join('experiments/refinement',normalize(path))]
 return pair?.shared===digest?pair.local:digest
}
for(const [d,{native,glb}] of Object.entries(index)){
 const dir=d+'/v2/'
 fs.mkdirSync(dir+'review',{recursive:true})
 for(let {path,sha256} of [native,glb]){
  path='../'+normalize(path)
  if((hashes[path]=verified(path))!==sha256)throw Error(path)
 }
 const wild=d==='living-wilds'
 const inputs=wild?['living-wilds/blender/Wilds_Pilot.blend','living-wilds/exports/Wilds-web.glb','living-wilds/Weathering.blend']:['../'+normalize(native.path),'../'+normalize(glb.path)]
 for(let [i,p] of inputs.entries()){
  hashes[p]=verified(p)
  const t=dir+['Source.blend','Before.glb','Tile.blend'][i]
  if(!fs.existsSync(t))fs.copyFileSync(p,t,fs.constants.COPYFILE_EXCL)
  if(sha(t)!==sha(p))throw Error(t)
 }
 console.log(d,'verified')
}
const file='source-hashes.json'
if(fs.existsSync(file)){if(JSON.stringify(normalized(JSON.parse(fs.readFileSync(file))))!==JSON.stringify(hashes))throw Error('Source changed')}
else fs.writeFileSync(file,JSON.stringify(hashes,null,2))
