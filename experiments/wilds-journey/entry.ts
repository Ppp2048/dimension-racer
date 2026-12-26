import type {Drive} from '../jolt-vehicle-integration/drive.ts'
import {dt} from '../jolt-vehicle-integration/vehicle.ts'
import type {Sample} from '../strada-adoption/playable/session.ts'
import {world,returnPortal} from './journey.ts'

export const lockSeconds=.6
export class Entry {
  readonly duration:number
  private fired=false
  private ticks=0
  private start=0
  private gas=0
  constructor(seconds=lockSeconds){
    if(!Number.isFinite(seconds)||seconds<=0)throw Error('Invalid portal time')
    this.duration=Math.max(1,Math.round(seconds/dt))
  }
  get locked(){return this.ticks>0}
  get progress(){return this.locked?1-this.ticks/this.duration:0}
  get status(){return {locked:this.locked,progress:this.progress,fired:this.fired,start:this.start,remaining:this.ticks}}
  step(d:Drive,requested:Sample,simulate:(input:Sample)=>void){
    const speed=d.car.speed
    if(!this.fired&&speed>0&&d.remaining<=Math.min(16,.21*speed)&&returnPortal(d)){
      this.fired=true
      this.ticks=this.duration
      this.start=d.tick
      this.gas=Math.max(0,Math.min(1,d.appliedGas))
    }
    if(!this.locked)return simulate(requested)
    try{
      const p=Math.min(1,this.progress*2.4),ease=p*p*(3-2*p)
      // Feed the existing pursuit controller. The full vehicle, tyres and contacts
      // stay live. No pose writes, velocity resets or synthetic accelerator events.
      const target=speed<5?.43:.21
      simulate({gas:this.gas+(target-this.gas)*ease,turn:0,assist:true,choice:-1,slide:false,boost:false,recover:false})
      this.ticks--
      if(world(d.lane)==='lost-ages')this.ticks=0
    }catch(error){
      this.ticks=0
      throw error
    }
  }
}
export let entry=new Entry()
export function resetEntry(){entry=new Entry()}
