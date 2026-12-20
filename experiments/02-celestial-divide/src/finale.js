import {LENGTH} from './course.js'

// Tour only. Keep the playable 2,842 m trigger and let the media clock
// take over at the end of the short, speed-normalised chase move.
export const START=LENGTH-158, LEAD=1.56
// Match the centreline, framing and horizon of the supplied 848 x 480 plate.
export const FILM_ASPECT=848/480, GATE_RADIUS=8.65, GATE_HEIGHT=8.25, DISSOLVE=.30
export const THROW=23, CRASH=30.66, PORTAL=35, CUT=36.86
export const ramp=(x,a,b)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export function approach(d,dt){
  if(!d.finale)d.finale={phase:'approach',time:0,s:d.s,offset:d.offset,yaw:d.yaw,steer:d.steer,speed:d.speed}
  const shot=d.finale
  if(shot.phase!=='approach')return
  dt=Math.min(dt,LEAD-shot.time)
  const t=shot.time+=dt
  const fade=1-ramp(t,0,LEAD)
  d.s=shot.s+shot.speed*t+(34-shot.speed)*t*t/(2*LEAD)
  d.speed=shot.speed+(34-shot.speed)*t/LEAD
  d.offset=shot.offset*fade
  d.yaw=shot.yaw*fade
  d.steer=shot.steer*fade
  d.lateral=d.slip=d.impact=0
  d.elapsed+=dt
  if(t>=LEAD){
    shot.phase='clip'
    shot.hold=d.s
  }
}
export function complete(d){
  d.s=LENGTH
  d.speed=43
  d.gear=4
  d.finale.phase='done'
  d.finished=true
}
// Only used if the local media cannot play or a player skips. No second
// collision after the film has shown the impact.
export function fallback(d,dt){
  const shot=d.finale
  const end=shot.struck ? .86 : 2.15
  shot.exit=Math.min(end,shot.exit+dt)
  const u=shot.exit/end
  d.s=shot.hold+(LENGTH-shot.hold)*(.44*u+.56*u*u)
  d.elapsed+=dt
  if(u>=1)complete(d)
}
