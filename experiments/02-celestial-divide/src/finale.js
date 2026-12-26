import {LENGTH} from './course.js'

// Timed only in Tour. Interpolate arc length, never world coordinates, so a
// throw remains tangent to the bridge at any frame rate or entry speed.
export const START=LENGTH-158, RELEASE=4.22, HIT=5.34, END=6.63
export const ramp=(x,a,b)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export function direct(d,dt){
  if(!d.finale)d.finale={time:0,s:d.s,offset:d.offset,yaw:d.yaw,steer:d.steer,speed:d.speed}
  const shot=d.finale
  dt=Math.min(dt,END-shot.time)
  const t=shot.time=Math.min(END,shot.time+dt)
  const lead=Math.min(t,1.24), cruise=14
  const leadDistance=(shot.speed-cruise)*(lead-lead*lead/2.48)
  const velocity=cruise+(shot.speed-cruise)*(1-lead/1.24)
  const a=shot.s+leadDistance+cruise*Math.min(t,HIT)
  const flight=Math.max(0,(t-HIT)/(END-HIT))
  // An impulse at the strike, followed by constant acceleration.
  d.s=t>=END?LENGTH:a+(LENGTH-a)*flight*(.85+.15*flight)
  d.speed=t<HIT?velocity:(LENGTH-a)*(.85+.30*flight)/(END-HIT)
  const fade=1-ramp(t,0,2.45)
  d.offset=shot.offset*fade
  d.yaw=shot.yaw*fade
  d.steer=shot.steer*fade
  d.lateral=d.slip=d.impact=0
  d.elapsed+=dt
  d.gear=Math.min(6,Math.max(1,1+Math.floor((d.speed-8)/12)))
  d.rpm=Math.min(7900,1750+70*d.speed)
  d.finished=t>=END
}
