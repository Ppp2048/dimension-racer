import {readFileSync} from 'node:fs'
let total=0
const entries=JSON.parse(readFileSync('ledger.json'))
for(const [path,{dst}] of Object.entries(entries)){
 if(!/\.(png|webp)$/.test(path))continue
 const b=readFileSync('kit/'+dst)
 let w,h
 if(path.endsWith('png')){
   w=b.readUInt32BE(16);h=b.readUInt32BE(20)
 }else switch(b.toString('ascii',12,16)){
   case 'VP8X':w=1+b.readUIntLE(24,3);h=1+b.readUIntLE(27,3);break
   case 'VP8L':w=1+(b.readUInt32LE(21)&16383);h=1+((b.readUInt32LE(21)>>>14)&16383);break
   case 'VP8 ':w=b.readUInt16LE(26)&16383;h=b.readUInt16LE(28)&16383;break
   default:throw Error(path)
 }
 const size=[w,h]
 let bytes=0
 for(;;){
   bytes+=w*h*4
   if(w===1&&h===1)break
   w=Math.max(1,w>>1);h=Math.max(1,h>>1)
 }
 total+=bytes
 console.log(path,size.join('x'),bytes)
}
console.log('RGBA8 with full mip chains, MiB',total/1048576)
