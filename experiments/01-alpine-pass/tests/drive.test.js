import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { createDrive, step, recover } from '../src/drive.js'
import { curvature, HALF_WIDTH, LENGTH } from '../src/course.js'

const gas = { throttle: 1 }
function run(d, input, seconds, fps = 60) {
  for (let i = 0; i < fps * seconds; i++) step(d, input, 1 / fps)
}

test('clock waits for throttle, automatic transmission shifts, brakes stop the car', () => {
  const d = createDrive()
  run(d, { steer: -1, brake: 1 }, 3)
  assert.deepEqual(d, createDrive())
  run(d, gas, 3.5)
  assert.ok(d.speed * 3.6 > 100)
  assert.equal(d.gear, 2)
  run(d, { ...gas, brake: 1 }, 4)
  assert.equal(d.speed, 0)
  assert.equal(d.gear, 1)
  assert.ok(Math.abs(d.elapsed - 7.5) < 1e-6)
})

test('right steer is positive, handbrake increases yaw and sheds speed', () => {
  const a = createDrive()
  run(a, gas, 3)
  const b = { ...a }
  run(a, { steer: 1 }, 0.5)
  run(b, { steer: 1, handbrake: true }, 0.5)
  assert.ok(a.offset > 0 && a.yaw > 0)
  assert.ok(b.speed < a.speed && b.slip > a.slip && b.yaw > a.yaw)
})

test('rubbing a rail costs one hit, recovery keeps progress and costs three seconds', () => {
  const d = createDrive()
  run(d, { ...gas, steer: -1 }, 4)
  assert.equal(d.hits, 1)
  assert.ok(d.offset >= -HALF_WIDTH + 1)
  assert.equal(d.penalty, 1.5)
  const { s, elapsed } = d
  recover(d)
  assert.equal(d.s, s)
  assert.equal(d.offset, 0)
  assert.equal(d.speed, 0)
  assert.equal(d.hits, 1)
  assert.equal(d.elapsed, elapsed + 3)
  assert.equal(d.penalty, 4.5)
})

test('during a slide, both ends stay inside the rails and opposite contacts count separately', () => {
  const d = createDrive()
  run(d, gas, 4)
  for (const steer of [-1, 1]) {
    for (let i = 0; i < 180; i++) {
      step(d, { ...gas, steer, handbrake: i > 35 && i < 70 }, 1 / 60)
      const halfSpan = 1.025 * Math.cos(d.yaw) + 2.3 * Math.abs(Math.sin(d.yaw))
      assert.ok(Math.abs(d.offset) + halfSpan <= HALF_WIDTH)
    }
    assert.equal(Math.sign(d.offset), steer)
  }
  assert.equal(d.hits, 2)
})

test('30, 60 and 120 Hz agree on full-throttle finish and time stays frozen', () => {
  const results = [30, 60, 120].map(fps => {
    const d = createDrive()
    run(d, gas, 240, fps)
    assert.ok(d.finished && d.s === LENGTH && d.hits > 0)
    const final = { ...d }
    recover(d)
    run(d, gas, 1)
    assert.deepEqual(d, final)
    return d.elapsed
  })
  assert.equal(new Set(results).size, 1)
})

test('a keyboard driver reacting six times per second can finish without hits', () => {
  const d = createDrive()
  for (let i = 0; i < 6 * 90 && !d.finished; i++) {
    const bend = curvature(d.s + 0.12 * d.speed)
    const correction = 0.5 * bend * d.speed ** 2 - 2.8 * d.offset - 0.65 * d.lateral
    const steer = Math.abs(correction) > 7 ? Math.sign(correction) : 0
    run(d, { ...gas, steer }, 1 / 6)
  }
  assert.equal(d.s, LENGTH)
  assert.equal(d.hits, 0)
  assert.ok(d.elapsed > 35 && d.elapsed < 55)
})

