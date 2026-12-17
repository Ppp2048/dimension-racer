import {buildPass} from '../strada-adoption/playable/pass/route.ts'
import {chart,bindRegion} from './world.ts'
import {gunzipSync,gzipSync} from 'node:zlib'
import fs from 'node:fs'

const pass=buildPass()
bindRegion(pass.road)
export const path=chart(pass.road)
export const chartModule=`export const key=${JSON.stringify(path.key)},edges=${JSON.stringify(path.edges)}
export function chunkId(i){
  const owners=edges.filter(e=>e.end>80*i&&e.start<80*(i+1)).map(e=>e.id)
  return key+'/'+(owners.join('+')||'apron')+'/'+i
}
export const rows=${JSON.stringify(pass.rows.map(({p,a,g,k,b})=>[p.x,p.y,p.z,a,g,k,b]))}`

// Keep all original material slots, normal packing and LOD indices. Select only the matching structure.
export function span(input,bore){
 const bytes=input[0]===31?gunzipSync(input):input
 const list=[Buffer.from(bytes.subarray(0,8))]
 let pos=8
 const u32=p=>bytes.readUInt32LE(pos+p),u16=p=>bytes.readUInt16LE(pos+p)
 for(let i=0;i<bytes.readUInt32LE(4);i++){
   const length=bore?20+12*u16(12)+14*u32(4)+2*u32(8):60+12*u32(52)+10*u32(44)+2*u32(48)
   const next=pos+Math.ceil(length/4)*4
   if(bore?u16(0)===1472:bytes.readFloatLE(pos)===2896){
     const block=Buffer.from(bytes.subarray(pos,next))
     if(bore){block.writeUInt16LE(1210);block.writeUInt16LE(1380,2)}
     else{block.writeFloatLE(520);block.writeFloatLE(760,4)}
     list.push(block)
   }
   pos=next
 }
 if(pos!==bytes.length||list.length<2)throw Error('Unexpected structure format')
 list[0].writeUInt32LE(list.length-1,4)
 return gzipSync(Buffer.concat(list))
}

// Survey original world coordinates once at build time. No upstream route runs in the game.
export async function originalBridge(source){
 fs.writeFileSync('work/original.mjs',source)
 const old=await import('./work/original.mjs')
 const frames=[]
 for(let d=2800;d<=3224;d++){
   const {x,y,z}=old.roadPoint(d)
   frames.push([x,y,z,old.heading(d),old.bank(d)])
 }
 return 'export const frames='+JSON.stringify(frames)
}
