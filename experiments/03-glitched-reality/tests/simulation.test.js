import test from 'node:test'
import assert from 'node:assert/strict'
import {createDrive,step,recover} from '../src/drive.js'
import {frame,ROAD,LENGTH,stops,splits,CAPTURE} from '../src/course.js'
import {localTime} from '../src/fracture.js'
import {grid,raceStep} from '../src/race.js'
test('survey legs and all junctions remain continuous at one metre',()=>{
  for(let s=1;s<ROAD;s++){
    const a=frame(s-1),b=frame(s)
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)-1)<.015,'metre '+s)
    assert.ok(Math.cos(b.h-a.h)>.975)
  }
  assert.equal(splits.length,6)
  assert.ok(stops.every(([s],i)=>i===0||s>stops[i-1][0]))
  assert.equal(splits.at(-1),LENGTH)
})
test('the clock freezes and reverses while the driver retains control',()=>{
  assert.equal(localTime(8),localTime(7.5))
  assert.ok(localTime(8.7)<localTime(8.4))
  assert.equal(localTime(8.9,true),8.9)
  const d=createDrive()
  step(d,{},1)
  assert.equal(d.elapsed,0)
  for(let i=0;i<540;i++)step(d,{throttle:1},1/60)
  const before=d.elapsed
  step(d,{steer:1},1/60)
  assert.ok(d.steer>0&&d.elapsed>before)
})
test('the final pull overcomes braking, steering and recovery',()=>{
  const d=Object.assign(createDrive(),{s:CAPTURE,offset:3,started:true})
  for(let i=0;i<900&&!d.finished;i++){
    if(i===60)recover(d)
    step(d,{brake:1,steer:1,handbrake:true},1/60)
  }
  assert.equal(d.s,LENGTH)
  assert.ok(Math.abs(d.offset)<.01)
  assert.equal(d.penalty,3)
})
test('race and free drive reach the endpoint without skipping sectors',()=>{
  const rivals=grid()
  for(const hz of [30,60,120]){
    const d=createDrive()
    let sector=0
    for(let i=0;i<hz*180&&!d.finished;i++){
      step(d,{throttle:1},1/hz)
      if(d.s>=splits[sector])sector++
      if(hz===30)raceStep(rivals,1/hz)
    }
    assert.equal(sector,6)
    assert.equal(d.s,LENGTH)
    assert.ok(Number.isFinite(d.elapsed))
    const t=d.elapsed
    step(d,{throttle:1},.2)
    assert.equal(d.elapsed,t)
  }
  for(let i=0;i<3000;i++)raceStep(rivals,1/30)
  assert.ok(rivals.every(r=>r.s>=LENGTH))
})
test('time slips and folds are distinct and respect the capture and accessibility gates',async()=>{
  const {distortion}=await import('../src/fracture.js')
  assert.equal(distortion(2.8,false,0).fold,1)
  assert.equal(distortion(8.1,false,0).slip,1)
  for(let t=0;t<20;t+=.03){
    for(const state of [distortion(t,true,0),distortion(t,false,1)]){
      assert.equal(state.fold,0)
      assert.equal(state.slip,0)
    }
  }
})
test('3 km route offers room to drift and 2 s warning at maximum speed',async()=>{
  const {falls,warning,strike}=await import('../src/encounters.js')
  const {halfWidth}=await import('../src/course.js')
  assert.ok(Math.abs(LENGTH-3000)<2)
  for(const event of falls){
    const {s,side}=event
    assert.ok(halfWidth(s)>12)
    assert.equal(warning(s-2*83),event)
    assert.equal(strike(s-.4,s+.2,0),event)
    assert.equal(strike(s-.4,s+.2,4*side),undefined)
    const d={...createDrive(),s:s-170,speed:80,gear:6,started:true}
    for(let i=0;d.s<s+1&&i<300;i++)
      step(d,{throttle:1,steer:side*d.offset<4.6?side:0,handbrake:i<20},1/60)
    assert.ok(d.s>s)
    assert.equal(d.impacts,0)
    const hit={...createDrive(),s:s-1,speed:55,started:true}
    step(hit,{throttle:1},.15)
    assert.equal(hit.impacts,1)
    assert.equal(hit.penalty,2)
    assert.ok(hit.speed<35)
  }
})
