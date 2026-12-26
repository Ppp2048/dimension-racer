import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Boost,engines,EngineResponse} from './engines.mjs'
import {labels} from './chapters.mjs'

function sample(state,t,{rpm=3700,gas=.9,slip=0,rolling=1,speed=25,brake=0,cut=0,down=0}={}){
  const p=new Float32Array(103)
  p[0]=rpm;p[1]=p[2]=gas;p[3]=speed/65;p[4]=rolling;p[6]=slip;p[9]=cut;p[15]=.8
  p[16]=.7;p[17]=.55;p[82]=3;p[84]=down;p[85]=brake
  const prev=p.slice()
  state.update(p,t)
  assert.ok(p.every(Number.isFinite))
  for(let i=0;i<p.length;i++)if(i!==0&&i!==2&&i!==15)assert.equal(p[i],prev[i])
  return p[0]
}

const signatures=new Set()
for(const id of engines)test(id+' responds to powered slide, recovery, lift and downshift',()=>{
  const s=new EngineResponse(id)
  const steady=sample(s,0)
  // Sport marks brake while Space is held, even with power applied.
  const sliding=sample(s,.2,{slip:1,brake:1})
  assert.ok(sliding-steady>375)
  const caught=sample(s,.4)
  assert.ok(caught>steady&&caught<sliding)
  signatures.add([steady,sliding,caught].join('/'))
  sample(s,.42,{gas:0})
  assert.ok(s.overrun>0)
  assert.equal(sample(s,1.5),steady)
  assert.equal(s.overrun,0)
  assert.equal(sample(s,1.7,{slip:1,rolling:0}),steady)
  assert.equal(sample(s,1.9,{slip:1,speed:1}),steady)
  assert.equal(sample(s,2.1,{slip:1,gas:0,brake:1}),steady)
  assert.equal(sample(s,2.3,{slip:1,cut:1}),steady)
  assert.ok(sample(s,2.4,{gas:0,cut:1,down:1})>steady)
  const ceiling=sample(s,2.45,{rpm:7200})
  assert.equal(sample(s,2.6,{slip:1,rpm:7200}),ceiling)
  assert.ok(ceiling<=9500)
})
test('distinct signatures for every car',()=>{
  assert.equal(signatures.size,labels.length)
})
test('slide buildup and release are independent of frame cadence',()=>{
  for(const id of engines){
    const simulate=hz=>{
      const state=new EngineResponse(id)
      for(let i=0;i<=hz;i++)sample(state,i/hz,{slip:i<=hz/2?1:0})
      return state.rpm
    }
    assert.ok(Math.abs(simulate(30)-simulate(144))<.002)
  }
})

test('a short telemetry gap under power preserves a subsequent lift, without a delayed burst',()=>{
  for(const [gap,pedal,expected] of [[.381,1,true],[.58,1,true],[.58,0,false],[1,1,false]]){
    const valve=new Boost()
    for(let i=0;i<=60;i++)valve.update(i/60,1,.94,0)
    const t=1+gap
    assert.equal(valve.update(t,pedal,.745,0),0)
    valve.update(t+.023,.461,.745,0)
    assert.equal(valve.update(t+.05,.21,.745,0)>.65,expected)
    assert.equal(valve.update(t+.07,0,.745,0),0)
  }
})

for(const rate of [20,30,60,144]){
  test('pressure release only after powered lift at '+rate+' Hz',()=>{
    const valve=new Boost()
    let t=0
    function drive(pedal,rpm,shift=0){
      return valve.update(t+=1/rate,pedal,rpm,shift)
    }
    for(let i=0;i<rate;i++)assert.equal(drive(1,.12),0)
    assert.equal(drive(0,.12),0)
    for(let i=0;i<rate;i++)assert.equal(drive(.98,.83),0)
    assert.equal(drive(0,.79,1),0)
    assert.equal(drive(0,.71),0)
    for(let i=0;i<rate;i++)assert.equal(drive(1,.85),0)
    for(let i=0;i<Math.ceil(.1*rate);i++)assert.equal(drive(1,.77,.8),0)
    assert.ok(drive(0,.75)>.7)
    for(let i=0;i<rate;i++)assert.equal(drive(0,.77),0)
    for(let i=0;i<rate;i++)drive(1,.8)
    t+=1
    assert.equal(drive(0,.7),0)
  })
}
