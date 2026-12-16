// Keep the native GLB for Blender interchange. Repack only the image buffer views for Three.js.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {encodeToKTX2} from 'ktx2-encoder'
import {PNG} from 'pngjs'
import jpeg from 'jpeg-js'
const file=p=>new URL(process.argv[2]+'/v2/'+p,import.meta.url)
const b=readFileSync(file('Exchange.glb'))
const end=20+b.readUInt32LE(12)
const j=JSON.parse(b.subarray(20,end))
const bin=b.subarray(end+8),views=j.bufferViews
const packed=new Map()
mkdirSync(file('../../cache/'),{recursive:true})
for(const [id,image] of j.images.entries()){
 const v=views[image.bufferView]
 const raw=bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)
 const src=image.name.replace(/[^a-zA-Z0-9_.-]/g,"_")
 const srgb=j.materials.some(m=>j.textures[m.pbrMetallicRoughness?.baseColorTexture?.index]?.source===id)
 const normal=/normal|ripple/i.test(src)
 const cache=file('../../cache/'+src+'-'+createHash('sha256').update(raw).digest('hex').slice(0,10)+'.ktx2')
 if(!existsSync(cache)){
  const result=await encodeToKTX2(raw,{
   imageDecoder:async bytes=>{
    const data=image.mimeType==='image/jpeg'?jpeg.decode(bytes,{useTArray:true}):PNG.sync.read(Buffer.from(bytes))
    return {width:data.width,height:data.height,data:new Uint8Array(data.data)}
   },generateMipmap:true,isUASTC:true,uastcLDRQualityLevel:0,needSupercompression:true,
   isNormalMap:normal,isSetKTX2SRGBTransferFunc:srgb,enableDebug:false
  })
  writeFileSync(cache,result)
 }
 const texture=readFileSync(cache)
 if(texture.readUInt32LE(40)<2)throw Error('missing mip chain '+src)
 console.log(src,texture.length)
 image.mimeType='image/ktx2'
 packed.set(image.bufferView,texture)
}
for(const t of j.textures){
 t.extensions={KHR_texture_basisu:{source:t.source}}
 delete t.source
}
j.extensionsUsed.push('KHR_texture_basisu')
j.extensionsRequired.push('KHR_texture_basisu')
// Explicit tint compensates for Blender MixRGB factors omitted during glTF export.
for(const m of j.materials){
 const p=m.pbrMetallicRoughness
 if(m.name==='Pearl stone')p.baseColorFactor=[1,.87,.69,1]
 if(m.name.startsWith('Crag '))p.baseColorFactor=[.26,.24,.43,1]
 if(m.name==='Midnight deck')p.baseColorFactor=[.17,.18,.41,1]
 if(m.name.startsWith('Sandstone'))p.baseColorFactor=[.79,.69,.49,1]
 if(/Basalt|Wet ledge/.test(m.name))p.baseColorFactor=[.38,.63,.59,1]
 if(/Forest litter|Moss/.test(m.name))p.baseColorFactor=[.44,1,.52,1]
 if(m.name.startsWith('Canopy'))p.baseColorFactor=[.56,.72,.5,1]
 if(m.name.startsWith('Foliage')){m.alphaMode='MASK';m.alphaCutoff=.45}
}
const parts=[]
let offset=0
for(const [i,v] of views.entries()){
 const x=v.extensions?.EXT_meshopt_compression??v
 if(x.buffer!==0)throw Error('unexpected buffer')
 const start=x.byteOffset||0
 const bytes=packed.get(i)??bin.subarray(start,start+x.byteLength)
 x.byteOffset=offset
 x.byteLength=bytes.length
 const pad=Buffer.alloc((4-bytes.length%4)%4)
 parts.push(bytes,pad);offset+=bytes.length+pad.length
}
j.buffers[0].byteLength=offset
const json=Buffer.from(JSON.stringify(j))
const chunk=Buffer.alloc(4*Math.ceil(json.length/4),32)
json.copy(chunk)
const header=Buffer.from(b.subarray(0,20))
header.writeUInt32LE(28+chunk.length+offset,8)
header.writeUInt32LE(chunk.length,12)
const length=Buffer.from(b.subarray(end,end+8))
length.writeUInt32LE(offset)
const out=Buffer.concat([header,chunk,length,...parts])
writeFileSync(file('Web.glb'),out)
console.log('Bytes',out.length)
