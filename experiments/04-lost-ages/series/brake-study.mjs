// Controlled flat test, using the shared two-axle bench. No steering,
// grades, active route assists or frame-timing noise in these distances.
import {dynamics,ids,surfaces} from './dynamics.js'
import assert from 'node:assert/strict'
console.log('vehicle,'+Object.keys(surfaces).join(','))
for(const id of ids){
 const stops=Object.keys(surfaces).map(world=>{
  const d=dynamics(id,world),s=d.state
  s.speed=100/3.6
  for(let tick=0;tick<2000&&s.speed>.05;tick++)d.step(1/120,{brake:1})
  assert.ok(s.speed<=.05&&s.travel>15&&s.travel<110)
  return s.travel.toFixed(2)
 })
 console.log([id,...stops].join(','))
}
