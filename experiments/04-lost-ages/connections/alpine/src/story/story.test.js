import {readdirSync,statSync} from 'node:fs'
import {thunder} from '../../series/story/thunder.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Pulse,gain,trace} from '../../series/story/pulse.js'
import {hull,lay,overlap} from '../../series/story/solid.js'
import {Body,Hit,plain,plan,SLAM} from './collision.js'
import {DAY,NIGHT,checkpoint,checkpoints,day,lines,names,night} from './lines.js'
const run=(p,seconds,state)=>{for(let i=0;i<seconds*60;i++)p.step(1/60,state);return p.value}

test('fast driving raises the pulse and crawling lowers it',()=>{
  assert.ok(run(new Pulse(50),5,{speed:36,limit:40})>54)
  assert.ok(run(new Pulse(50),5,{speed:8,limit:40})<40)
  // Taking a hairpin at its own speed is not crawling.
  assert.ok(run(new Pulse(50),5,{speed:19,limit:21})>53)
})
test('standing still goes flat in seconds, not at once',()=>{
  const p=new Pulse();run(p,3,{speed:0});assert.ok(!p.flat);run(p,8,{speed:0});assert.ok(p.flat)
})
test('one crash never ends a healthy run',()=>{
  const p=new Pulse();p.hit(30);assert.ok(p.value>20)
  assert.equal(new Pulse(50).hit(.4),0)
  assert.ok(run(new Pulse(99),20,{speed:44,limit:44,boost:true,sliding:true})<=100)
})
test('the heartbeat starts and ends at rest',()=>{
  assert.ok(Math.abs(trace(0))<.01&&Math.abs(trace(1))<.01&&trace(.32)>.9)
})
test('every beat is in order and every spoken line exists',()=>{
  for(const beats of [night,day]){
    beats.forEach((b,i)=>{if(i)assert.ok(b.at>=beats[i-1].at,b.at+' out of order')})
    for(const b of beats)if(b.say)assert.ok(lines[b.say],b.say)
  }
  for(const [who,text] of Object.values(lines)){assert.ok(names[who]);assert.ok(text.length<76,text)}
  assert.ok(NIGHT.skid<NIGHT.lorry&&DAY.bridge<DAY.light&&DAY.light<DAY.exit)
})
test('a flat line returns to the last checkpoint behind the car',()=>{
  assert.equal(checkpoint(19000),checkpoints[0])
  assert.equal(checkpoint(20500),19860)
  assert.equal(checkpoint(23000),22420)
})
test('every line can be heard, not only read',()=>{
  const here=new URL('./voices/read/',import.meta.url),read=new Set(readdirSync(here))
  const acted=new Set(readdirSync(new URL('./voices/',import.meta.url)))
  for(const id in lines){const take=acted.has(id+'.mp3')?'../':'';assert.ok(take||read.has(id+'.mp3'),id);assert.ok(statSync(new URL(take+id+'.mp3',here)).size>4000,id)}
  for(const f of read)assert.ok(f.replace('.mp3','') in lines,f)
  // A take only plays if its name is exactly a line or a strike of thunder.
  for(const f of readdirSync(new URL('./voices/',import.meta.url)).filter(f=>/\.(mp3|m4a|wav|ogg)$/.test(f)))
    assert.ok(f.replace(/\.\w+$/,'') in lines||/^(thunder-(near|far|far-2)|slam|crash|after)\./.test(f),f)
})
test('thunder cracks first, then rolls away',()=>{
  const loud=(x,a,b)=>{let s=0;for(let i=a*8000|0;i<(b*8000|0);i++)s+=x[i]**2;return Math.sqrt(s/((b-a)*8000))}
  for(const near of [70,420,1500]){
    const [l,r]=thunder({rate:8000,near,length:9,seed:3})
    assert.ok([...l,...r].every(v=>Number.isFinite(v)&&Math.abs(v)<=1))
    assert.ok(loud(l,0,1.5)>3*loud(l,7,9));assert.ok(loud(l,2,5)>.005)
    if(near===70)assert.ok(loud(l,0,.1)>loud(l,.25,.4))
  }
})
test('two cars never end up inside each other',()=>{
  const car=hull([[-.95,-2.3],[.95,-2.3],[1,0],[-1,0],[.6,2.4],[-.6,2.4],[0,0]]);assert.equal(car.length,6)
  assert.equal(overlap(lay(car,{d:0,l:0}),lay(car,{d:0,l:2.2})),null)
  for(let i=0;i<400;i++){
    const r=n=>Math.sin(i*n+n)*.5+.5,me={d:0,l:0,yaw:r(1.7)-.5},you={d:r(3.1)*8-4,l:r(5.3)*4-2,yaw:r(7.9)*.6-.3}
    const over=overlap(lay(car,me),lay(car,you));if(!over)continue
    you.d+=over.d*1.0001;you.l+=over.l*1.0001
    assert.ok((overlap(lay(car,me),lay(car,you))?.depth??0)<1e-3)
  }
})
test('steady driving is enough to beat Vijay, and only crawling loses',()=>{
  // The race by day: fourteen metres to make up, over the road from the race to the light.
  const from=day.find(b=>b.do==='race').at,race=flow=>{let gap=14;for(let d=from;d<DAY.light;d+=38*flow/60)gap=Math.max(-15,gap+gain(38*flow,38)/60);return gap}
  assert.ok(race(.95)<-8);assert.ok(race(.7)<-3.2,'an easy pace wins: '+race(.7));assert.ok(race(.38)>14)
  assert.ok(gain(30,38,true)<gain(30,38)-1.5)
})
test('the night shows Vijay, then races Vijay, then crashes',()=>{
  const at=what=>{const b=night.find(b=>b.do===what);assert.ok(b,what);return b.at}
  assert.ok(at('reveal')<at('hero')&&at('hero')<at('duel')&&at('duel')<at('pass')&&at('pass')<at('catch')&&at('catch')<at('fall')&&at('fall')<at('strike'))
  // Long enough to be a race: at least fifteen seconds at the pace this road allows.
  assert.ok((at('fall')-at('duel'))/42>15)
})
test('Vijay touches you once, and only then does the car let go',()=>{
  assert.deepEqual(night.filter(b=>/ram|swipe|knock|strike/.test(b.do||'')).map(b=>b.at),[NIGHT.strike])
  assert.ok(night.at(-1).do==='strike'&&NIGHT.strike<NIGHT.skid)
})

