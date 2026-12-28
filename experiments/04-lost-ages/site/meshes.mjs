// Store a model's numbers with Mesh Optimizer (https://github.com/zeux/meshoptimizer).
// Nothing is rounded, simplified or reordered: a browser unpacks the same triangles, in the same order.
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const EXT='EXT_meshopt_compression'
const pad=n=>(4-n%4)%4
export async function packer(from){
 const {MeshoptEncoder}=await import(pathToFileURL(createRequire(from).resolve('meshoptimizer')))
 await MeshoptEncoder.ready
 return bytes=>pack(bytes,MeshoptEncoder)
}
function pack(bytes,encoder){
 if(bytes.readUInt32LE(0)!==0x46546c67)throw Error('Not a GLB')
 const size=bytes.readUInt32LE(12),json=JSON.parse(bytes.subarray(20,20+size)),bin=bytes.subarray(28+size,28+size+bytes.readUInt32LE(20+size))
 if(json.extensionsUsed?.includes(EXT)||json.buffers?.length!==1||json.buffers[0].uri)return bytes
 const width={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},parts={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}
 // What each stretch of numbers holds, and how wide one entry is. Mixed ones stay as they are.
 const uses=new Map(),note=(i,mode)=>{
  const a=json.accessors[i]
  if(a?.bufferView===undefined)return
  const wide=width[a.componentType]*parts[a.type],v=json.bufferViews[a.bufferView],stride=mode==='ATTRIBUTES'&&v.byteStride||wide
  const was=uses.get(a.bufferView),fits=v.byteLength%stride===0&&(v.byteStride||(a.byteOffset||0)%stride===0)
  uses.set(a.bufferView,!fits||was&&(was.mode!==mode||was.stride!==stride)?{mode:'',stride:0}:{mode,stride})
 }
 for(const mesh of json.meshes||[])for(const p of mesh.primitives){
  for(const i of Object.values(p.attributes))note(i,'ATTRIBUTES')
  for(const t of p.targets||[])for(const i of Object.values(t))note(i,'ATTRIBUTES')
  if(p.indices!==undefined)note(p.indices,(p.mode??4)===4?'TRIANGLES':'INDICES')
 }
 const chunks=[];let at=0,loose=0,packed=0
 const put=b=>{const o=at;chunks.push(b,Buffer.alloc(pad(b.length)));at+=b.length+pad(b.length);return o}
 json.bufferViews.forEach((v,i)=>{
  const raw=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),{mode,stride}=uses.get(i)||{},count=raw.length/stride
  const ok=mode==='ATTRIBUTES'?stride%4===0&&stride<=256:mode==='TRIANGLES'?stride>1&&count%3===0:mode==='INDICES'&&stride>1
  const small=ok&&encoder.encodeGltfBuffer(Uint8Array.from(raw),count,stride,mode)
  if(!small||small.length>=raw.length){v.buffer=0;v.byteOffset=put(raw);return}
  v.extensions={...v.extensions,[EXT]:{buffer:0,byteOffset:put(Buffer.from(small)),byteLength:small.length,byteStride:stride,count,mode}}
  v.buffer=1;v.byteOffset=loose;loose+=v.byteLength+pad(v.byteLength);packed++
 })
 if(!packed)return bytes
 json.buffers=[{byteLength:at},{byteLength:loose,extensions:{[EXT]:{fallback:true}}}]
 for(const k of ['extensionsUsed','extensionsRequired'])json[k]=[...json[k]||[],EXT]
 const text=Buffer.from(JSON.stringify(json)),head=Buffer.concat([text,Buffer.alloc(pad(text.length),32)]),out=Buffer.alloc(28+head.length)
 out.writeUInt32LE(0x46546c67,0);out.writeUInt32LE(2,4);out.writeUInt32LE(out.length+at,8)
 out.writeUInt32LE(head.length,12);out.writeUInt32LE(0x4e4f534a,16);head.copy(out,20)
 out.writeUInt32LE(at,20+head.length);out.writeUInt32LE(0x004e4942,24+head.length)
 const all=Buffer.concat([out,...chunks])
 return all.length<bytes.length?all:bytes
}
