import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {AnimationMixer} from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
for(const k of Object.keys(JSON.parse(fs.readFileSync('inventory.json')))){
 const dir=k+'/v2/',review=dir+'review/',read=f=>JSON.parse(fs.readFileSync(review+f+'.json'))
 for(const key of ['blend','glb'])assert(read('metrics-'+key).hard_gate_pass)
 assert.equal(read('gpu').errors.length,0)
 assert.match(fs.readFileSync(review+'route.txt','utf8'),/failed: 0\b/)
 const bytes=fs.readFileSync(dir+'Web.glb'),end=20+bytes.readUInt32LE(12)
 const j=JSON.parse(bytes.subarray(20,end))
 assert(j.images.every(i=>i.mimeType==='image/ktx2'))
 const obs=read('Web')
 assert(!obs.errors.length && obs[1080].advanced && obs[720].advanced)
 const embedded=obs[1080].maps.filter(m=>!(k==='living-wilds'&&!m.name&&m.width===1024&&m.height===512)) // external Ahornsteig HDR
 assert(embedded.length>=j.images.length && embedded.every(m=>m.compressed&&m.mipBytes>0))
 const clips=[]
 for(const m of j.materials){
  delete m.normalTexture
  delete m.pbrMetallicRoughness.baseColorTexture
  delete m.pbrMetallicRoughness.metallicRoughnessTexture
 }
 j.extensionsRequired=j.extensionsRequired.filter(x=>x!=='KHR_texture_basisu')
 bytes.fill(32,20,end);bytes.write(JSON.stringify(j),20)
 const {scene,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 assert.equal(animations.length,j.animations.length)
 for(const [i,a] of animations.entries()){
  const mix=new AnimationMixer(scene)
  mix.clipAction(a).play();mix.setTime(0)
  const target=scene.getObjectByName(a.tracks[0].name.split('.')[0])
  assert(target,a.name)
  const pos=target.position.clone(),rot=target.quaternion.clone(),scale=target.scale.clone()
  let delta=0
  for(let k=1;k<20;k++){
   mix.setTime(k*a.duration/20)
   delta=Math.max(delta,target.position.distanceTo(pos),target.quaternion.angleTo(rot),target.scale.distanceTo(scale))
  }
  assert(delta>.001,a.name)
  clips.push({clip:a.name,target:target.name,maxTransformDelta:delta})
  mix.stopAllAction()
 }
 if(!process.argv.includes('--check'))fs.writeFileSync(review+'motion.json',JSON.stringify(clips,null,2))
 console.log(k,clips.length,'moving clips',j.images.length,'images',read('gpu').engine)
}
