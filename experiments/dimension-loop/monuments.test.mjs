import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {vista} from './monuments.ts'

function sample(world,s,{index=0,limited=false,rear=false,enabled=false}={}){
 const camera=new PerspectiveCamera(54,16/9,.1,1300)
 const p=new Vector3(4,2,7)
 camera.position.copy(p);camera.position.z+=6
 vista(camera,{index,look:{rear,enabled}},p,world,s,limited)
 assert.ok(Math.abs(camera.position.distanceTo(p)-6)<1e-6)
 assert.deepEqual(p.toArray(),[4,2,7])
 return camera.fov
}
test('cinematic windows open on landmarks and respect the selected view',()=>{
 for(const [chapter,s] of [['valdora',560],['celestial',766],['paper',3550],['ages',2790]]){
   assert.ok(sample(chapter,s)>54)
   for(const options of [{limited:true},{index:4},{index:2},{enabled:true},{rear:true}])
     assert.equal(sample(chapter,s,options),54)
 }
 for(const chapter of ['glitched','wilds']){
   for(let s=0;s<3900;s+=23)assert.equal(sample(chapter,s),54)
 }
 assert.equal(sample('paper',3839),54)
 assert.equal(sample('ages',14),54)
})
