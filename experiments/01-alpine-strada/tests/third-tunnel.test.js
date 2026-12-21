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

import {BufferGeometry,Float32BufferAttribute,Color,Vector4} from 'three'
import {vehiclePacket} from '../src/crossing-car.js'
test('the preload clones the selected paint, livery and geometry without detaching the live car',()=>{
  const g=new BufferGeometry()
  for(const [name,size] of [['position',3],['normal',3],['finish',2]]){
    g.setAttribute(name,new Float32BufferAttribute(new Array(size*3).fill(0),size))
  }
  g.setIndex([0,1,2])
  const car={data:{id:1,body:g,wheel:g,offset:.8,radius:.35,frontRadius:.33,rear:1.4,front:-1.2},
    params:{paintRGB:{value:new Color(.7,.2,.15)},coachFinish:{value:new Vector4(2,1,3,1)}}}
  const packet=structuredClone(vehiclePacket(car))
  assert.equal(packet.id,1)
  assert.deepEqual(packet.paint,[.7,.2,.15])
  assert.deepEqual(packet.design,[2,1,3,1])
  packet.body.position[0]=42
  assert.equal(g.attributes.position.getX(0),0)
  assert.equal(g.index.count,3)
})

test('exit carries a detached snapshot of the last rendered finish',async()=>{
  const {departureSurface}=await import('../src/crossing-car.js')
  const {Vector3,Vector4}=await import('three')
  const u={coatState:{value:new Vector4(.8,.3,.1,.7)},sillState:{value:new Vector3(.12,.23,.9)},
    tunnelHue:{value:new Vector3(1,.8,.6)},damp:{value:.7},under:{value:.35},lamps:{value:1},odometer:{value:7352}}
  const surface=departureSurface(u)
  u.coatState.value.x=0
  assert.deepEqual(surface,{coat:[.8,.3,.1,.7],sill:[.12,.23,.9],tunnelHue:[1,.8,.6],
    damp:.7,under:.35,lamps:1,odometer:7352})
})
