import {dt, reach} from '../jolt-vehicle-integration/vehicle'
import type {Drive} from '../jolt-vehicle-integration/drive'
import type {Pass} from '../strada-adoption/playable/pass/route'

// Rise with constant curvature, a straight lip, rounded crest, receiving
// slope and easing at the foot. Integral of a symmetric trapezoidal grade.
export const launches=[
 {name:'Matchbox',at:2720,rise:40,lip:23,cap:4,slope:.026},
 {name:'Concertina',at:3050,rise:46,lip:25,cap:5,slope:.03},
 {name:'Bookbinder',at:3500,rise:51,lip:29,cap:6,slope:.032}
]
export function elevation(s:number){
 for(const {at,rise,lip,cap,slope} of launches){
   const x=Math.abs(s-at),u=rise+lip+cap-x
   if(u<=0)continue
   if(u<rise)return slope*u*u/(2*rise)
   if(x>=cap)return slope*(u-rise/2)
   return slope*(rise/2+lip+cap/2-x*x/(2*cap))
 }
 return 0
}

type Takeoff={name:string,tick:number,station:number,y:number,vy:number,speed:number}
export function recorder(pass:Pass){
 const rows:number[][]=[]
 let airborne:Takeoff|undefined
 const jumps:object[]=[]
 function record(d:Drive,s:number){
   const a=d.car,{p,velocity,q,spin}=a.pose,r=pass.rows[Math.round(s)]
   const launch=launches.find(l=>Math.abs(s-l.at)<113)
   if(!launch)return
   const y=r.p.y+r.g*(s-Math.round(s))
   const compression=a.wheels.map(h=>reach-h)
   const up=1-2*(q.x*q.x+q.z*q.z)
   rows.push([d.tick,s,p.y,velocity.y,a.speed,a.contact,...compression,up,spin.length(),a.impact,p.y-y,p.x,p.z])
   if(!a.contact&&!airborne)airborne={name:launch.name,tick:d.tick,station:s,y:p.y,vy:velocity.y,speed:a.speed}
   if(airborne&&a.contact){
     jumps.push({...airborne,airtime:(d.tick-airborne.tick)*dt,landingSpeed:a.speed,landingStation:s})
     airborne=undefined
   }
 }
 return {rows,jumps,record}
}
