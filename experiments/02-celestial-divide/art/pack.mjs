// Use the authored near/far silhouettes. Meshoptimizer handles vertex reuse,
// cache order, fetch order, quantisation and lossless stream compression.
// Preserve the UVs used by runtime materials and the named modular children.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
function stats(file){
  const bytes=readFileSync(file)
  const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
  let vertices=0,triangles=0
  for(const mesh of gltf.meshes)for(const p of mesh.primitives){
    vertices+=gltf.accessors[p.attributes.POSITION].count
    triangles+=gltf.accessors[p.indices].count/3
    assert.ok(p.attributes.TEXCOORD_0!==undefined&&p.attributes.COLOR_0!==undefined)
  }
  return {bytes:bytes.length,vertices,triangles,parts:gltf.nodes.filter(n=>n.children).map(n=>n.name).sort()}
}
for(const id of ['citadel','wards']){
  const input='art/source/'+id+'.glb',output='public/'+id+'.glb'
  execFileSync(process.execPath,['node_modules/gltfpack/cli.js','-i',input,'-o',output,'-cc','-ce','ext',
    '-vp','16','-vtf','-kn','-km','-kv'])
  const before=stats(input),after=stats(output)
  assert.ok(after.bytes<before.bytes)
  for(const name of before.parts)assert.ok(after.parts.includes(name),name)
  console.table({[id]:{input:before.bytes,output:after.bytes,vertices:after.vertices,triangles:after.triangles}})
}
