import {ids,profile} from './dynamics.js'
// Bars come from the numbers the physics uses, so they match how a car drives.
const span=(v,lo,hi)=>Math.max(.08,Math.min(1,(v-lo)/(hi-lo)))
export function specs(id){
 if(!ids.includes(id))return null
 const p=profile(id)
 const bars={
  Speed:span(Math.cbrt(p.power/p.drag),5.8,11),
  Acceleration:span(Math.sqrt(p.power/p.mass)*(1+.25*p.awd)*Math.sqrt(p.grip),.3,.98),
  Handling:span(p.grip*p.steer-(p.mass-1200)*.00012,.62,1.7),
  Braking:span(p.brake,6.5,15.4),
  'Off-road':span(p.height*.9+p.awd*1.2-p.hz*.12,.02,1.12)
 }
 const v=Object.values(bars)
 return {bars,power:Math.round(p.power*1.341),mass:p.mass,awd:p.awd>0,
  rating:Math.round(400+560*(.3*v[0]+.3*v[1]+.25*v[2]+.1*v[3]+.05*v[4]))}
}
