// Lossless Tour build. Preserve vertex IDs (Celestial light bake), pivot nodes,
// triangle order, materials and the custom attributes used by paper and foliage.
import {MeshoptEncoder as enc,MeshoptDecoder as dec} from 'meshoptimizer'
import {readFileSync,writeFileSync,mkdirSync,readdirSync,statSync} from 'node:fs'
import {resolve,relative,extname} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {modelFile} from './policy.mjs'
import {bake,asGLB} from './bake.mjs'
import {arcKit,silkKit,streamKit,masonryKit} from './crossing-kit.mjs'
import {garageKit} from './garage-kit.mjs'
import {galleryKit} from './gallery-kit.mjs'
import {reactorKit} from './reactor-kit.mjs'
import {chapters} from './chapters.mjs'

const ext='EXT_meshopt_compression'
const root=resolve(import.meta.dirname,'..'),out=resolve(import.meta.dirname,'.packed')
const pad=n=>(4-n%4)%4
const digest=b=>createHash('sha256').update(b).digest('hex')
const raw=(data,count,stride,mode)=>{
  const dst=Buffer.alloc(count*stride)
  dec.decodeGltfBuffer(dst,count,stride,data,mode)
  return dst
}
function encode(data,stride,mode){
  const count=data.length/stride
  assert.ok(Number.isInteger(count)&&count>0)
  const bytes=Buffer.from(enc.encodeGltfBuffer(data,count,stride,mode,0))
  assert.ok(raw(bytes,count,stride,mode).equals(data),'Meshopt round trip')
  return bytes
}
function parse(buf){
  assert.equal(buf.toString('ascii',0,4),'glTF')
  assert.equal(buf.readUInt32LE(8),buf.length)
  const end=20+buf.readUInt32LE(12)
  return [JSON.parse(buf.toString('utf8',20,end)),buf.subarray(end+8)]
}
function glb(buf){
  const [doc,bin]=parse(buf)
  if(doc.extensionsUsed?.includes(ext)){
    for(const view of doc.bufferViews){
      const stream=view.extensions?.[ext]
      if(!stream)continue
      const {count,byteStride,byteOffset=0,byteLength,mode,filter}=stream
      const dst=new Uint8Array(count*byteStride)
      dec.decodeGltfBuffer(dst,count,byteStride,bin.subarray(byteOffset,byteOffset+byteLength),mode,filter)
      assert.equal(dst.length,view.byteLength)
    }
    return {data:buf,codec:'existing meshopt'}
  }
  assert.equal(doc.buffers.length,1)
  const pieces=[]
  let cursor=0,virtual=0,streams=0
  for(const [i,v] of doc.bufferViews.entries()){
    const start=v.byteOffset||0,source=bin.subarray(start,start+v.byteLength)
    let data=source
    const a=doc.accessors.find(a=>a.bufferView===i)
    if(a){
      const index=v.target===34963
      const stride=v.byteStride||({5121:1,5123:2,5125:4,5126:4}[a.componentType]*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type]))
      const mode=index?'INDICES':'ATTRIBUTES'
      const bytes=encode(source,stride,mode)
      if(bytes.length<source.length){
        data=bytes
        v.extensions={...v.extensions,[ext]:{buffer:0,byteOffset:cursor,byteLength:bytes.length,
          byteStride:stride,count:source.length/stride,mode}}
        v.buffer=1;v.byteOffset=virtual
        virtual+=source.length+pad(source.length);streams++
      }
    }
    if(data===source)v.byteOffset=cursor
    pieces.push(data,Buffer.alloc(pad(data.length)))
    cursor+=data.length+pad(data.length)
  }
  assert.ok(streams)
  doc.buffers=[{byteLength:cursor},{byteLength:virtual,extensions:{[ext]:{fallback:true}}}]
  for(const key of ['extensionsUsed','extensionsRequired'])doc[key]=[...(doc[key]||[]),ext]
  const json=Buffer.from(JSON.stringify(doc)),n=json.length+pad(json.length)
  const header=Buffer.alloc(20),body=Buffer.alloc(8)
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+n+cursor,8)
  header.writeUInt32LE(n,12);header.write('JSON',16)
  body.writeUInt32LE(cursor);body.write('BIN',4)
  const data=Buffer.concat([header,json,Buffer.alloc(n-json.length,32),body,...pieces])
  // Compare every view including embedded textures at its final offset.
  const [packed,compressed]=parse(data),[original]=parse(buf)
  for(const [i,v] of packed.bufferViews.entries()){
    const a=original.bufferViews[i],offset=a.byteOffset||0
    const stream=v.extensions?.[ext],b=stream||v
    const src=compressed.subarray(b.byteOffset,b.byteOffset+b.byteLength)
    const view=stream?raw(src,b.count,b.byteStride,b.mode):src
    assert.ok(view.equals(bin.subarray(offset,offset+a.byteLength)),'Changed GLB view '+i)
  }
  assert.ok(data.length<buf.length)
  return {data,codec:'meshopt'}
}

