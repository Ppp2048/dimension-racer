import test from 'node:test'
import assert from 'node:assert/strict'
import { names,fixture } from './fixtures.ts'
import { variants,trial } from './trial.mjs'

const dry=new Map()
for(const name of names)test(name+' / fixed vs jittered 90 Hz, 30 FPS',async()=>{
  const f=fixture(name)
  for(const id of variants(f)){
    const {metrics:m}=await trial(f,id)
    const replay=await trial(f,id,true)
    assert.ok(replay.skips>0)
    assert.deepEqual(replay.metrics,m)
    assert.ok(m.ticks>0&&m.finalSpeed>=0&&Number.isFinite(m.rms))
    if(id==='A'||id==='B'){
      assert.ok(m.minUp>0&&m.minContact>0)
      assert.ok(m.minRay>0&&m.maxRay<=.82)
      assert.ok(replay.grip.mean>0&&replay.grip.peak<=1+1e-5)
      assert.equal(m.resets,Number(name==='wall'))
      if(name==='wall'){
        assert.ok(m.impact>1&&m.hitTick<480&&m.finalSpeed>0)
        assert.ok(m.recoveryYaw<m.peakYaw&&m.peakOffset<4.5)
      }else assert.ok(m.impact<=1) // Existing Drive.lastCrash criterion.
    }
    if(f.graph){
      assert.deepEqual(m.path.slice(0,9),['J2','J1',name==='fork'?'JX':'J8','J7','J6','J5','J4','J3','J2'])
      assert.equal(m.crossings.length,m.path.length-1)
    }
    if(m.brakeM!==undefined){
      const [a,b,c,d]=m.splits
      assert.ok(a<b&&b<c&&c>d&&m.brakeM>0)
      assert.equal(m.end,'stopped')
    }
    if(name==='pulse')assert.ok(m.peakLock>0&&m.peakYaw>0)
    if(f.radii){
      if(id==='C')assert.ok(m.end==='exit'||(m.end==='departed'&&m.peakOffset>=4.5))
      else assert.ok(m.end==='exit'&&m.minCorner>0&&m.peakOffset<4.5)
      assert.equal(m.wetTicks>0,name==='wet')
      if(name==='dry')dry.set(id,m)
      if(name==='wet'){
        const control=dry.get(id)??(await trial(fixture('dry'),id)).metrics
        assert.deepEqual(m.splits.slice(0,2),control.splits.slice(0,2))
        assert.equal(m.rms===control.rms,id==='A')
      }
    }
  }
})
