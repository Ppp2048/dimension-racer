/*
  The pedals. S, the down arrow or a left trigger only ever brakes, and holds the
  car once it has stopped. X, the left bumper, or Reverse on a phone backs up,
  braking first when the car is still rolling forward.
*/
const doc=globalThis.document
let key=false,finger=0
const typing=e=>e.metaKey||e.ctrlKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable]')
const release=()=>{key=false;finger=0}
if(doc){
  addEventListener('keydown',e=>{if(e.code==='KeyX'&&!typing(e))key=true},true)
  addEventListener('keyup',e=>{if(e.code==='KeyX')key=false},true)
  for(const n of ['blur','pagehide'])addEventListener(n,release)
  doc.addEventListener('visibilitychange',release)
  // The on-screen button sits beside the brake.
  const mount=()=>{
    const deck=doc.getElementById('touch')
    if(!deck||doc.getElementById('sp-reverse'))return
    const b=doc.createElement('button')
    b.id='sp-reverse';b.type='button';b.textContent='Reverse'
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);finger=1}
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{finger=0}
    b.oncontextmenu=e=>e.preventDefault()
    const at=[...deck.querySelectorAll('button')].find(e=>/brake/i.test(e.textContent+(e.getAttribute('aria-label')||'')))
    if(at)at.before(b);else deck.append(b)
  }
  // Alpine builds its buttons late and again after every menu.
  if(matchMedia('(pointer:coarse)').matches)setInterval(mount,600)
}
/** True while the driver asks for reverse. */
export function reversing(){
  if(key||finger)return true
  try{for(const p of globalThis.navigator?.getGamepads?.()||[])if(p?.connected&&p.mapping==='standard')return (p.buttons[4]?.value||0)>.5}catch{}
  return false
}
/** For the worlds whose solver takes one signed pedal, where minus brakes and then backs up. */
export function onePedal(input,speed,reverse=reversing()){
  if(reverse&&input.gas<=0)return {...input,gas:-1}
  if(input.gas>=0)return input
  if(speed>.4)return input
  // Rolling back, the brake pushes the other way. At rest it holds the car.
  return speed<-.4?{...input,gas:-input.gas}:{...input,gas:0,slide:true}
}
/** For the Alpine car, which backs up when the brake stays down at rest. Its manual gearbox keeps that and shifts up with X. */
export function alpinePedals(input,car,reverse=reversing()){
  if(car.manual)return input
  if(reverse&&!(input.throttle>.05)){input.brake=1;return input}
  car.reverseHold=Math.min(car.reverseHold||0,0)
  if(input.brake>.05&&car.gear<0&&car.vel<-.12){input.throttle=Math.max(.3,input.brake);input.brake=0}
  return input
}
/** Backing up in the worlds measured along a road. Returns the new speed. */
export function backUp(speed,{throttle=0,brake=0,reverse=false},dt){
  if(reverse&&!throttle)return Math.max(-9,speed-dt*4.4*(1-.8*Math.max(0,-speed/9)))
  return Math.min(0,speed+dt*(throttle?9*throttle:brake?11*brake:1.4))
}
