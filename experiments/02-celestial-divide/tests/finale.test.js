import test from 'node:test'
import assert from 'node:assert/strict'
import {direct,START,HIT,RELEASE,END} from '../src/finale.js'
import {createDrive} from '../src/drive.js'
import {LENGTH} from '../src/course.js'
import {createZeus} from '../src/zeus.js'
import {Vector3} from 'three'

test('gate capture keeps forward momentum, recentres and finishes once after the strike',()=>{
  assert.ok(RELEASE<HIT&&HIT<END)
  for(const hz of [5,30,60,120])for(const speed of [2,44,83]){
    const d={...createDrive(),started:true,s:START+1,offset:-4,speed}
    for(let i=0;i<8*hz&&!d.finished;i++){
      const before=d.s
      direct(d,1/hz)
      assert.ok(d.s>before&&d.s<=LENGTH)
      assert.ok(d.speed>0&&d.speed<84)
      assert.ok(Math.abs(d.offset)<=4)
      if(d.finale.time>=RELEASE)assert.equal(Math.abs(d.offset),0)
      assert.equal(d.finished,d.finale.time===END)
    }
    assert.equal(d.s,LENGTH)
  }
})
test('palm draws behind the shoulders and releases forward',async()=>{
  const {hand,pose}=await createZeus()
  const position=(u,v)=>{pose(u,v);return hand.getWorldPosition(new Vector3())}
  const ready=position(0,0),brace=position(1,0),release=position(1,.61)
  assert.ok(brace.z<ready.z&&brace.y>ready.y)
  assert.ok(release.z>ready.z&&release.z>brace.z+.35)
  assert.ok(ready.distanceTo(position(0,0))<.0001)
})
