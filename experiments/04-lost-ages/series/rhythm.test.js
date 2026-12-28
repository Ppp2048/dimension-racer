import test from 'node:test'
import assert from 'node:assert/strict'
import {beat,keepBeat} from './rhythm.js'
// A screen of hz, and a world whose frames cost ms. A frame that is not ready waits for the next refresh.
function show(b,hz,cost,seconds,t=1000){
  const step=1000/hz,drawn=[];const end=t+seconds*1000
  while(t<end){const draw=b.tick(t);if(draw)drawn.push(t);const c=draw?cost(drawn.length):.2;t+=Math.max(1,Math.ceil(c/step-1e-6))*step}
  const g=drawn.slice(1).map((x,i)=>x-drawn[i]).slice(-200);return {fps:1000*g.length/g.reduce((a,b)=>a+b),spread:Math.max(...g)-Math.min(...g)}
}
test('a fast computer keeps 120',()=>{const r=show(beat(),120,()=>5,8);assert.ok(r.fps>118,JSON.stringify(r))})
test('a world too heavy for 120 settles on an even 60',()=>{const r=show(beat(),120,n=>n%2?7:11,12);assert.ok(Math.abs(r.fps-60)<1&&r.spread<1,JSON.stringify(r))})
test('60, 75 and 100 Hz screens show every refresh',()=>{for(const hz of [60,75,100]){const r=show(beat(true),hz,()=>5,6);assert.ok(Math.abs(r.fps-hz)<1,hz+' '+JSON.stringify(r))}})
test('144 and 240 Hz settle on an even beat of at least 60',()=>{for(const hz of [144,165,240]){const r=show(beat(true),hz,()=>5,6);assert.ok(r.fps>=60&&r.spread<1,hz+' '+JSON.stringify(r))}})
test('a loading gap is not held against the computer',()=>{const b=beat();show(b,120,n=>n%100===0?900:4,8);assert.equal(b.slow,false)})
test('loops keep their order, can be cancelled, and one that fails does not stop the others',()=>{
  const jobs=[],errors=[],page={requestAnimationFrame:f=>{jobs.push(f);return jobs.length}},seen=[];globalThis.reportError=e=>errors.push(e.message)
  keepBeat(page,()=>true);const run=t=>jobs.splice(0).forEach(f=>f(t))
  page.requestAnimationFrame(()=>{seen.push('a');page.requestAnimationFrame(()=>seen.push('later'))});const no=page.requestAnimationFrame(()=>seen.push('no'));page.requestAnimationFrame(()=>{throw new Error('x')});page.requestAnimationFrame(()=>seen.push('b'));page.cancelAnimationFrame(no)
  assert.equal(jobs.length,1);run(1);assert.deepEqual(seen,['a','b']);assert.deepEqual(errors,['x']);run(20);assert.deepEqual(seen,['a','b','later'])
})
