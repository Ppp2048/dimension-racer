import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {AWAY,DIVES,EDGE,FROM,HALVES,LAIR,LAST,PENCIL,RACE,RUB,STAINS,STUB,beats,checkpoint,checkpoints,draw,ended,lines,names,undrawn} from './lines.js'

const here=f=>new URL(f,import.meta.url)
test('every beat is in order, on the road, and every spoken line has a voice',()=>{
  beats.forEach((b,i)=>{if(i)assert.ok(b.at>=beats[i-1].at,b.at+' out of order');if(b.say)assert.ok(lines[b.say],b.say)})
  assert.ok(FROM<PENCIL.from&&PENCIL.to<=AWAY&&LAIR<RACE.from&&RACE.to<=RUB.from&&RUB.pick<STUB&&STUB<LAST&&LAST<EDGE&&EDGE<3850)
  const takes=readdirSync(here('voices/')).map(f=>f.split('.')[0])
  for(const [id,[who]] of Object.entries(lines)){assert.ok(names[who],who);assert.ok(takes.includes(id),id+' has no recording')}
})
test('a steady driver never runs out of road',()=>{
  for(const speed of [6,14,22,28]){
    const p={s:PENCIL.from+44,v:28,sulk:0};let s=PENCIL.from
    for(let i=0;i<60*120&&s<PENCIL.to;i++){s+=speed/60;draw(p,1/60,{s,speed});assert.ok(!ended(p,s),speed+' m/s ran out at '+s);assert.ok(p.s-s<PENCIL.gap+26,speed+' m/s: the pencil is out of sight')}
  }
})
test('flat out you catch the pencil, and after two lessons it is kind',()=>{
  const p={s:PENCIL.from+44,v:28,sulk:0,kind:false};let s=PENCIL.from,ends=0,speed=38
  for(let i=0;i<60*180&&s<PENCIL.to;i++){
    speed+=(38-speed)/60;s+=speed/60;draw(p,1/60,{s,speed})
    if(ended(p,s)){ends++;p.sulk=1.4;speed=16;if(ends>1)p.kind=true}
  }
  assert.ok(s>=PENCIL.to,'got stuck');assert.ok(ends>=1&&ends<=3,ends+' lessons')
})
test('half a road is always half a road, never none',()=>{
  for(const h of HALVES){const s=(h.from+h.to)/2;assert.ok(undrawn(s,2.5*h.side));assert.ok(!undrawn(s,-2.5*h.side));assert.ok(h.to-h.from<130)}
  HALVES.forEach((h,i)=>i&&assert.ok(h.from-HALVES[i-1].to>80,'no time to change sides'))
  // The lens draws the seven nearest.
  for(let s=0;s<EDGE;s+=20)assert.ok(STAINS.filter(q=>Math.abs(q.s-s)<220).length<=7,'too many stains near '+s)
})
test('the dragon takes turns, with room to breathe between',()=>{
  DIVES.forEach((d,i)=>{assert.ok(d.at>RACE.from&&d.at<RACE.to);if(i){assert.ok(d.at-DIVES[i-1].at>150);assert.notEqual(d.who,DIVES[i-1].who)}})
})
test('a flat line goes back to the last landmark',()=>{
  assert.equal(checkpoint(0),FROM);assert.equal(checkpoint(1300),1096);assert.equal(checkpoint(EDGE),checkpoints.at(-1))
})
test('the photograph of the room has its film and its screen',()=>{
  assert.ok(existsSync(here('page/room.mp4')));const {seconds,quads}=JSON.parse(readFileSync(here('page/room.json')))
  assert.ok(seconds>3&&seconds<6);assert.ok(quads.length>10);for(const q of quads)assert.equal(q.flat().length,8)
})
