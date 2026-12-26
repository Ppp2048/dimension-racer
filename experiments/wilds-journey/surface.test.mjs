import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {coverageRanks} from './coverage.mjs'
import {looseSoil,tyreSpray} from './tyre-spray.mjs'
import {heading,roadPoint} from './work/env/route.js'
import {reach} from '../jolt-vehicle-integration/vehicle.ts'

test('fade ranks are deterministic, evenly populated and separated at low coverage',()=>{
 const a=coverageRanks(),bins=new Uint16Array(256)
 assert.deepEqual(a,coverageRanks())
 for(let i=0;i<a.length;i++){
   bins[a[i]]++
   if(a[i]<24){
     assert.ok(a[(i&~63)|((i+1)&63)]>=24)
     assert.ok(a[(i+64)%4096]>=24)
   }
 }
 assert.ok(bins.every(c=>c===16))
})
test('pavement, stone courts, bridge deck and both portals suppress tyre spray',()=>{
 for(const d of [0,90,405,520,614,760,1470,3090,3400]){
   for(const x of [-4,-.85,0,.85,4])assert.equal(looseSoil(d,x),0)
 }
 assert.ok(looseSoil(210,.85)>.7)
})
function fixture(){
 const pose={p:new T.Vector3(),q:new T.Quaternion()}
 const car={pose,speed:18,slip:0,wheels:[.71,.71,.71,.71],contact:4,steer:0}
 const spray=tyreSpray(new T.Scene(),{damp:{value:.94},rain:{value:0}})
 function step(d,dt=1/60,cut=false){
   roadPoint(d,0,.71,pose.p)
   car.yaw=Math.PI-heading(d)
   pose.q.setFromAxisAngle(new T.Vector3(0,1,0),car.yaw)
   spray.update(d,car,dt,cut)
   spray.publish()
 }
 return {spray,car,step}
}
test('no spray when stopped or airborne, only the grounded tyre emits and a reset clears both draws',()=>{
 const {spray,car,step}=fixture()
 car.speed=0
 for(let i=0;i<60;i++)step(210)
 car.speed=28;car.contact=0
 for(let i=0;i<60;i++)step(210)
 assert.deepEqual(spray.stats.emitted,[0,0,0,0])
 car.contact=1;car.wheels=[reach,.71,reach,reach]
 for(let i=0;i<60;i++)step(210+i*.2)
 const [r,l,fr,fl]=spray.stats.emitted
 assert.ok(l>30&&spray.stats.bounces>0)
 assert.equal(r+fr+fl,0)
 assert.ok(spray.grains.visible&&spray.plumes.visible)
 step(240,.016,true)
 assert.ok(!spray.grains.visible&&!spray.plumes.visible)
})
test('equivalent travel yields similar counts at 24 and 120 updates per second',()=>{
 function run(rate){
   const {spray,step}=fixture()
   for(let i=0;i<rate;i++)step(201+18*i/rate,1/rate)
   for(const mesh of [spray.grains,spray.plumes]){
     assert.ok(mesh.count>0&&mesh.count<=mesh.instanceMatrix.count)
     assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
   }
   return spray.stats.emitted
 }
 const slow=run(24),fast=run(120)
 assert.ok(slow.every((value,i)=>Math.abs(value-fast[i])<3))
})
