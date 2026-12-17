import {test} from 'node:test'
import {verifyRun} from './check-run.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {bindRegion,cursor,windows,sites} from './layout.ts'
import {buildPass,roadAt} from '../strada-adoption/playable/pass/route.ts'
import {create} from '../jolt-vehicle-integration/jolt.ts'
import {Drive} from '../jolt-vehicle-integration/drive.ts'
import {v} from '../jolt-vehicle-integration/track.ts'
const kits='public/kits/'
const {assets,surface}=JSON.parse(fs.readFileSync(kits+'manifest.json'))
const selected=JSON.parse(fs.readFileSync('selection.json'))
const hash=b=>createHash('sha256').update(b).digest('hex')
test('captured browser traversals match Phase 4 and unload passed regions',()=>{
  const {runs}=JSON.parse(fs.readFileSync('performance.json'))
  assert.deepEqual(runs.map(run=>run.size),[[1280,720],[1920,1080]])
  runs.forEach(verifyRun)
})
const pass=buildPass()
bindRegion(pass.road)
test('complete hydrated GLBs, decodable buffers, transforms and texture payloads',async()=>{
  await MeshoptDecoder.ready
  assert.equal(Object.keys(assets).length,13)
  assert.equal(Object.keys(surface).length,7)
  assert.deepEqual(fs.readdirSync(kits).sort(),[...Object.values(assets),...Object.values(surface)].map(a=>a.file).concat('manifest.json').sort())
  for(const [key,item] of Object.entries({...Object.fromEntries(Object.entries(surface).map(([k,x])=>['map-'+k,x])),...assets})){
    const b=fs.readFileSync(kits+item.file)
    assert.equal(b.length,item.bytes);assert.equal(hash(b),item.sha256)
    if(!item.source?.endsWith('.blend')||key.startsWith('map-')){
      if(item.file.endsWith('.ktx2'))assert.ok(b.readUInt32LE(40)>1&&b.subarray(1,5).toString()==='KTX ')
      else assert.equal(b.subarray(8,12).toString(),'WEBP')
      continue
    }
    assert.equal(b.subarray(0,4).toString(),'glTF');assert.equal(b.readUInt32LE(8),b.length)
    const end=20+b.readUInt32LE(12),j=JSON.parse(b.subarray(20,end)),bin=b.subarray(end+8)
    assert.ok(j.extensionsRequired.includes('EXT_meshopt_compression'))
    assert.equal(item.nodes.length,new Set(item.nodes).size)
    assert.deepEqual(item.nodes.slice().sort(),Object.values(selected[key]).sort())
    assert.equal(j.animations?.length??0,key==='Osservatorio'?4:0)
    for(const n of j.nodes){
      assert.ok((n.scale||[1]).every(s=>s>0&&s<4))
      assert.ok((n.translation||[0]).every(s=>Math.abs(s)<60))
    }
    for(const v of j.bufferViews){
      const x=v.extensions?.EXT_meshopt_compression
      if(!x)continue
      const dst=new Uint8Array(x.count*x.byteStride)
      const start=x.byteOffset||0
      assert.ok(start+x.byteLength<=bin.length)
      MeshoptDecoder.decodeGltfBuffer(dst,x.count,x.byteStride,bin.subarray(start,start+x.byteLength),x.mode,x.filter)
    }
    for(const mesh of j.meshes)for(const prim of mesh.primitives){
      const a=j.accessors[prim.attributes.POSITION]
      assert.ok(a.count>0&&a.min.every((x,i)=>Math.abs(x)<5000&&a.max[i]>=x&&a.max[i]<5000))
      assert.ok(prim.attributes.NORMAL!==undefined)
      if(['Villages','Passo'].includes(key))assert.ok('TEXCOORD_0' in prim.attributes)
      if(['Tunnels','Viaducts'].includes(key))assert.ok('TEXCOORD_3' in prim.attributes)
    }
    for(const image of j.images??[]){
      assert.equal(image.uri,undefined)
      const view=j.bufferViews[image.bufferView]
      assert.ok(view.byteLength>1000&&view.byteLength+(view.byteOffset||0)<=bin.length)
    }
  }
})
test('deterministic, unique placements covering the selected modules and bounded windows',()=>{
  const generate=()=>Array.from({length:39},(_,i)=>sites(pass,i)).flat()
  const all=generate()
  assert.deepEqual(all,generate())
  assert.equal(new Set(all.map(s=>[s.kit,s.id,s.s,s.x].join())).size,all.length)
  assert.equal(new Set(all.map(s=>s.kit)).size,10)
  for(const s of all){
    assert.ok(assets[s.kit]&&Math.abs(s.x)>4.585&&s.s>=0&&s.s<3900&&s.scale>0)
    if(!['*','left','right','town'].includes(s.id))assert.ok(assets[s.kit].nodes.includes(s.id),s.id)
  }
  for(let s=0;s<3900;s+=4)assert.ok(windows(s).length<=9&&windows(s).includes(Math.floor(s/100)))
  console.log(all.length,'site records',hash(JSON.stringify(all)))
})
test('all ten Human edges use Phase 4 surface and match Jolt at every triangle centre',async()=>{
  const {ribbon,road}=pass
  assert.deepEqual(ribbon.positions,buildPass().ribbon.positions)
  const engine=await create(road)
  let worst=0
  try{
    const d=new Drive(road,engine)
    let dist=0
    for(const lane of road.lanes){
      d.lane=lane;d.s=10
      assert.equal(cursor(d),dist+10)
      assert.equal(roadAt(d).dimension,'human')
      assert.equal(roadAt(d).edge,lane.road.id)
      assert.equal(road.exits(lane.road.to).length,1)
      dist+=lane.length
    }
    assert.equal(dist,3900)
    for(let i=0;i<ribbon.indices.length;i+=3){
      const p=v()
      for(let j=0;j<3;j++)p.add(v().fromArray(ribbon.positions,ribbon.indices[i+j]*3))
      const hit=engine.ray(p.multiplyScalar(1/3).add(v(0,.45)))
      assert.ok(hit)
      worst=Math.max(worst,Math.abs(hit.length-.45))
    }
    console.log(ribbon.indices.length/3,'triangles',worst,'metres')
    assert.ok(worst<.003)
  }finally{engine.dispose()}
})
