import {Synth} from './dsp.js'

class VehicleProcessor extends AudioWorkletProcessor {
  constructor(options){
    super()
    this.synth=new Synth(sampleRate,options.processorOptions)
    this.blocks=this.gaps=this.peak=0
    this.port.onmessage=e=>{
      if(e.data===null)this.done=true
      else this.synth.set(e.data)
    }
  }
  process(_,outputs){
    if(this.done)return false
    const [L,R]=outputs[0]
    if(this.blocks&&currentFrame!==this.next)this.gaps++
    this.next=currentFrame+L.length
    this.synth.process(L,R)
    this.peak=Math.max(this.peak,Math.abs(L[0]),Math.abs(R[0]))
    if(++this.blocks%64===0){
      this.port.postMessage({blocks:this.blocks,gaps:this.gaps,peak:this.peak,rpm:this.synth.x[0]})
      this.peak=0
    }
    return true
  }
}
registerProcessor('dimension-six',VehicleProcessor)
