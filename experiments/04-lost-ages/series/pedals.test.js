import test from 'node:test'
import assert from 'node:assert/strict'
import {alpinePedals,backUp,onePedal} from './pedals.js'
import {roadStep} from './road-car.js'

const straight={surface:'celestial',bend:0,curve:()=>0}
const off={throttle:0,brake:0,steer:0,hand:0}
function run(d,input,seconds){for(let i=0;i<seconds*120;i++)roadStep(d,{...off,...input},1/120,straight);return d}
test('the brake stops the car and never backs it up',()=>{
  const d={speed:20,lateral:0,yaw:0,gear:3}
  run(d,{brake:1},6)
  assert.equal(d.speed,0)
})
test('reverse brakes a rolling car, then backs it up at a crawl',()=>{
  const d={speed:20,lateral:0,yaw:0,gear:3}
  run(d,{reverse:true},1)
  assert.ok(d.speed>=0&&d.speed<20)
  run(d,{reverse:true},9)
  assert.ok(d.speed<-4&&d.speed>=-9,String(d.speed))
  assert.equal(d.gear,'R')
  run(d,{brake:1},3)
  assert.equal(d.speed,0)
  run(d,{throttle:1},3)
  assert.ok(d.speed>8&&d.gear>0,String(d.speed))
})
test('steering right while backing up swings the nose left',()=>{
  const d={speed:0,lateral:0,yaw:0,gear:1}
  run(d,{reverse:true,steer:1},1.5)
  assert.ok(d.yaw<-.02,String(d.yaw))
})
test('one signed pedal holds at rest and only reverses on request',()=>{
  const stop={gas:-1,turn:0,slide:false}
  assert.equal(onePedal(stop,20,false).gas,-1)
  assert.deepEqual([onePedal(stop,0,false).gas,onePedal(stop,0,false).slide],[0,true])
  assert.equal(onePedal(stop,-3,false).gas,1)
  assert.equal(onePedal({gas:0,turn:0},0,true).gas,-1)
  assert.equal(onePedal({gas:1,turn:0},0,true).gas,1)
})
test('the Alpine brake no longer turns into reverse, except with a manual gearbox',()=>{
  const car={manual:false,reverseHold:.38,gear:1,vel:0}
  assert.equal(alpinePedals({throttle:0,brake:1},car,false).brake,1)
  assert.equal(car.reverseHold,0)
  assert.equal(alpinePedals({throttle:0,brake:0},{...car},true).brake,1)
  assert.equal(alpinePedals({throttle:0,brake:1},{...car,gear:-1,vel:-3},false).brake,0)
  const manual={...car,manual:true,reverseHold:.38}
  alpinePedals({throttle:0,brake:1},manual,false)
  assert.equal(manual.reverseHold,.38)
})
test('a car left alone rolls to rest',()=>{
  let v=-2;for(let i=0;i<300;i++)v=backUp(v,{},1/120)
  assert.ok(v===0||v>-.01)
})
