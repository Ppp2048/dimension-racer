// Only the linked Free drive waits for an Egyptian gate. Direct visits,
// the original setup, controlled replays and restarts keep their own clocks.
import {mass,type Vehicle} from '../jolt-vehicle-integration/vehicle.ts'
import type {Controls} from '../strada-adoption/input.ts'

type Crossing={lens?:import("./fleet").Lens,rpm?:number,gear?:number,speed:number,view:number,metric:boolean,muted:boolean,held:string[],throttle:boolean}

export function launchVelocity(car:Vehicle,speed:number){
  if(!Number.isFinite(speed))throw Error('Missing crossing speed')
  // Jolt drives along local +Z. Apply momentum at the centre of mass so
  // tyre contact, drag and steering own the very next simulation step.
  const forward=car.pose.p.clone().set(0,0,1).applyQuaternion(car.pose.q)
  const impulse=forward.clone().multiplyScalar(Math.max(0,Math.min(speed,90)))
    .sub(car.pose.velocity).multiplyScalar(mass)
  car.engine.push(impulse,car.pose.p)
  car.pose=car.engine.read()
  car.speed=forward.dot(car.pose.velocity)
}

export function linkedArrival(query:URLSearchParams){
  // Ask the browser for the page around this one. A dev server reload changes the
  // referrer to this page's own address, which used to break the handoff.
  const around=globalThis.location?.ancestorOrigins?.[0]||document.referrer
  if(parent===window||!query.has('wilds')||query.get('arrival')!=='mouth'||!around)return
  const host=new URL(around).origin
  if(host!==query.get('journey'))return
  const send=(type:string)=>parent.postMessage({type:'dimension:'+type,title:document.title},host)
  const fromHost=(e:MessageEvent)=>e.source===parent&&e.origin===host
  let pending=true
  document.body.dataset.mode='standby'
  return {
    get pending(){return pending},
    fail(){if(pending)send('failed')},
    async enter(car:Vehicle,controls:Controls){
      const data=await new Promise<Crossing>(resolve=>{
        const receive=(e:MessageEvent)=>{
          if(!fromHost(e)||e.data?.type!=='dimension:enter')return
          removeEventListener('message',receive)
          resolve(e.data)
        }
        addEventListener('message',receive)
        send('ready')
      })
      launchVelocity(car,data.speed)
      for(const code of data.held)controls.down(new KeyboardEvent('keydown',{code}))
      if(data.throttle){
        controls.down(new KeyboardEvent('keydown',{code:'ArrowUp'}))
        const release=(event:Event)=>{
          if(event instanceof MessageEvent&&(!fromHost(event)||event.data?.type!=='dimension:release'))return
          controls.up('ArrowUp')
          removeEventListener('message',release)
          removeEventListener('pointerdown',release)
        }
        addEventListener('message',release)
        addEventListener('pointerdown',release)
      }
      return data
    },
    presented(){
      pending=false
      document.body.dataset.mode='play'
      send('presented')
    }
  }
}
