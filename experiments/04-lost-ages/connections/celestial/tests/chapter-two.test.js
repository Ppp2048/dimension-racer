import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {Matrix4,Vector3} from 'three'

globalThis.SP_STORY=true
const {LENGTH,corners,curvature,frame}=await import('../src/route.js')
const {CLEAN,FROM,LIGHT,RACE,WAIT,beats,checkpoint,dare,lines,names}=await import('../src/story/lines.js')
const {GAP,advance,part,seat}=await import('../src/story/fracture.js')

test('every beat is in order, on the road, and every spoken line exists and has a voice',()=>{
  beats.forEach((b,i)=>{if(i)assert.ok(b.at>=beats[i-1].at,b.at+' out of order');if(b.say)assert.ok(lines[b.say],b.say)})
  assert.ok(LIGHT+60<LENGTH&&WAIT.at>FROM)
  const takes=readdirSync(new URL('../src/story/voices/',import.meta.url)).map(f=>f.split('.')[0])
  for(const [id,[who]] of Object.entries(lines)){assert.ok(names[who],who);assert.ok(takes.includes(id),id+' has no recording')}
})
test('the longer road has no kinks, and enough corners to take cleanly',()=>{
  for(let s=0;s<LENGTH;s++){const a=frame(s),b=frame(s+1);assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)-1)<.03,s+' jumps');assert.ok(Math.abs(curvature(s))<.0095,s+' is too sharp')}
  assert.ok(corners.filter(c=>c.from>=CLEAN.from-60&&c.to<CLEAN.to).length>=CLEAN.need+1)
})
test('the Fracture never moves the ground under your wheels',()=>{
  part(1);const still=new Matrix4(),v=new Vector3()
  for(let s=GAP.from-60;s<GAP.to+40;s+=.8){
    advance(s,1/60)
    for(const ahead of [-4,-2,0,2,4,14]){const at=seat(s+ahead);if(!at)continue
      const p=frame(s+ahead);v.set(p.x,p.y,p.z).applyMatrix4(at)
      assert.ok(Math.hypot(v.x-p.x,v.z-p.z)<.03&&Math.abs(v.y-p.y)<.06,(s+ahead)+' moved by '+v.distanceTo(new Vector3(p.x,p.y,p.z)))}
  }
  advance(GAP.from+20,1/60);assert.ok(new Vector3().setFromMatrixPosition(seat(GAP.from+150)).distanceTo(new Vector3().setFromMatrixPosition(still))>3,'nothing came apart')
  part(0);assert.equal(seat(GAP.from+50),null)
})
test('a slide beats Tara, and perfect driving alone does not',()=>{
  let d=0;for(let i=0;i<60*1.7;i++)d=dare(d,1/60,{speed:40,sliding:true});assert.equal(d,1)
  d=0;for(let i=0;i<60*20;i++)d=dare(d,1/60,{speed:70});assert.equal(d,0)
  d=.5;for(let i=0;i<60*7;i++)d=dare(d,1/60,{speed:50});assert.equal(d,1)
})
test('a flat line goes back to the last landmark',()=>{
  assert.equal(checkpoint(100),FROM);assert.equal(checkpoint(1500),900);assert.equal(checkpoint(RACE.to),3400)
})
test('someone is inside the stone: two faces, both crying out',()=>{
  const raw=readFileSync(new URL('../public/soul-faces.bin',import.meta.url)),n=Math.sqrt(raw.length/4);assert.equal(n%1,0)
  const deep=(x,y,k)=>raw.readUInt16LE(4*(Math.round((y+1.4)/2.4*(n-1))*n+Math.round((x/2.4+.5)*(n-1)))+2*k)/65535*1.25-.2
  for(const k of [0,1]){
    assert.ok(deep(0,-.3,k)>.8,'no nose')
    assert.ok(deep(.24,-.01,k)<deep(.24,.17,k)-.05&&deep(-.24,-.01,k)<deep(-.24,.17,k)-.05,'no hollow eyes')
    assert.ok(deep(0,k?-.655:-.78,k)<.62,'the mouth is shut')
  }
})
test('Tara pulls out in good time and the statues have the screen to themselves',()=>{
  const at=k=>beats.find(b=>b.do===k).at
  assert.ok(at('waiting')-at('faces')>4.2*45,'the last face is cut short')
  assert.ok(at('launch')-at('waiting')>5.15*44,'the entrance is cut short')
  assert.ok(at('launch')<WAIT.at-80)
})
