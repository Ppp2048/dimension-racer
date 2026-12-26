import test from 'node:test'
import assert from 'node:assert/strict'
import {Damage,condition,serviceTime,rupture} from './damage.ts'

const strike=(w,side,angle,speed=10)=>{
 for(let i=0;i<20;i++)w.tick(1/120,side,angle,1.6-i*.08,speed-i*.34,.4,34,true)
}
test('light rails ignore existing wear, new impacts and the repair key',()=>{
 const state=world=>condition({course:{start:{road:{id:world+'/road-0'}}}})
 const steel=state('celestial-divide'),light=state('glitched-reality')
 strike(steel,1,-.14)
 assert.equal(steel.pops,1)
 const paper=condition({course:{start:{road:{id:'glitched-reality/plate-0'}}}})
 paper.restore(steel.save())
 assert.deepEqual(paper.save(),steel.save())
 light.restore(steel.save())
 strike(light,1,-.14)
 light.repair()
 assert.equal(light.pops,0)
 assert.equal(light.revision,0)
 assert.equal(light.save(),undefined)
})
test('the Sphinx keeps the same car but restores wear only in the forest',()=>{
 const lane=id=>({road:{id}})
 const start=lane('lost-ages/road-0'),driver={course:{start},lane:start}
 const w=condition(driver),before=new Damage()
 strike(before,1,-.14)
 w.restore(before.save())
 for(const segment of [0,1850,3010]){
   driver.lane=lane('lost-ages/road-'+segment)
   strike(w,-1,.12)
   w.repair()
   assert.equal(w.save(),undefined)
   assert.equal(w.pops,0)
   assert.equal(w.revision,0)
 }
 driver.lane=lane('living-wilds/road-0')
 assert.equal(condition(driver),w)
 strike(w,1,-.14)
 assert.equal(w.pops,1)
 assert.ok(w.save())
 w.repair()
 assert.equal(w.save(),undefined)
})
test('localise strikes and latch one event per contact',()=>{
 for(const [side,angle,i] of [[-1,-.12,1],[1,.12,0],[1,-.14,2],[-1,.12,3]]){
   const w=new Damage()
   strike(w,side,angle)
   assert.equal(w.corner,i)
   assert.equal(w.pops,1)
   assert.ok(w.casing[i]>=rupture)
   const {body}=w.save()
   assert.equal(body.filter(v=>v>0).length,1)
   strike(w,side,angle)
   assert.deepEqual(w.body,body)
   const next=new Damage()
   next.restore(w.save())
   assert.deepEqual(next.save(),w.save())
   assert.equal(next.pops,0)
   next.repair()
   assert.equal(next.save(),undefined)
 }
})
test('require real contact and meaningful impact, then repair on simulation time',()=>{
 const w=new Damage()
 strike(w,1,.1,4)
 for(let i=0;i<200;i++){
   w.tick(1/120,1,.1,.2,20,0,70,true)
   w.tick(1/120,1,.1,.1,10,.5,23,false)
 }
 assert.equal(w.save(),undefined)
 strike(w,-1,.15,6)
 assert.ok(w.body[3]>0&&w.casing[3]<rupture)
 for(let i=0;i<(serviceTime+1)*120;i++)w.tick(1/120,0,0,4,0,0,0,true)
 assert.equal(w.save(),undefined)
})
test('a damaged casing deteriorates only on the ground and under motion',()=>{
 const w=new Damage()
 strike(w,1,.12,7)
 assert.equal(w.pops,0)
 for(let i=0;i<300;i++)w.tick(1/120,0,0,3,0,0,70,false)
 assert.equal(w.pops,0)
 for(let i=0;i<500;i++)w.tick(1/120,0,0,3,0,0,40,true)
 assert.equal(w.pops,1)
})
