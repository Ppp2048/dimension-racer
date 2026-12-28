// The gates between worlds. The next world loads hidden behind the drive. On a
// busy computer that can take long, or fail once, and neither may end the tour.
import {address} from './worlds.js'
import {telemetry} from './tour.js'

export const LOAD=180000  // to load behind the drive. A long pause before a gate counts too
export const HOLD=9000    // to stand at the gate before the world is opened directly
export const PAINT=15000  // to draw the first picture after the car has entered

// Settles false after some time, whatever the world behind the gate is doing.
export function within(promise,ms){
  let timer
  return Promise.race([promise,new Promise(done=>{timer=setTimeout(()=>done(false),ms)})]).finally(()=>clearTimeout(timer))
}

// The second way in: open the world as the garage does, on its own and with its
// own loading screen. False only when nothing answers at its address.
export async function open(world,env,go=url=>location.replace(url)){
  const query=new URLSearchParams(location.search)
  const car=document.body.dataset.vehicle||query.get('vehicle')||''
  const url=address(world,car,query.get('room'),env,telemetry.metric,query.get('phone')||'')
  for(let tries=0;tries<3;tries++){
    try{
      await fetch(url.href,{mode:'no-cors',cache:'no-store',signal:AbortSignal.timeout(6000)})
      go(url.href)
      return true
    }catch{await new Promise(done=>setTimeout(done,700))}
  }
  return false
}
