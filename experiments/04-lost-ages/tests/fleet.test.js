import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'

const fleet=['design','collection','extra'].flatMap(file=>JSON.parse(readFileSync('art/fleet/'+file+'.json','utf8')))
for(const spec of fleet)test(spec.id+' carries its wheel rig, surface maps and lamps in one GLB',()=>{
  if(spec.id==='zonda')Object.assign(spec,{base:2.785,track:1.63,wheel:.668})
  const b=readFileSync('public/'+spec.id+'.glb')
  assert.equal(b.toString('ascii',0,4),'glTF')
  const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  assert.equal(doc.buffers.length,1)
  assert.ok(doc.images.length&&doc.images.every(img=>img.bufferView!==undefined))
  for(const name of ['Pearl','Tail','Head','Tyre','Glass']){
    assert.ok(doc.materials.some(m=>m.name===name),name)
  }
  if(spec.dash!=null){
    assert.ok(doc.nodes.find(n=>n.name==='Cockpit')?.children.length)
    const rotor=doc.materials.findIndex(m=>m.name==='Drilled rotor')
    assert.ok(rotor>=0)
    for(const wheel of doc.nodes.filter(n=>/^Wheel[FR][LR]$/.test(n.name))){
      assert.ok(wheel.children.some(i=>doc.meshes[doc.nodes[i].mesh].primitives.some(p=>p.material===rotor)))
    }
    if(spec.id==='carbon'){
      const pearl=doc.materials.find(m=>m.name==='Pearl')
      assert.ok(pearl.pbrMetallicRoughness.baseColorTexture)
      assert.ok(pearl.extensions.KHR_materials_clearcoat)
    }
  }
  for(const id of ['FL','FR','RL','RR']){
    const pivots=doc.nodes.filter(n=>n.name==='Wheel'+id)
    assert.equal(pivots.length,1)
    const wheel=pivots[0]
    assert.ok(wheel.children.length>0)
    const [x,y,z]=wheel.translation
    assert.ok(Math.abs(x-(id[1]==='L'?-1:1)*spec.track/2)<1e-5)
    assert.ok(Math.abs(y-spec.wheel/2)<1e-5)
    assert.ok(Math.abs(z-(id[0]==='F'?-1:1)*spec.base/2)<1e-5)
  }
})
