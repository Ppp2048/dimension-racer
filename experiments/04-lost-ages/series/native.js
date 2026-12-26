import {ids,profile,tune} from './dynamics.js'
import {engine} from './sound.js'
import {roadVoice} from './road-voice.js'

const initial=new URLSearchParams(globalThis.location?.search).get('vehicle')
export const vehicle=()=>globalThis.document?.body?.dataset?.vehicle??initial
const stock={thrust:1,brake:1,grip:1,steer:1,drag:1,redline:8500,custom:false}
const cache=new Map()
export function handling(surface,id=vehicle()){
  if(!ids.includes(id))return stock
  const key=surface+'-'+id
  if(!cache.has(key)){
    const p=profile(id),coeff=tune(id,surface)
    // Sand already models surface drag and loose grip in world coordinates.
    const grip=surface==='sand'?coeff.grip/.59:coeff.grip
    cache.set(key,{...coeff,grip,redline:p.redline,custom:true})
  }
  return cache.get(key)
}

// Preserve tire noise and hits at a lower level underneath the selected
// voice. Both signals pass through the original echo and pause envelopes.
export function engineBus(ctx,master){
  const mix=ctx.createGain(),bed=ctx.createGain()
  bed.connect(mix)
  mix.connect(master)
  let last=null,voice
  const road=roadVoice(ctx,mix)
  return {mix,bed,wrap:send=>packet=>{
    const id=packet.vehicle??vehicle()
    if(last!==id){
      last=id
      voice?.stop()
      voice=ids.includes(id)?engine(ctx,mix,id):undefined
      bed.gain.setTargetAtTime(voice?.19:1,ctx.currentTime,.02)
    }
    send(packet)
    voice?.update({...packet,speed:packet.speed*83})
    road.update(id,packet.rpm,packet.power)
  }}
}
