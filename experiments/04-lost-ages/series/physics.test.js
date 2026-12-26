import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,body,spec} from './physics.js'
import {cars} from './cars.js'
const all={abs:1,traction:1,stability:1,drift:1,steering:1},none={abs:0,traction:0,stability:0,drift:0,steering:0},dt=1/120
const run=(b,id,input,seconds,help,each,surface='tarmac')=>{const env={car:spec(id),surface,help};for(let t=0;t<seconds;t+=dt){advance(b,typeof input==='function'?input(b,t):input,dt,env);if(each?.(b,t)===false)return t}return seconds}
const moving=(u,gear=4)=>Object.assign(body(),{u,gear})
export const launch=(id,help=all)=>run(body(),id,{throttle:1},25,help,b=>b.u<27.78)
export const stop=id=>{const b=moving(27.78);let m=0;run(b,id,{brake:1},12,all,b=>{m+=b.u*dt;return b.u>.3});return m}
export function pad(id){ // largest steady cornering on a 60 m circle
  let best=0
  for(let u=16;u<46;u+=.5){const b=moving(u,3);let held=1
    const R=60;let a=0
    run(b,id,b=>({throttle:clamp((u-b.u)*.6+.25,0,1),steer:clamp((b.u/R-b.r)*9+(b.u/R)*1.1,-1,1)}),4,none,(b,t)=>{if(t>2.5){a=Math.abs(b.ay);if(Math.abs(b.beta)>.2||Math.abs(b.u/b.r-R)>9)held=0}})
    if(held)best=Math.max(best,a)}
  return best/9.81
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const known={porsche:2.7,aventador:3.0,daytona:2.85,zonda:2.9,carbon:3.0,amg:3.6,nocturne:4.2,fastback:6.0,hybrid:4.4}
test('each car reaches 100 km/h about as quickly as the real one',()=>{for(const id in known){const t=launch(id);assert.ok(Math.abs(t-known[id])<known[id]*.24,id+' '+t.toFixed(2))}})
test('braking from 100 km/h takes a believable distance',()=>{for(const id in cars){const m=stop(id);assert.ok(m>22&&m<52,id+' '+m.toFixed(1))}assert.ok(stop('amg')<stop('porsche')&&stop('porsche')<stop('fastback'))})
test('weight moves forwards under braking and back under power',()=>{for(const id in cars){const b=moving(30);run(b,id,{brake:1},.6,all);assert.ok(b.load>cars[id].front+.03,id);assert.ok(b.pitch<0);const c=body();run(c,id,{throttle:1},1,all);assert.ok(c.load<cars[id].front-.02,id)}})
test('without ABS the wheels lock and the car takes longer to stop',()=>{for(const id of ['porsche','fastback','zonda']){const b=moving(30);let m=0;run(b,id,{brake:1},12,{...all,abs:0},b=>{m+=b.u*dt;return b.u>.3});const c=moving(30);let n=0;run(c,id,{brake:1},12,all,b=>{n+=b.u*dt;return b.u>.3});assert.ok(m>n*1.05,id+m+' '+n)}})
test('without traction control a powerful rear-drive car spins its wheels',()=>{const a=body(),b=body();let x=0,y=0;run(a,'carbon',{throttle:1},2,none,b=>{x=Math.max(x,b.kr)});run(b,'carbon',{throttle:1},2,all,b=>{y=Math.max(y,b.kr)});assert.ok(x>6,'spin '+x);assert.ok(y<x*.5);assert.ok(launch('carbon',none)>launch('carbon'))})
test('stability control holds a car that would otherwise spin',()=>{for(const id of ['nocturne','daytona','fastback']){
  const flick=(b,t)=>({throttle:1,steer:t<.5?1:t<1?-1:1});let w=0,z=0
  run(moving(26,2),id,flick,3,{...none},b=>{w=Math.max(w,Math.abs(b.beta))});run(moving(26,2),id,flick,3,{...none,traction:1,stability:1},b=>{z=Math.max(z,Math.abs(b.beta))})
  assert.ok(z<.30,id+' held '+z);assert.ok(w>z*1.3,id+' '+w+' '+z)}})
test('a handbrake turn starts a drift, power holds it and release ends it',()=>{for(const id of Object.keys(cars)){
  const b=moving(24,2);let peak=0,held=[]
  run(b,id,(b,t)=>({hand:t<.45?1:0,throttle:t<.45?0:.9,steer:1}),2.6,all,(b,t)=>{peak=Math.max(peak,Math.abs(b.beta));if(t>1.2)held.push(Math.abs(b.beta))})
  assert.ok(peak>.18&&peak<1.1,id+' peak '+peak);assert.ok(Math.min(...held)>.08,id+' held '+Math.min(...held))
  run(b,id,{throttle:.5},2.2,all);assert.ok(Math.abs(b.beta)<.09,id+' after '+b.beta);assert.ok(Number.isFinite(b.r))}})
test('the solver is the same at 60 and 240 steps a second',()=>{const go=h=>{const b=moving(30,3),env={car:spec('porsche'),surface:'tarmac',help:all};for(let i=0;i<Math.round(2/h);i++)advance(b,{throttle:.6,steer:.4},h,env);return b};const a=go(1/60),b=go(1/240);assert.ok(Math.abs(a.u-b.u)<1&&Math.abs(a.r-b.r)<.06)})
if(process.env.TABLE)for(const id in cars)console.log(id.padEnd(10),'0-100',launch(id).toFixed(2),'100-0',stop(id).toFixed(1),'m  corner',pad(id).toFixed(2),'g')
