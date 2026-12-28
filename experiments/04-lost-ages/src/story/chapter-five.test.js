import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {CLEARED,CRUISE,DEEP,FRIEND,FROM,GIVE,HELMET,HUNT,MOUTH,OVER,PARK,PARKED,RACE,REST,STOP,WALL,ahead,buried,checkpoint,checkpoints,front,limit,lines,names,voice,width} from './lines.js'

test('every scene is in order and every spoken line has a voice',()=>{
  const order=[FROM,STOP,HELMET.s,DEEP,REST,HUNT,voice[0].s,voice.at(-1).s,RACE,GIVE.from,GIVE.to,FRIEND,PARK,WALL,MOUTH,OVER]
  order.forEach((s,i)=>i&&assert.ok(s>order[i-1],s+' is out of order'))
  const takes=readdirSync(new URL('voices/',import.meta.url)).filter(f=>f.endsWith('.mp3')).map(f=>f.split('.')[0])
  for(const [id,[who]] of Object.entries(lines)){assert.ok(names[who],who);assert.ok(takes.includes(id),id+' has no recording')}
})
test('you always stop for the camels, and always stop in the deep sand',()=>{
  for(const [from,to,waiting] of [[FROM,STOP,true],[STOP,REST,false]]){
    let s=from,v=CRUISE
    for(let i=0;i<120*90&&v>.05;i++){v=Math.max(0,Math.min(v+9/120,limit(s,waiting)));s+=v/120}
    assert.ok(s<=to+.5,'rolled on to '+s);assert.ok(s>to-12,'gave up early at '+s)
  }
})
test('once the sand lets go, it lets go',()=>{
  for(let s=DEEP-20;s<OVER;s+=5)assert.ok(limit(s,false,true)>=30,'held back at '+s)
})
test('Rann Kaka always gives way',()=>{
  assert.ok(ahead(RACE)>15);assert.ok(ahead(GIVE.to)<-5)
  for(let s=GIVE.from;s<GIVE.to;s+=5)assert.ok(ahead(s+5)<=ahead(s))
})
test('her voice is always somewhere you can drive to',()=>{
  for(const v of voice){assert.ok(Math.abs(v.x)<width(v.s)-2,v.s+' is off the sand');assert.ok(v.s>CLEARED.from-1&&v.s<CLEARED.to&&Math.abs(v.x)<CLEARED.half)}
  voice.slice(0,3).forEach((v,i)=>i&&assert.notEqual(Math.sign(v.x),Math.sign(voice[i-1].x)))
})
test('nothing buried stands in the way, and one of them is not a king',()=>{
  for(const b of buried)assert.ok(Math.abs(b.x)>11,b.s+' stands in the road');assert.equal(buried.filter(b=>b.helmet).length,1)
  assert.ok(Math.abs(PARKED.x)>4)
})
test('the storm only ever comes closer, and reaches you before the gate',()=>{
  for(let s=FROM;s<OVER;s+=5)assert.ok(front(s+5)<=front(s)+1e-6,'it backs away at '+s)
  assert.ok(front(FRIEND)-FRIEND>900);assert.ok(front(WALL)>WALL+300);assert.ok(front(MOUTH-60)<MOUTH-60)
})
test('a flat line goes back to the last landmark',()=>{
  assert.equal(checkpoint(0),FROM);assert.equal(checkpoint(1300),HUNT);assert.equal(checkpoint(OVER),checkpoints.at(-1))
})
