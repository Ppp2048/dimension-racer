// Same UASTC encoder, bufferView repack and Meshopt settings as refinement/pack.mjs.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {encodeToKTX2} from '../refinement/node_modules/ktx2-encoder/dist/node/index.js'
const dep=createRequire(new URL('../refinement/package.json',import.meta.url))
const {PNG}=dep('pngjs')

const out='public/kits/', input='work/adapted/'
fs.mkdirSync(out,{recursive:true})
const manifest={seed:2048,assets:{},surface:{}}
const hash=b=>createHash('sha256').update(b).digest('hex')
const get=f=>fs.readFileSync(f)
const put=(file,b)=>{fs.writeFileSync(out+file,b);return {file,bytes:b.length,sha256:hash(b)}}
async function encode(raw,srgb){
 const cache='work/'+hash(raw)+'.ktx2'
 if(!fs.existsSync(cache)){
   const bytes=await encodeToKTX2(raw,{
     imageDecoder:async data=>PNG.sync.read(Buffer.from(data)),generateMipmap:true,
     isUASTC:true,uastcLDRQualityLevel:1,needSupercompression:true,
     isSetKTX2SRGBTransferFunc:srgb,enableDebug:false})
   fs.writeFileSync(cache,bytes)
 }
 return get(cache)
}
for(const file of fs.readdirSync(input).filter(f=>f.endsWith('.glb'))){
 const key=file.slice(0,-4)
 const b=get(input+file),end=20+b.readUInt32LE(12),j=JSON.parse(b.subarray(20,end)),bin=b.subarray(end+8)
 for(const m of j.materials){
   if(m.name==='Crown'){m.alphaMode='MASK';m.alphaCutoff=.34}
   if(key==='Passo')m.doubleSided=m.name==='Crown'
 }
 const parts=[]
 let offset=0
 for(const [i,v] of j.bufferViews.entries()){
   const x=v.extensions?.EXT_meshopt_compression??v
   if(x.buffer!==0)throw Error('unexpected buffer')
   let buf=bin.subarray(x.byteOffset||0,(x.byteOffset||0)+x.byteLength)
   if(key==='Villages'&&j.images[0].bufferView===i){
     buf=await encode(buf,true)
     j.images[0].mimeType='image/ktx2'
     j.textures[0].extensions={KHR_texture_basisu:{source:0}};delete j.textures[0].source
     for(const list of [j.extensionsUsed,j.extensionsRequired])list.push('KHR_texture_basisu')
   }
   x.byteOffset=offset;x.byteLength=buf.length
   const pad=Buffer.alloc((4-buf.length%4)%4)
   parts.push(buf,pad);offset+=buf.length+pad.length
 }
 j.buffers[0].byteLength=offset
 const s=Buffer.from(JSON.stringify(j)),chunk=Buffer.alloc(Math.ceil(s.length/4)*4,32)
 s.copy(chunk)
 const header=Buffer.from(b.subarray(0,20)),length=Buffer.from(b.subarray(end,end+8))
 header.writeUInt32LE(28+chunk.length+offset,8);header.writeUInt32LE(chunk.length,12);length.writeUInt32LE(offset)
 const stats=put(file,Buffer.concat([header,chunk,length,...parts]))
 manifest.assets[key]={...stats,source:key+'.blend',nodes:j.nodes.map(n=>n.name),
   triangles:j.meshes.flatMap(m=>m.primitives).reduce((a,p)=>a+j.accessors[p.indices].count/3,0),animations:j.animations?.length??0}
 console.log(key,stats.bytes,j.nodes.length,manifest.assets[key].triangles)
}
for(const file of ['treeline.webp','aretes.webp','schist.png','chip.png','bark.png']){
 const bytes=get(process.argv[2]+'/public/surface/'+file)
 const name=file.split('.')[0],packed=file.endsWith('.png')
 manifest.surface[name]={...put(packed?name+'.ktx2':file,packed?await encode(bytes,false):bytes),source:file,digest:hash(bytes)}
}
for(const k of ['Viaducts','Tunnels']){
 const b=get('work/'+k+'.png')
 manifest.surface[k]={...put(k+'.ktx2',await encode(b,false)),source:k+'.blend'}
}
fs.writeFileSync(out+'manifest.json',JSON.stringify(manifest,null,2)+'\n')
