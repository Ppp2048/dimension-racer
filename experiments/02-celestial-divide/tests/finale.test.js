import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {approach,fallback,complete,START,MATCH_POINT,LEAD,CUT,CRASH,PORTAL,THROW} from '../src/finale.js'
import {createDrive} from '../src/drive.js'
import {LENGTH} from '../src/course.js'

test('the supplied Last Gate master and its editorial cues stay together',()=>{
  const clip=readFileSync(new URL('../public/last-gate.mp4',import.meta.url))
  assert.equal(createHash('sha256').update(clip).digest('hex'),'0d480011d7abf16e9f18ba153b64eb1987faf987edb9af4b2b572f799d6a5e1a')
  assert.ok(THROW<CRASH&&CRASH<PORTAL&&PORTAL<CUT&&CUT<37)
})

test('Tour holds one pose during playback and hands forward velocity to the landing',()=>{
  assert.equal(START,LENGTH-158)
  for(const hz of [5,30,60,120])for(const speed of [0,2,43,83]){
    const d={...createDrive(),s:START+4,started:true,speed,offset:-4,yaw:.37,steer:-1}
    while(d.finale?.phase!=='clip'){
      const before=d.s
      approach(d,1/hz)
      assert.ok(d.s>=before&&d.s<LENGTH)
      assert.ok(d.elapsed<=LEAD+.0001)
    }
    assert.ok(Math.abs(d.s-MATCH_POINT)<1e-6)
    assert.ok(Math.abs(d.speed-34)<1e-6)
    assert.equal(Math.abs(d.offset),0)
    assert.equal(Math.abs(d.yaw),0)
    const pose=structuredClone(d)
    approach(d,43)
    assert.deepEqual(d,pose)
    complete(d)
    assert.ok(d.finished&&d.speed>0&&d.s===LENGTH)
    for(const struck of [false,true]){
      const fail=structuredClone(pose)
      Object.assign(fail.finale,{phase:'fallback',struck,exit:0})
      for(let i=0;i<hz*3&&!fail.finished;i++){
        const before=fail.s
        fallback(fail,1/hz)
        assert.ok(fail.s>=before&&fail.s<=LENGTH)
      }
      assert.ok(fail.finished&&fail.s===LENGTH)
    }
  }
})
