import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
function gltf(file){
  const bytes=readFileSync('public/'+file+'.glb')
  assert.equal(bytes.toString('utf8',0,4),'glTF')
  return JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
}
test('the compressed Blender kit keeps all named shells and face normals',()=>{
  const model=gltf('rift')
  assert.ok(model.extensionsUsed.includes('EXT_meshopt_compression'))
  for(const key of ['Arch','Inlay',...Array.from({length:6},(_,i)=>'Stratum'+i)]){
    const node=model.nodes.find(n=>n.name===key)
    assert.ok(node,key)
    assert.ok('NORMAL' in model.meshes[node.mesh].primitives[0].attributes)
  }
})
test('the scanned surfaces keep texture coordinates through optimization',()=>{
  for(const file of ['landforms','Web']){
    const model=gltf(file)
    let textured=0
    for(const m of model.meshes){
      for(const p of m.primitives){
        if(file==='Web'&&!model.materials[p.material]?.pbrMetallicRoughness?.baseColorTexture)continue
        textured++
        assert.ok('TEXCOORD_0' in p.attributes,m.name)
      }
    }
    assert.ok(textured>0)
  }
})
