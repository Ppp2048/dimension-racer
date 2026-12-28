import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'

const {ROAD,CAPTURE,cornerSpeed,halfWidth}=await import('../src/course.js')
const {FALL,FROM,HOLD,LOOP,ON,RUN,beats,chakri,checkpoint,checkpoints,lines,names,turn}=await import('../src/story/lines.js')

test('every beat is in order, on the road, and every spoken line exists and has a voice',()=>{
  beats.forEach((b,i)=>{if(i)assert.ok(b.at>=beats[i-1].at,b.at+' out of order');if(b.say)assert.ok(lines[b.say],b.say)})
  assert.ok(FALL<CAPTURE&&CAPTURE<ROAD&&HOLD<FALL)
  const takes=readdirSync(new URL('../src/story/voices/',import.meta.url)).map(f=>f.split('.')[0])
  for(const [id,[who]] of Object.entries(lines)){assert.ok(names[who],who);assert.ok(takes.includes(id),id+' has no recording')}
})
test('Chakri passes on the left every time, never through you, and never jumps',()=>{
  let was=chakri(0)
  for(let u=1/60;u<LOOP.time;u+=1/60){
    const c=chakri(u)
    assert.ok(Math.abs(c.s-was.s-57.5/60)<.01&&c.offset<=was.offset+1e-9&&was.offset-c.offset<.35,'jumped at '+u)
    assert.ok(c.offset<-4.2,'in your lane at '+u);assert.ok(c.gone>=was.gone)
    was=c
  }
  assert.equal(was.gone,1);assert.equal(chakri(0).gone,0)
  assert.ok(chakri(0).s<LOOP.from,'must come from behind')
})
test('nine seconds are over before the one hard corner, at any speed the loop allows',()=>{
  assert.ok(LOOP.from+LOOP.time*LOOP.cap<=LOOP.to+1)
  for(let s=LOOP.from;s<LOOP.to;s+=2)assert.ok(cornerSpeed(s)>30,s+' is too sharp for a loop')
  assert.ok(ON>LOOP.to+60)
})
test('only a slide to the right moves time on, and a short one is enough',()=>{
  const drive=(secs,how)=>{let d=0;for(let i=0;i<secs*60;i++)d=turn(d,1/60,how);return d}
  assert.equal(drive(.62,{yaw:.4,speed:35}),1)
  assert.equal(drive(9,{yaw:-.4,speed:35}),0);assert.equal(drive(9,{yaw:.05,speed:45}),0);assert.equal(drive(9,{yaw:.4,speed:5}),0)
})
test('the star can be outrun without the boost',()=>{
  // A little over 140 km/h, held, is enough, and the road allows it all the way.
  assert.ok((RUN.to-RUN.from)/RUN.time<40)
  for(let s=RUN.from;s<RUN.to;s+=4){assert.ok(cornerSpeed(s)>40,s+' is too slow');assert.ok(halfWidth(s)>6,s+' is too narrow for two')}
})
test('a flat line goes back to the last landmark',()=>{
  assert.equal(checkpoint(0),FROM);assert.equal(checkpoint(900),ON);assert.equal(checkpoint(RUN.to),checkpoints.at(-1))
})
