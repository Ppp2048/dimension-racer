import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dynamics,ids,profile,surfaces} from './dynamics.js'

for(const id of ids)for(const surface of Object.keys(surfaces)){
  test(id+' / '+surface,()=>{
    const d=dynamics(id,surface),s=d.state
    function run(frames,input){
      for(let i=0;i<frames;i++){
        d.step(1/60,input)
        assert.ok(Math.abs(s.loads.reduce((a,b)=>a+b)-profile(id).mass*9.81)<1e-6)
        assert.ok(s.loads.every(n=>n>0))
      }
    }
    run(300,{throttle:1})
    assert.ok(s.speed>8&&s.pitch>0)
    const v=s.speed
    run(18,{brake:1})
    assert.ok(s.speed<v&&s.pitch<0)
    run(15,{steer:.5})
    assert.ok(s.yaw>0&&s.x>0&&s.roll<0)
    run(24,{steer:.75,handbrake:true})
    const peak=s.slip
    assert.ok(peak>.1)
    run(120,{})
    assert.ok(s.slip<peak*.4)
    s.speed=25;s.lateral=0;s.yaw=0
    assert.equal(d.impact(0,1),0)
    assert.ok(d.impact(.6,-.8)>0)
    assert.ok(s.speed<25&&s.lateral>0&&s.damage>0)
    assert.ok(Math.hypot(s.speed,s.lateral)<25)
    run(300,{brake:1})
    assert.ok(s.speed<.01)
  })
}