// Real footage of the police version: pressed in for about half a second, broadside after about one.
// Vijay is not trying to be careful, so this one comes in at twice the speed and turns you sooner.
const struck=side=>{
  const shape=plain(hull([[-.93,-2.2],[.93,-2.2],[1,-1.3],[-1,-1.3],[1,1.2],[-1,1.2],[.72,2.2],[-.72,2.2]]))
  const hit=new Hit(new Body({shape,l:-side*.4,vd:43}),new Body({shape,d:-3.6,l:side*1.9,vd:46,vl:-side*SLAM,yaw:-side*.17,mass:1810,grip:.84}),side)
  while(hit.first==null&&hit.t<2)hit.one()
  return hit
}
test('a hit at the rear corner turns the car as it does in real life',()=>{
  for(const side of [1,-1]){
    const hit=struck(side);assert.ok(hit.first!=null);hit.assist=plan(hit,2*Math.PI-.44,96).assist
    const at=t=>{while(hit.t-hit.first<t)hit.one();return hit.you.yaw*side*180/Math.PI}
    const half=at(.5),one=at(1),two=at(2)
    assert.ok(half>35&&half<85,'half a second: '+half);assert.ok(one>90&&one<170,'one second: '+one)
    assert.ok(hit.total/1450>3,'a blow, not a nudge: '+hit.total/1450);assert.ok(two>130,'two seconds: '+two)
    assert.ok(hit.pressed>.15&&hit.pressed<.7,'pressed '+hit.pressed);assert.ok(hit.you.speed<40&&hit.you.speed>25)
    // Nothing in it gains energy, and the car stays on the road.
    assert.ok(Math.abs(hit.you.l)<1.6&&Math.abs(hit.you.roll)<.16&&Math.abs(hit.you.pitch)<.09)
    assert.ok(hit.you.d-hit.them.d>2,'Vijay falls back')
  }
})
test('the spin always ends with the nose at the lorry',()=>{
  for(const side of [1,-1]){
    const hit=struck(side),end=plan(hit,2*Math.PI-.44,96);hit.assist=end.assist
    assert.ok(Math.abs(end.assist)<4,'help '+end.assist)
    while(hit.you.d<end.d-1e-6&&hit.t<8)hit.one()
    assert.ok(Math.abs(hit.you.yaw*side-(2*Math.PI-.44))<.06,String(hit.you.yaw));assert.ok(hit.you.speed>20)
  }
})
test('it runs the same at any frame rate',()=>{
  const ends=[30,60,120].map(fps=>{const hit=struck(1);for(let i=0;i<fps*2;i++)hit.step(1/fps);return hit.you.yaw})
  assert.ok(Math.max(...ends)-Math.min(...ends)<.02,ends.join())
})
test('after the hit the two cars never meet again',()=>{
  for(const side of [1,-1]){
    const hit=struck(side);hit.assist=plan(hit,2*Math.PI-.44,96).assist
    let late=0;while(hit.t-hit.first<2.4)hit.one(()=>{if(hit.t-hit.first>.8)late++})
    assert.equal(late,0)
  }
})