// Valdora has mixed proprietary vertex, index and placement records. Keep
// offsets opaque and compare lossless meshopt block sizes against native gzip.
function binary(buf){
  let data=gzipSync(buf),codec='gzip',stride
  assert.ok(gunzipSync(data).equals(buf))
  for(const size of [4,8,12,16,24,32]){
    const bytes=Buffer.alloc(Math.ceil(buf.length/size)*size)
    buf.copy(bytes)
    const candidate=encode(bytes,size,'ATTRIBUTES')
    if(candidate.length<data.length){data=candidate;codec='meshopt bytes';stride=size}
  }
  return data.length<buf.length?{data,codec,stride}:{data:buf,codec:'raw'}
}

await Promise.all([enc.ready,dec.ready])
mkdirSync(out,{recursive:true})
const files={},seen=new Map()
const palace=await bake()
const palaceFile=resolve(root,'wilds-journey/dist/observatory.glb')
// This path is a generated Vite output only.
writeFileSync(palaceFile,palace)
writeFileSync(resolve(root,'wilds-journey/dist/reactor.glb'),await asGLB(reactorKit()))
writeFileSync(resolve(root,'wilds-journey/dist/sun-gallery.glb'),await asGLB(galleryKit()))
writeFileSync(resolve(root,'wilds-journey/dist/pit.glb'),await asGLB(garageKit()))
for(const [name,build] of Object.entries({conduit:arcKit,silk:silkKit,current:streamKit,vault:masonryKit})){
  const data=await asGLB(build())
  writeFileSync(resolve(root,'wilds-journey/dist/'+name+'.glb'),data)
  if(name==='vault')writeFileSync(resolve(root,'04-unfinished-world/dist/vault.glb'),data)
}
const folders=['wilds-journey/dist','04-unfinished-world/dist',...chapters.slice(1,5).filter(c=>c[0]!=='paper').map(c=>c[1]+'/public')]
for(const folder of folders){
  const dir=resolve(root,folder)
  for(const file of readdirSync(dir,{recursive:true}).sort()){
    const type=extname(file)
    // The legacy SP-01 is duplicated across the standalone environments.
    // Keep those originals local and omit it from the Tour manifest.
    if(!modelFile(file)||(folder.endsWith('/public')&&file==='car.glb'))continue
    const path=resolve(dir,file),source=readFileSync(path),hash=digest(source)
    let row=seen.get(hash)
    if(!row){
      const {data,codec,stride}=type==='.glb'?glb(source):binary(source)
      const name=digest(data)+type
      writeFileSync(resolve(out,name),data)
      row={name,codec,stride,source:source.length,bytes:data.length}
      seen.set(hash,row)
    }
    files[relative(root,path).replaceAll('\\','/')]={...row,mtime:statSync(path).mtimeMs}
  }
}
writeFileSync(resolve(out,'index.json'),JSON.stringify(files,null,2))
for(const ext of ['.glb','.bin']){
 const group=[...seen.values()].filter(r=>r.name.endsWith(ext))
 const sum=k=>group.reduce((a,b)=>a+b[k],0)
 console.log(ext,group.length,'distinct',sum('source'),'->',sum('bytes'),Object.keys(Object.groupBy(group,r=>r.codec)).map(k=>k+' '+group.filter(r=>r.codec===k).length))
}
