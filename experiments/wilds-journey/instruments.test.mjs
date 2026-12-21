import test from 'node:test'
import assert from 'node:assert/strict'
import {survey,roadProjection} from './instruments.js'
import {buildPass} from '../strada-adoption/playable/pass/route.ts'
import {bindJourney} from './journey.ts'

test('the radar and map cover the full course at one metre intervals',()=>{
  const {road}=buildPass(false)
  bindJourney(road)
  const {points,starts}=survey(road)
  assert.equal(points.length,3901)
  assert.equal(starts.get(road.lanes[1]),90)
  assert.equal(starts.get(road.lanes.at(-1)),3090)
  for(const [i,p] of points.entries()){
    assert.equal(i,p.s)
    if(i)assert.ok(Math.hypot(p.x-points[i-1].x,p.z-points[i-1].z)<1.02)
  }
})

test('forward is up and local right stays right at every heading',()=>{
  for(const yaw of [0,Math.PI/2,Math.PI,-1.45]){
    const f=roadProjection(yaw,Math.sin(yaw),Math.cos(yaw))
    const r=roadProjection(yaw,-Math.cos(yaw),Math.sin(yaw))
    assert.ok(Math.abs(f.y+1)<1e-6&&Math.abs(r.x-1)<1e-6)
  }
})
