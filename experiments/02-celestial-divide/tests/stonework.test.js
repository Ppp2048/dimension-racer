import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {wards,shrines,skywalks,citadels,temples} from '../src/asgard.js'

function asset(name){
  const b=readFileSync('public/'+name+'.glb')
  return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
}

test('statue lighting has a cavity sample and sun visibility for each source vertex',()=>{
  const model=asset('figure')
  const index=model.meshes[0].primitives[0].attributes.POSITION
  const light=readFileSync('public/figure-light.bin')
  assert.equal(light.length,2*model.accessors[index].count)
  for(const channel of [0,1]){
    const values=light.filter((_,i)=>i%2===channel)
    assert.ok(values.some(x=>x<90)&&values.some(x=>x>240))
  }
})

test('close and distant architecture retain named pieces, shading, UVs and mesh compression',()=>{
  for(const [id,names] of [['wards',['Skywalk','Altar','Ward','Solstice']],['citadel',['Podium','Keel','Meridian','Lancet','Causeway','Breach']]]){
    const model=asset(id)
    assert.ok(model.extensionsRequired.includes('EXT_meshopt_compression'))
    for(const name of names)for(const suffix of ['','Far']){
      assert.ok(model.nodes.some(n=>n.name===name+suffix&&n.children.length),name+suffix)
    }
    for(const mesh of model.meshes)for(const part of mesh.primitives){
      for(const key of ['NORMAL','COLOR_0','TEXCOORD_0'])assert.ok(key in part.attributes)
    }
  }
})

test('lighting and masonry work preserves the landmark counts',()=>{
  assert.deepEqual([wards,shrines,skywalks,citadels,temples].map(a=>a.length),[9,6,3,10,10])
})
