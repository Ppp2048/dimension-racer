import {opening} from './encounters.js'
import {curvature,LENGTH,cornerSpeed,CAPTURE} from './course.js'

// Non-contact opponents follow separate lines. Each brakes for the curvature
// ahead. They run on simulation time, independent of the player's penalties.
export function grid(){
  return [-1,1].map((side,i)=>({s:6+i*6,offset:side*2.08,speed:0,side,steer:0}))
}
export function raceStep(rivals,dt) {
  for(const car of rivals){
    const bend=curvature(car.s+car.speed*.52)
    const vmax=Math.min(72+car.side*3,Math.sqrt(14/Math.max(.0001,Math.abs(bend))))
    car.speed=car.s>=CAPTURE?Math.min(83,car.speed+dt*24):Math.min(cornerSpeed(car.s),car.speed+Math.min(8+car.side*.4,Math.max(-14,(vmax-car.speed)*2))*dt)
    car.s=Math.min(LENGTH+40,car.s+car.speed*dt)
    const escape=opening(car.s)
    const line=car.side*2.04+.49*Math.sin(car.s*.057)+escape*6.1
    car.offset+=(line-car.offset)*(1-Math.exp(-dt*3))
    car.steer=bend*90
  }
}
