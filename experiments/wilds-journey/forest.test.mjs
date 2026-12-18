import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {canopyCasters} from './canopy.mjs'
import {forestLife} from './forest-life.mjs'
import {CHUNK} from './work/env/route.js'
import {scatter,STRIDE} from './work/env/scatter.js'

function forest(){
 const grove=new Map()
 // Use the scatterer's actual tree records, without a Web Worker.
 function get(kind,k){
   assert.equal(kind,'grove')
   if(!grove.has(k)){
      const row=scatter(k),values=[]
      for(let j=0;j<row.length;j+=STRIDE)if(row[j+19]===17)values.push(...row.subarray(j,j+STRIDE))
      grove.set(k,Float32Array.from(values))
   }
   return grove.get(k)
 }
 return {sets:{17:{geometry:new T.PlaneGeometry()}},landscape:{grove,get},silhouettes:rows=>rows}
}

test('every Wilds shadow window fits its buffer and carries stable crown transforms',()=>{
 const nature=forest(),canopy=canopyCasters(nature,{})
 const {mesh}=canopy
 let previous
 for(let d=90;d<3090;d+=CHUNK){
   canopy.sync(d)
   const data=mesh.instanceMatrix.array.subarray(0,16*mesh.count)
   assert.ok(mesh.count>0&&mesh.count<=mesh.instanceMatrix.count)
   assert.ok(data.every(Number.isFinite))
   const k=Math.floor(d/CHUNK)
   const shared=previous?.subarray(nature.landscape.get('grove',k-3).length/STRIDE*16)
   if(shared)assert.deepEqual(data.subarray(0,shared.length),shared)
   previous=data.slice()
 }
})

test('bird, litter and plant positions survive a camera cut and retire outside the forest',()=>{
 const nature=forest()
 for(let k=1;k<5;k++)nature.landscape.get('grove',k)
 const scene=new T.Scene(),life=forestLife(scene,{},nature)
 function snapshot(){
   life.update(230)
   return life.objects.map(o=>{
     assert.ok(o.visible&&o.count>0&&o.count<=o.instanceMatrix.count,o.name)
     const data=o.geometry.getAttribute('seed').array.slice(0,4*o.count)
     assert.ok(data.every(Number.isFinite))
     return [o.name,data,o.instanceMatrix.array.slice(0,16*o.count)]
   })
 }
 const a=snapshot()
 assert.ok(a.some(([name])=>name==='Scarlet macaws'))
 assert.ok(a.some(([name])=>name==='Canopy litter'))
 life.update(3370)
 assert.ok(life.objects.every(o=>!o.visible&&o.count===0))
 assert.deepEqual(snapshot(),a)
})
