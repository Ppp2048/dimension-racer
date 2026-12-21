import test from 'node:test'
import assert from 'node:assert/strict'
import {launchVelocity} from './arrival.ts'
import {buildPass} from '../strada-adoption/playable/pass/route.ts'
import {bindJourney} from './journey.ts'
import {create} from '../jolt-vehicle-integration/jolt.ts'
import {Drive} from '../jolt-vehicle-integration/drive.ts'

test('the mouth carries speed into the Jolt car along the new heading without spin',async()=>{
  const {road}=buildPass(false)
  bindJourney(road)
  const engine=await create(road)
  try{
    const d=new Drive(road,engine)
    const initial=d.car.pose.p.clone()
    for(const speed of [5,46.45,60,0]){
      launchVelocity(d.car,speed)
      assert.ok(Math.abs(speed-d.car.speed)<.01)
      assert.ok(d.car.pose.spin.length()<.001)
      assert.ok(d.car.pose.p.distanceTo(initial)<.001)
    }
    assert.throws(()=>launchVelocity(d.car,NaN),/speed/)
  }finally{engine.dispose()}
})
