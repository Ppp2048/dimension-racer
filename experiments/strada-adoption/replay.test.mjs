import test from 'node:test'
import assert from 'node:assert/strict'
import {FramePacer} from './pacing.ts'
import {deadZone} from './input.ts'
import {course} from '../jolt-vehicle-integration/track.ts'
import {Drive} from '../jolt-vehicle-integration/drive.ts'
import {create} from '../jolt-vehicle-integration/jolt.ts'
import {dt} from '../jolt-vehicle-integration/vehicle.ts'

test('Strada dead zone is symmetric and continuous',()=>{
  for(const sign of [-1,1]){
    assert.equal(Math.abs(deadZone(sign*.098)),0)
    assert.ok(Math.abs(deadZone(sign*.549)-sign*.5)<1e-9)
    assert.equal(deadZone(sign),sign)
  }
})

test('seed 2048, identical Jolt state on every tick through a fork and braking',async()=>{
  const track=course(2048,'living-wilds')
  const reference=[]
  for(const hz of [21,30,45,60,90,120,144])for(const rate of [null,0,30,60]){
    const d=new Drive(track,await create(track)),pacer=new FramePacer()
    let last=0,acc=0,skips=0,steps=0
    d.choose(0)
    try{
      for(let frame=1;d.tick<1800;frame++){
        const now=frame*1000/hz+Math.sin(frame*1.168)*.543
        acc+=Math.min(.1,(now-last)/1000);last=now
        const before=d.tick
        while(acc>=dt&&d.tick<1800){
          const t=d.tick
          d.step({gas:t<1560?1:-1,turn:t>=1440&&t<1456?.25:0,slide:t>=1446&&t<1453})
          acc-=dt
          const a=d.car,{p,q,velocity,spin}=a.pose
          const state=[...p.toArray(),...q.toArray(),...velocity.toArray(),...spin.toArray(),
            ...a.wheels,a.speed,a.slip,a.steer,a.contact,a.impact,d.lane.road.id,d.s,d.junctions]
          if(reference.length===t)reference.push(state)
          else assert.deepEqual(state,reference[t],hz+'Hz / '+rate+' tick '+t)
        }
        if(rate!==null&&!pacer.present(now,rate)){skips++;steps+=d.tick-before}
      }
      assert.ok(d.junctions>0)
      if(rate&&rate<hz)assert.ok(skips&&steps)
    }finally{d.car.engine.dispose()}
  }
})
