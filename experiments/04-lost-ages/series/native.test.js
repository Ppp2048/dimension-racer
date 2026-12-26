import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {ids,profile} from './dynamics.js'
const sand=existsSync(new URL('../src/desert.js',import.meta.url))
const native=await import(sand?'../src/desert.js':'../src/drive.js')
const start=sand?native.start:native.createDrive
const frame=(d,input)=>native.step(d,{throttle:0,steer:0,brake:0,...input},1/60)
const results=new Set()
for(const id of ids)test(id+' controls the route simulator',t=>{
  const old=globalThis.document
  t.after(()=>{globalThis.document=old})
  globalThis.document={body:{dataset:{vehicle:id}}}
  const d=start()
  for(let i=0;i<180;i++)frame(d,{throttle:1})
  // Three seconds flat out. A 1969 Mustang needs longer to find grip on sand.
  assert.ok(d.speed>(sand?5:8))
  assert.ok(d.rpm<=profile(id).redline)
  results.add(d.speed.toFixed(4))
  const v=d.speed
  for(let i=0;i<20;i++)frame(d,{brake:1})
  assert.ok(d.speed<v)
  for(let i=0;i<18;i++)frame(d,{steer:.5})
  assert.ok(d.steer>.1)
  if(sand)d.vs=d.speed=Math.max(18,d.speed)
  for(let i=0;i<18;i++)frame(d,{steer:.55,handbrake:true})
  assert.ok(d.slip>.1)
  for(let i=0;i<120;i++)frame(d,{})
  assert.ok(d.slip<.4)
  if(sand){
    Object.assign(d,{s:331,x:32,vs:30,h:0,speed:30})
  }else Object.assign(d,{offset:50,speed:30,lateral:4})
  const hits=d.hits
  for(let i=0;i<10;i++)frame(d,{})
  assert.ok(d.hits>hits)
  assert.ok(d.speed<30)
})
test('selected profiles produce distinct route speeds',()=>assert.ok(results.size>=6))
