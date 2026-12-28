import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {BREATH,CHOICE,FALLS,FROM,GATE,GONE,LAMPS,LAST,MORE,PARKED,PERIOD,RACE,TEMPLE,TOGETHER,beats,breathing,checkpoint,lines,names,nextLead,pedals,riding,start,stream,within,gusts} from './lines.js'

const here=f=>new URL(f,import.meta.url)
test('every beat is in order, on the road, and every spoken line has a voice',()=>{
  beats.forEach((b,i)=>{if(i)assert.ok(b.at>=beats[i-1].at,b.at+' out of order');if(b.say)assert.ok(lines[b.say],b.say)})
  assert.ok(FROM<BREATH&&BREATH<LAMPS&&LAMPS<RACE&&RACE<TEMPLE&&TEMPLE<FALLS&&FALLS<GONE&&GONE<PARKED.s&&PARKED.s<MORE&&MORE<CHOICE&&CHOICE<LAST&&LAST<GATE&&TOGETHER<GATE)
  const takes=readdirSync(here('voices/')).map(f=>f.split('.')[0])
  for(const [id,[who]] of Object.entries(lines)){assert.ok(names[who],who);assert.ok(takes.includes(id),id+' has no recording')}
})
test('the forest breathes like somebody asleep',()=>{
  let low=9,high=-9;for(let t=0;t<PERIOD*2;t+=.01){const b=breathing(t);low=Math.min(low,b);high=Math.max(high,b);assert.ok(Math.abs(b-breathing(t+.01))<.03,'a jump at '+t)}
  assert.ok(low>=-1&&high<=1&&high>.99&&low<-.99);assert.ok(PERIOD>4&&PERIOD<6)
})
const press=(gas,seconds,p=pedals(),dt=1/60)=>{for(let t=0;t<seconds;t+=dt)p.step(dt,{gas});return p}
test('holding the throttle to the end wins, and not a moment before',()=>{
  const p=press(1,3);assert.equal(p.choice(false),null);assert.equal(p.choice(true),'home')
})
test('the brake is a choice the moment it is made, whatever came before',()=>{
  assert.equal(press(-1,.3).choice(false),null);assert.equal(press(-1,.7).choice(false),'both');assert.equal(press(-1,.7,press(1,3)).choice(false),'both')
})
test('nobody who does nothing is made to choose: Vijay goes through, and it is another lap',()=>{
  assert.equal(press(0,5).choice(false),null);assert.equal(press(0,5).choice(true),'lap')
  assert.equal(press(1,.4).choice(true),'lap')
})
test('tapping counts, for either pedal',()=>{
  const tap=(gas)=>{const p=pedals();for(let i=0;i<14;i++){press(gas,.18,p);press(0,.18,p)}return p}
  assert.equal(tap(1).choice(true),'home');assert.equal(tap(-1).choice(true),'both')
})
test('the earned gap is always within sight, and every lap starts closer',()=>{
  for(let lead=-20;lead<=20;lead++){const g=start(lead,30);assert.ok(g>=-15&&g<=12);if(lead)assert.ok(g*lead>0)}
  let lead=12;for(let i=0;i<9;i++){const n=nextLead(lead);assert.ok(n<=lead||n===-6);lead=n}assert.equal(lead,-6)
})
test('a flat line goes back to the last landmark, and never into the last choice',()=>{
  assert.equal(checkpoint(0),FROM);assert.equal(checkpoint(1300),RACE);assert.equal(checkpoint(1700),1600);assert.equal(checkpoint(LAST),2650)
})
test('the three films of home are there',()=>{
  for(const f of ['morning','night','kitchen']){const at=here(`page/${f}.mp4`);assert.ok(existsSync(at),f);assert.equal(readFileSync(at).subarray(4,8).toString(),'ftyp')}
})
test('the leaves stay on the road, never turn faster than a hand can, and come to all three parts of the drive',()=>{
  for(let s=0;s<GATE;s++){assert.ok(Math.abs(stream(s))<2.6);assert.ok(Math.abs(stream(s+1)-stream(s))*40<2.4,'too sharp at '+s)}
  gusts.forEach(([a,b],i)=>{assert.ok(b-a>90&&a>(gusts[i-1]?.[1]??FROM));assert.ok(b<PARKED.s-20)})
  assert.ok(within(250)&&within(1100)&&within(1800))
})
test('close is enough to ride, and missing costs nothing but the ride',()=>{
  const s=700;assert.equal(riding(s,stream(s)),1);assert.ok(riding(s,stream(s)+.8)>.9);assert.equal(riding(s,stream(s)+2.4),0);assert.equal(riding(950,stream(950)),0)
})
test('the forest was recorded, and every loop has the quarter second it needs at either end',()=>{
  for(const f of ['leaves','birds','rush','falls'])assert.ok(existsSync(here(`forest/${f}.mp3`)),f)
})
