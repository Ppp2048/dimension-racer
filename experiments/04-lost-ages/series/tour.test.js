import test from 'node:test'
import assert from 'node:assert/strict'
import {Burst,SHOT,THRUST,headroom} from './tour.js'
import {straights} from './strips.js'
for(const hz of [30,60,120])test('One strip gives a fixed burst at '+hz+' Hz',()=>{
 const b=new Burst(),dt=1/hz
 assert.equal(b.step(24,1,0,dt),0)
 b.fire()
 let delta=0
 for(let i=0;i<hz*3;i++)delta+=b.step(24,1,0,dt)*dt
 assert.ok(Math.abs(delta-SHOT*THRUST)<1e-6)
 assert.equal(b.left,0)
})
test('Braking, coasting and reversing cut the thrust',()=>{
 for(const [speed,gas,brake] of [[24,1,1],[24,1,true],[24,0,0],[-8,1,0],[0,1,0]]){
   const b=new Burst()
   b.fire()
   assert.equal(b.step(speed,gas,brake,1/60),0)
 }
})
test('A released pedal that never quite reaches zero does not block the burst',()=>{
 const b=new Burst()
 b.fire()
 assert.ok(b.step(24,1,1e-112,1/60)>0)
})
test('No strip sits on the run-up to a jump',()=>{
 const height=s=>Math.max(0,3-Math.abs(s-1500)*.026)
 const spots=straights(100,3000,()=>0,{every:500,height})
 assert.ok(spots.length>=3)
 for(const s of spots)assert.ok(s>1510||s<1205,'strip at '+s)
})
test('Strips avoid bends and stay inside the route',()=>{
 const bend=s=>s>900&&s<1500?.05:Math.abs(s-300)<60?.03:0
 const spots=straights(100,2100,bend,{every:500})
 assert.ok(spots.length>=2)
 for(const s of spots){
   assert.ok(s>100&&s<2100)
   for(let d=0;d<=130;d+=10)assert.ok(bend(Math.min(2100,s+d))<.012)
 }
})
test('The boost eases off before the paper bends run out of grip',()=>{
 assert.equal(headroom('paper',40),1)
 assert.ok(headroom('paper',58)<.3)
 assert.equal(headroom('alpine',70),1)
 for(const v of [0,60,90,200])assert.ok(headroom('paper',v)>0)
})
