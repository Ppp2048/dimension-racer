import {advance,assists,body,report,spec} from './physics.js'
import {vehicle} from './native.js'
import {backUp} from './pedals.js'

/*
  The shared car on a road measured in metres along it (s) and to the right of
  its middle (offset). d.speed is forward speed in the car's own direction,
  d.lateral the speed across the road and d.yaw the angle to the road, so
  portals, walls and boosts can keep changing them directly.
  carry is the part of each bend the road itself turns the car through:
  the camber of a causeway, or the pull of the light in Glitched Reality.
  tight is the sharpest bend left over for the tyres.
*/
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function roadStep(d,{throttle,brake,steer,hand,reverse=false},dt,{surface,bend,curve,carry=0,tight=1,push=0}){
  const id=vehicle(),car=spec(id),b=d.body??=body()
  const soften=k=>clamp(k*(1-carry),-tight,tight),turn=soften(bend),cy=Math.cos(d.yaw),sy=Math.sin(d.yaw)
  const ahead=curve&&d.speed>14?[.35,.8,1.3,1.9].map(t=>[t*d.speed,soften(curve(d.s+t*d.speed))]):undefined
  if(d.speed<-.01||reverse&&!throttle&&d.speed<.4){
    // Backing up is a slow crawl that follows the wheels.
    d.speed=backUp(Math.min(d.speed,0),{throttle,brake,reverse},dt)
    const angle=steer*.42
    d.yaw=clamp(d.yaw+dt*(d.speed*Math.tan(angle)/car.wb-turn*d.speed*cy),-1.05,1.05)
    d.lateral=d.speed*Math.sin(d.yaw)
    d.steer=steer;d.gear=d.speed<0?'R':1;d.shift=0;d.slip=0
    d.rpm=900+Math.min(3600,-d.speed*410)
    d.roll=(d.roll||0)*Math.exp(-6*dt);d.pitch=(d.pitch||0)*Math.exp(-6*dt)
    d.body=body()
    report(d.body,reverse?.4:throttle,surface)
    return
  }
  if(reverse&&!throttle)brake=1
  b.u=d.speed;b.v=clamp((d.lateral-b.u*sy)/Math.max(.3,cy),-30,30)
  b.gear=clamp(Number(d.gear)||1,1,car.top.length)
  // The first moments after a portal keep the engine note that came through.
  if(d.shift>b.shift)b.shift=Math.min(d.shift,.3)
  advance(b,{throttle,brake,steer,hand},dt,{car,surface,push,help:assists(),road:{bend:turn,yaw:d.yaw,ahead}})
  d.speed=clamp(b.u,0,96)
  d.yaw+=dt*(b.r-turn*(b.u*cy-b.v*sy))
  // The road has walls on both sides, so a spin stops short of facing back.
  if(Math.abs(d.yaw)>1.05){d.yaw=Math.sign(d.yaw)*(1.05+(Math.abs(d.yaw)-1.05)*Math.exp(-7*dt));if(b.r*d.yaw>0)b.r*=Math.exp(-9*dt)}
  d.lateral=clamp(d.speed*Math.sin(d.yaw)+b.v*Math.cos(d.yaw),-26,26)
  // Wheel angles are tiny at speed, so the model also shows the driver's hands.
  d.steer=clamp(b.wheel/.42+.5*steer,-1,1)
  d.gear=b.gear;d.shift=b.shift;d.rpm=b.rpm
  d.slip=clamp(Math.max(b.sliding,.8*b.spin,.9*b.lock),0,1)*clamp(d.speed/6,0,1)
  d.roll=b.roll;d.pitch=b.pitch
  report(b,throttle,surface)
}