test('motor produces stereo, non-silent, bounded samples at common device rates', () => {
  const code = readFileSync(new URL('../public/engine-worklet.js', import.meta.url), 'utf8')
  for (const sampleRate of [44100, 48000]) {
    let motor
    vm.runInNewContext(code, {
      AudioWorkletProcessor: class { port = {} },
      sampleRate,
      registerProcessor(name, Processor) {
        assert.equal(name, 'dimension-motor')
        motor = new Processor()
      }
    })
    const pair = [new Float32Array(128), new Float32Array(128)]
    for (const rpm of [900, 4400, 8500]) {
      motor.port.onmessage({ data: { rpm, speed: rpm / 8500, power: 1, slip: 0.7, hit: rpm === 4400 } })
      for (let block = 0; block < 90; block++) {
        assert.ok(motor.process([], [pair]))
        for (const samples of pair) {
          assert.ok(samples.every(x => Math.abs(x) < 1))
          assert.ok(samples.some(x => Math.abs(x) > 0.01))
        }
        assert.notDeepEqual(pair[0], pair[1])
      }
    }
  }
})

import { frame, APPROACH, TUNNELS, passage, splits, halfWidth } from '../src/course.js'

test('Granite Ridge joins the original pass with a continuous grade and a metre of road per station',()=>{
  for(const s of [1278,2478]){
    const a=frame(s-.01),b=frame(s+.01)
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.02001)
    assert.ok(Math.abs(a.pitch-b.pitch)<.0001&&Math.abs(a.h-b.h)<.0001)
  }
  let distance=0
  for(let i=1;i<=LENGTH;i++){
    const a=frame(i-1),b=frame(i)
    distance+=Math.hypot(a.x-b.x,a.z-b.z)
    assert.ok(Math.abs(a.pitch)<.1)
  }
  assert.ok(Math.abs(distance-3000)<.001)
})
test('only the third bore leads to a powered crossing',()=>{
  assert.deepEqual(splits,[885,1878,3000])
  for(const [i,t] of TUNNELS.entries()){
    assert.equal(passage(t.start-1).tunnel,0)
    assert.equal(passage(t.start).tunnel,i+1)
    assert.equal(passage(t.end).tunnel,0)
    assert.equal(passage(t.end-1).power,i===2?1:0)
  }
  for(let s=0;s<2810;s++)assert.equal(passage(s).power,0)
  assert.equal(LENGTH,TUNNELS[2].end)
  assert.equal(passage(3120).power,0)
})
test('camera lookahead stays continuous and the finish freezes the car at Tunnel 03',()=>{
  const a=frame(APPROACH-.001,2.8),b=frame(APPROACH+.001,2.8)
  assert.ok(Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)<.0021)
  assert.ok(Math.abs(b.pitch-a.pitch)<.001)
  assert.ok(Math.abs(b.h-a.h)<.001)
  assert.ok(halfWidth(APPROACH)>=halfWidth(APPROACH-1))
  const d={...createDrive(),s:2999.9,speed:71,gear:6,offset:-2.5,elapsed:33}
  step(d,gas,1/60)
  assert.ok(d.finished&&d.s===3000)
  assert.equal(d.gear,6)
  assert.ok(Math.abs(d.speed-71)<.1&&Math.abs(d.offset+2.5)<.01)
  assert.equal(d.hits,0)
})
test('all cars have independently pivoted wheels and face down the road',()=>{
  for(const file of ['car','gt','porsche']){
    const bin=readFileSync(new URL('../public/'+file+'.glb',import.meta.url))
    const doc=JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12)))
    for(const end of ['FL','FR','RL','RR']){
      const [x,y,z]=doc.nodes.find(n=>n.name==='Wheel'+end).translation
      assert.ok(x*(end[1]==='R'?1:-1)>.65)
      assert.ok(y>.32&&y<.38)
      assert.ok(z*(end[0]==='R'?1:-1)>1)
    }
    assert.ok(doc.materials.some(m=>m.name==='Tail'))
  }
})

import {grid,raceStep} from '../src/race.js'
test('rivals follow separate lanes, slow down and reach the finish',()=>{
  const rivals=grid()
  let topSpeed=0,braked=false
  for(let i=0;i<7200;i++){
    raceStep(rivals,1/60)
    for(const car of rivals){
      assert.ok(Math.abs(car.offset)<halfWidth(car.s)-1.2)
      topSpeed=Math.max(topSpeed,car.speed)
      if(car.speed<topSpeed-15&&topSpeed>70)braked=true
    }
    assert.ok(rivals[1].offset-rivals[0].offset>2.4)
  }
  assert.ok(braked&&rivals.every(car=>car.s>=LENGTH))
})
