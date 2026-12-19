import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Raycaster,Vector3} from 'three'
import {END,stages,start,step,vortex,whirlwinds} from '../src/desert.js'

test('a 3 km open crossing and all resets can reach the mouth at different time steps',()=>{
  assert.equal(END,3000)
  for(const hz of [30,60,120])for(const [s] of stages){
    const d=start(s)
    for(let i=0;i<80*hz&&!d.finished;i++)step(d,{throttle:1},1/hz)
    assert.equal(d.finished,true,s+' at '+hz)
    assert.equal(d.hits,0)
    assert.equal(d.s,END)
  }
})
test('sliding increases rear slip and does not snap the vehicle to a line',()=>{
  const run=handbrake=>{
    const d=start(610)
    d.speed=d.vs=34
    for(let i=0;i<45;i++)step(d,{steer:1,throttle:true,handbrake},1/60)
    return d
  }
  assert.ok(run(true).slip>run(false).slip)
  assert.ok(Math.abs(run(false).x)>1)
})
test('moving funnel exerts a force',()=>{
  assert.equal(whirlwinds.length,14)
  const v=vortex(2,0),d=start(v.s-7)
  d.x=v.x
  step(d,{},.09)
  assert.ok(d.storm>.5&&d.vx>0)
})
test('missing the entrance blocks forward travel and allows reversing',()=>{
  const d=start(END-22)
  d.x=11;d.vs=d.speed=35
  step(d,{throttle:true},.2)
  assert.ok(d.s<=END-19&&!d.finished&&d.hits)
  step(d,{brake:true},.45)
  assert.ok(d.vs<0)
})
test('exported gate clears the driving envelope and includes an inner chamber',async()=>{
  const b=readFileSync('public/monuments.glb')
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  scene.updateMatrixWorld()
  const gate=scene.getObjectByName('Gate')
  assert.ok(gate&&scene.getObjectByName('Sphinx')&&scene.getObjectByName('Pharaoh'))
  for(let x=-6.5;x<=6.5;x+=.5)for(const y of [.6,1.4,2.1]){
    const ray=new Raycaster(new Vector3(x,y,24),new Vector3(0,0,-1),0,32)
    assert.equal(ray.intersectObject(gate,true).length,0)
  }
})
