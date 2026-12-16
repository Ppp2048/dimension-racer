// Authoring only. Reuse the project's installed glTF tools and meshoptimizer.
import {NodeIO} from '../../refinement/node_modules/@gltf-transform/core/dist/index.js';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '../../refinement/node_modules/@gltf-transform/extensions/dist/index.js';
import {weld,simplify,reorder} from '../../refinement/node_modules/@gltf-transform/functions/dist/index.js';
import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';
import fs from 'node:fs';
import assert from 'node:assert/strict';
await Promise.all([MeshoptEncoder.ready,MeshoptSimplifier.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const doc=await io.read('test-results/911.glb');
const root=doc.getRoot();
const count=()=>root.listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
const initial=count();
// Cycles mixes noise on the rotor. The generic glTF exporter leaves this white.
// Use the linear colour from the supplied material's own viewport swatch.
root.listMaterials().find(m=>m.getName()==='58Z • PCCB carbon ceramic')
  .setBaseColorFactor([.194,.184,.172,1]);
await doc.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:.4,error:.00035,lockBorder:true}),
  reorder({encoder:MeshoptEncoder,target:'performance'}));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
const path='porsche/911.glb';
assert.equal(root.listTextures().length,7);
assert.equal(root.listNodes().length,9);
await io.write(path,doc);
console.log({initial,triangles:count(),materials:root.listMaterials().length,bytes:fs.statSync(path).size});
