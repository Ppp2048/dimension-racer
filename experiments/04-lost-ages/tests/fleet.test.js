import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'

const fleet=JSON.parse(readFileSync('art/fleet/design.json','utf8'))
for(const spec of fleet)test(spec.id+' carries its wheel rig, surface maps and lamps in one GLB',()=>{
  const b=readFileSync('public/'+spec.id+'.glb')
  assert.equal(b.toString('ascii',0,4),'glTF')
  const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  assert.equal(doc.buffers.length,1)
  assert.ok(doc.images.length&&doc.images.every(img=>img.bufferView!==undefined))
  for(const name of ['Pearl','Tail','Head','Tyre','Glass']){
    assert.ok(doc.materials.some(m=>m.name===name),name)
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
