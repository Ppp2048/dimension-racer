import {FramePacer} from './pacing'
import {Controls} from './input'

const query=new URLSearchParams(location.search)
const original=query.has('original')
const rate=query.get('limit')==='30'?30:query.get('limit')==='0'?0:60
const pacer=new FramePacer()
const stage={
  native:query.has('native'),
  controls:original?undefined:new Controls(),
  reset:()=>pacer.reset(),
  present:(now:number)=>original||pacer.present(now,rate)
}
Object.assign(window,{driveStage:stage})
await import('../presentation-prototype/main')
export type Stage=typeof stage
