// Rebuild the alpine texture kit from Poly Haven's published CC0 assets.
// Run from the repository root. Raw downloads are kept out of the build.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {dirname} from 'node:path'

const output='captures/research'
function download(path,url,hash){
  const target=output+'/'+path
  mkdirSync(dirname(target),{recursive:true})
  if(!existsSync(target)) {
    if(!/^https:\/\/(api.polyhaven.com|dl.polyhaven.org)\//.test(url))throw new Error('Unexpected host')
    execFileSync('curl',['--retry','3','--max-time','90','-fsSL',url,'-o',target])
  }
  const data=readFileSync(target)
  if(hash&&createHash('md5').update(data).digest('hex')!==hash)throw new Error('Corrupt asset '+path)
  return target
}
function pack(source,name,q) {
  execFileSync('cwebp',['-quiet','-q',String(q),source,'-o','public/'+name+'.webp'])
}
for(const id of process.argv.length>2?process.argv.slice(2):['rock_moss_set_01','rock_face_02','mountainside','forest_ground_05','mossy_rock','aerial_rocks_02']){
  console.log('Processing',id)
  const meta=JSON.parse(readFileSync(download(id+'.json','https://api.polyhaven.com/files/'+id)))
  const model=['rock_moss_set_01','rock_face_02','mountainside'].includes(id)
  if(model){
    const entry=meta.gltf['1k'].gltf
    const path=download(id+'/'+id+'.gltf',entry.url,entry.md5)
    for(const [file,item] of Object.entries(entry.include)){
      if(file.includes('..')||file.startsWith('/')) throw new Error(file)
      download(id+'/'+file,item.url,item.md5)
    }
    const doc=JSON.parse(readFileSync(path))
    console.log(doc.meshes.map(m=>m.name),doc.meshes.length)
  }
  for(const [slot,suffix] of [['Diffuse','color'],['nor_gl','normal'],['arm','arm']]){
    const entry=meta[slot][id==='rock_face_02'&&slot==='Diffuse'?'2k':'1k'].jpg
    const raw=download(id+'/'+id+'-'+suffix+'.jpg',entry.url,entry.md5)
    pack(raw,'land-'+id+'-'+suffix,suffix==='normal'?90:87)
  }
}
