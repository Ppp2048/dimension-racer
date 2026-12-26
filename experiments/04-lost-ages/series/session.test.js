import test from 'node:test'
import assert from 'node:assert/strict'
import {follow} from './session.js'
// One lap of a bend at 60 m/s, sampled as the hosted room does.
const R=260,v=60,at=t=>({x:R*Math.sin(v*t/R),y:0,z:R*Math.cos(v*t/R),yaw:v*t/R,speed:v})
function drive(times,seconds,stop=Infinity){
  const m=follow(at(0),0);let next=0,last;const steps=[],miss=[]
  for(let f=1;f<seconds*60;f++){
    const now=f*1000/60
    while(times[next]<=now){m.push(at(Math.min(stop,times[next]/1000)),now);next++}
    const {position:p}=m.pose(now,1/60),t=at(Math.min(stop,now/1000))
    if(last&&now>1500)steps.push(Math.hypot(p.x-last.x,p.z-last.z)*60)
    last=p.clone()
    miss.push(Math.hypot(p.x-t.x,p.z-t.z))
  }
  return {steps,miss}
}
test('a remote car moves evenly between slow, uneven samples',()=>{
  const times=[];for(let t=390,i=0;t<9000;t+=[390,470,405,500,385][i++%5])times.push(t)
  const {steps,miss}=drive(times,8)
  assert.ok(Math.min(...steps)>v*.6,'slowest '+Math.min(...steps))
  assert.ok(Math.max(...steps)<v*1.5,'fastest '+Math.max(...steps))
  assert.ok(Math.max(...miss.slice(90))<5,'off by '+Math.max(...miss.slice(90)))
})
test('fast local samples stay on the driven line',()=>{
  const times=Array.from({length:180},(_,i)=>33*(i+1))
  const {miss}=drive(times,5)
  assert.ok(Math.max(...miss.slice(60))<1)
})
test('a car that stops sending comes to rest at its last position',()=>{
  const times=Array.from({length:20},(_,i)=>400*(i+1))
  const {miss}=drive(times,7,3)
  assert.ok(miss.at(-1)<.05)
})
