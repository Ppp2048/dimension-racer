import {AudioContext as ThreeAudio, type Camera} from 'three'
import {VehicleAudio,levels} from '../../../presentation-prototype/audio/mixer'
import {Powertrain} from '../../../presentation-prototype/audio/signal'
import type {Drive} from '../../../jolt-vehicle-integration/drive'
import moduleUrl from './worklet.js?worker&url'
import {bank} from './dsp.js'

export type Backend='off'|'original'|'worklet'
export class Sound {
  constructor(private readonly forward?:(packet:Float32Array,gain:number)=>void){}
  mode:Backend='off'
  context?:AudioContext
  private output?:GainNode
  private node?:AudioWorkletNode
  private legacy?:VehicleAudio
  private packet=new Float32Array(103)
  private copy=new Powertrain()
  private lastGear=0
  private paused=false
  muted=false
  volumes={...levels}
  stats={blocks:0,gaps:0,peak:0,rpm:0}
  error=''
  async start(mode:Backend){
    if(mode==='off')return
    try{
      const ctx=this.context=new AudioContext({latencyHint:'interactive'})
      void ctx.resume().catch(()=>{})
      if(mode==='worklet'&&this.forward){
        // The linked Tour owns a continuous worklet across chapter changes.
        this.mode=mode
        return
      }
      if(mode==='worklet'){
        try{
          if(!ctx.audioWorklet||!window.AudioWorkletNode)throw Error('AudioWorklet unavailable')
          await ctx.audioWorklet.addModule(moduleUrl)
          if(ctx!==this.context)return
          const node=this.node=new AudioWorkletNode(ctx,'dimension-six',{
            numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:bank(ctx.sampleRate)
          })
          node.onprocessorerror=()=>{if(this.node===node)this.fallback(ctx,'Processor failed')}
          node.port.onmessage=e=>{this.stats=e.data}
          this.output=ctx.createGain()
          this.output.gain.value=0
          node.connect(this.output).connect(ctx.destination)
          this.mode='worklet'
          this.apply()
          return
        }catch(e){this.fallback(ctx,String(e))}
      }else this.fallback(ctx,'')
    }catch(e){this.error=String(e);this.close()}
  }
  private release(){
    if(this.node){
      this.node.onprocessorerror=null
      this.node.port.postMessage(null)
      this.node.port.close()
      this.node.disconnect()
      this.output?.disconnect()
      this.node=this.output=undefined
    }
  }
  private fallback(ctx:AudioContext,reason:string){
    if(ctx!==this.context)return
    this.release()
    this.error=reason
    ThreeAudio.setContext(ctx)
    this.legacy=new VehicleAudio()
    this.mode='original'
    this.legacy.state(true)
    this.apply()
    if(this.paused)this.pause()
  }
  apply(){
    this.legacy?.volumes(this.volumes,!this.muted)
    if(this.output&&this.context)this.output.gain.setTargetAtTime(this.muted?0:this.volumes.master*.008,this.context.currentTime,.015)
  }
  update(d:Drive,s:Powertrain,camera:Camera,cabin:boolean){
    if(this.legacy){
      // The original mixer consumes its own event latches and just these pose fields.
      const {p,q}=d.car.pose
      const snapshot={car:{pose:{p:p.clone(),q:q.clone()}},course:{dimension:d.course.dimension}} as Drive
      this.legacy.update(snapshot,Object.assign(this.copy,s),camera,cabin)
    }
    if(!this.node&&!this.forward)return
    const p=this.packet,v=this.volumes
    p[0]=s.rpm;p[1]=s.throttle;p[2]=s.load;p[3]=Math.min(s.speed/65,1.44)
    p[4]=s.rolling;p[6]=s.slip;p[8]=s.strike;p[9]=s.shiftCut;p[10]=1
    p[13]=Number(s.gear<0);p[14]=Number(cabin);p[19]=cabin?.84:1
    p[15]=v.engine/100;p[16]=v.effects/100;p[17]=v.environment/100
    p[82]=s.gear;p[83]=s.shiftCut
    if(s.gear!==this.lastGear)p[84]=Number(s.gear<this.lastGear)
    this.lastGear=s.gear;p[85]=s.brake
    if(this.forward)this.forward(p,this.muted?0:v.master*.008)
    else this.node?.port.postMessage(p)
  }
  pause(){this.paused=true;void this.context?.suspend().catch(()=>{})}
  resume(){this.paused=false;void this.context?.resume().catch(()=>{})}
  inspect(){
    const c=this.context
    const stats=(c as (AudioContext & {playbackStats?:{underrunEvents:number,underrunDuration:number}})|undefined)?.playbackStats
    return {mode:this.mode,error:this.error,state:c?.state,rate:c?.sampleRate,stats:this.stats,
      underruns:stats?.underrunEvents??null,underrunSeconds:stats?.underrunDuration??null,
      legacy:this.legacy?.inspect(),packet:Array.from(this.packet),gain:this.output?.gain.value}
  }
  close(){
    this.release()
    this.legacy=undefined
    void this.context?.close().catch(()=>{})
    this.context=undefined;this.mode='off'
  }
}
