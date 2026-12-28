import test from 'node:test'
import assert from 'node:assert/strict'
import {keeper,lowest,steps} from './steady.js'
const run=(k,s,cost,t0)=>{let t=t0;const end=t0+s*1000;while(t<end){t+=cost(k.scale);k.frame(t)}return t}
test('a busy graphics chip lowers the size and it grows back afterwards',()=>{const k=keeper();let t=run(k,6,()=>16.7,1)
  assert.equal(k.scale,1);t=run(k,8,s=>Math.max(16.7,34*s*s),t);assert.ok(k.scale<.8,''+k.scale);t=run(k,40,()=>16.7,t);assert.equal(k.scale,1)})
test('a capped browser keeps its full size',()=>{const k=keeper();let low=0,n=0;let t=1;while(t<60000){t+=33.3;k.frame(t);n++;low+=k.scale<1}assert.ok(low/n<.08);assert.ok(k.level<=1)})
test('one long loading gap changes nothing',()=>{const k=keeper();let t=run(k,3,()=>16.7,1);k.frame(t+900);run(k,3,()=>16.7,t+900);assert.equal(k.scale,1)})
test('a weak computer gets there in seconds, and a small screen keeps a readable picture',()=>{const k=keeper(0,()=>lowest(2.9e6));let t=1,n=0;while(t<4000){t+=Math.max(16.7,95*k.scale**2);k.frame(t);n++}assert.ok(k.scale<=.46,''+k.scale);assert.equal(steps[lowest(1366*768)],.54);assert.equal(steps[lowest(2.9e6)],.4)})
test('starting small costs a fast computer only a moment',()=>{const k=keeper(5,()=>6);run(k,75,()=>16.7,1);assert.equal(k.scale,1)})
