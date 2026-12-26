import test from 'node:test'
import assert from 'node:assert/strict'
import {Chain,HOLD,crashed} from './skills.js'
import {add,boardCount,clean,floorOf,found,levelOf,slides,slideStars,stars,starsFor,STARS,targets} from './journal.js'
test('Different skills raise the multiplier, repeats do not',()=>{
 const c=new Chain()
 c.add('DRIFT',100);c.add('DRIFT',100);c.add('BOOST',200)
 assert.equal(c.multiplier,2)
 assert.equal(c.step(HOLD/2),0)
 assert.equal(c.step(HOLD),800)
 assert.equal(c.score,0)
 assert.equal(c.step(1),0)
})
test('A crash ends a chain, braking does not',()=>{
 assert.ok(crashed(60,20,1/60))
 for(const dt of [1/120,1/60,1/30])assert.ok(!crashed(60,60-16*dt,dt))
})
test('The journal keeps the best trap speed and only adds experience',()=>{
 let b=add(clean(),{xp:900,trap:'alpine0',speed:210})
 b=add(b,{xp:-500,trap:'alpine0',speed:150})
 assert.deepEqual(b,{xp:900,traps:{alpine0:210},drifts:{},boards:{}})
})
test('Unknown or damaged journal data is ignored',()=>{
 assert.deepEqual(clean({xp:'x',traps:{moon0:300,alpine9:300,glitch1:'fast'}}),{xp:0,traps:{},drifts:{},boards:{}})
 assert.deepEqual(clean(null),{xp:0,traps:{},drifts:{},boards:{}})
 assert.deepEqual(add(clean(),{trap:'__proto__',speed:90}).traps,{})
})
test('Star targets rise and levels follow their floors',()=>{
 for(const [id,t] of Object.entries(targets)){
  assert.ok(t[0]<t[1]&&t[1]<t[2]);assert.equal(starsFor(id,t[1]),2)
 }
 for(let n=1;n<30;n++)assert.equal(levelOf(floorOf(n)),n)
})
test('Drift records keep the best run and count towards the stars',()=>{
 let b=add(clean(),{xp:500,drift:'wilds1',score:slides.wilds[1]})
 b=add(b,{drift:'wilds1',score:5})
 b=add(b,{drift:'moon0',score:900})
 assert.deepEqual(b.drifts,{wilds1:slides.wilds[1]})
 assert.equal(stars('wilds',b),2)
 for(const [id,t] of Object.entries(slides)){
  assert.ok(t[0]<t[1]&&t[1]<t[2]);assert.equal(slideStars(id,t[2]),3)
 }
 assert.equal(STARS,12)
})
test('Each board counts once and survives an older journal',()=>{
 let b=clean({xp:40,traps:{paper0:200}})
 for(const n of [0,3,3,9,-1,1.5])b=add(b,{world:'paper',board:n})
 b=add(b,{world:'moon',board:0})
 assert.equal(boardCount('paper',b),2)
 assert.ok(found('paper',3,b)&&!found('paper',1,b))
 assert.deepEqual(b.boards,{paper:9})
 assert.deepEqual(clean({boards:{paper:1e6,wilds:'x',desert:-4}}).boards,{})
})
