import {ramp} from './course.js'

// The event plane, visible geometry, warning and AI all use this one table.
// A positive side means the safe passage is on the right of the centre.
export const falls=[
  {s:361,side:1,type:'tree'},
  {s:995,side:-1,type:'pillar'},
  {s:1575,side:-1,type:'tree'},
  {s:1960,side:1,type:'pillar'},
  {s:2460,side:-1,type:'tree'}
]
export function warning(s){
  return falls.find(f=>s<f.s&&f.s-s<184)
}
export function strike(s,next,x){
  return falls.find(f=>s<f.s&&next>=f.s&&f.side*x<3.15&&f.side*x>-12.4)
}
export function opening(s){
  const f=warning(s)
  return f?f.side*ramp(185-(f.s-s),0,100):0
}
