import test from 'node:test'
import assert from 'node:assert/strict'
import {tunnelStep} from '../src/third-tunnel.js'
import {tunnels} from '../src/route.js'

test('only a forward passage out of the third bore activates the link',()=>{
  const drive=(d,overrides={})=>({mode:'drive',d,vel:49,...overrides})
  assert.deepEqual(tunnels[2],[7112,7352])
  for(const [,exit] of tunnels){
    assert.equal(tunnelStep(drive(exit+.2),exit-.3).enter,exit===7352)
  }
  assert.ok(tunnelStep(drive(7352),7351.99).enter)
  assert.equal(tunnelStep(drive(7352),7352).enter,false)
  assert.equal(tunnelStep(drive(7353),0).enter,false)
  assert.equal(tunnelStep(drive(7351,{vel:-1}),7353).enter,false)
  assert.equal(tunnelStep(drive(0),0).prepare,false)
  assert.ok(tunnelStep(drive(6000),5999).prepare)
  assert.ok(tunnelStep(drive(7200),7199).illuminate)
  for(const overrides of [{mode:'race'},{mode:'trial'},{pair:{}},{wrecked:true}]){
    assert.equal(tunnelStep(drive(7352,overrides),7351).enter,false)
    assert.equal(tunnelStep(drive(7200,overrides),7199).illuminate,false)
  }
})
