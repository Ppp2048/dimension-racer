import test from 'node:test'
import assert from 'node:assert/strict'
import {CLEAR,driver} from './driver.js'
import {lay,overlap} from './solid.js'

const box=[[-1,-2.3],[1,-2.3],[1,2.3],[-1,2.3]]
const rival=(s,offset,speed)=>({s,offset,speed,yaw:0,steer:0,lean:0,pitch:0,shape:box})
test('a rival never ends up inside you, however hard you lean on it',()=>{
  for(const push of [-1,1])for(const start of [-6,-1,0,3]){
    const w=driver(),t=rival(start,-push*3,45),d={s:0,offset:0,lateral:0,yaw:0,speed:45};w.reset(t)
    for(let i=0;i<60*12;i++){
      const dt=1/60;d.lateral+=-push*14*dt;d.lateral*=.97;d.offset=Math.max(-4.2,Math.min(4.2,d.offset+d.lateral*dt));d.s+=d.speed*dt
      const {lane}=w.lane(t,d,{home:3,wide:2,most:4.3});w.drive(t,dt,{speed:45+.6*(d.s-t.s),lane});w.apart(t,d,box,dt,4.3)
      assert.equal(overlap(lay(box,{d:d.s,l:d.offset,yaw:d.yaw}),lay(box,{d:t.s,l:t.offset,yaw:t.yaw})),null,'touching after '+i+' frames')
    }
  }
})
test('left alone it keeps clear air beside you, and moves over without a jerk',()=>{
  const w=driver(),t=rival(9,-.4,45),d={s:0,offset:.3,lateral:0,yaw:0,speed:45};w.reset(t);let was=t.offset,most=0
  for(let i=0;i<60*8;i++){
    const dt=1/60;d.s+=45*dt;const {lane}=w.lane(t,d,{home:3,wide:2,most:4.3});w.drive(t,dt,{speed:45-2,lane});w.apart(t,d,box,dt,4.3)
    most=Math.max(most,Math.abs(t.offset-was)/dt);was=t.offset
    if(Math.abs(t.s-d.s)<4.6)assert.ok(Math.abs(t.offset-d.offset)-2>CLEAR*.6,'too close: '+(Math.abs(t.offset-d.offset)-2))
  }
  assert.ok(most<5.6,'darts sideways at '+most)
})
