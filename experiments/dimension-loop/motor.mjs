// Keep one instance of the existing car worklet alive while WebGL frames
// are exchanged. Only the active driver supplies telemetry. Local effects
// (thunder, voice and damage) keep their own spatial context.
import {engine,engines,EngineResponse} from './engines.mjs'
export function motorBus(inspect){
 let profile,voice,response
 let ctx,node,volume,ready,paused=false,muted=false,master=0,duck=1,last=-1,stats
 function apply(release=false){
   if(!volume)return
   const target=paused||muted||document.hidden?0:master*duck
   if(last===target)return
   volume.gain.setTargetAtTime(target,ctx.currentTime,target===0?.018:release?.18:duck<1?.24:.04)
   last=target
 }
 function connect(){
   if(ready)return ready
   return ready=(async()=>{
     try{
       ctx=new AudioContext({latencyHint:'interactive'})
       if(!ctx.audioWorklet)throw Error('AudioWorklet not available')
       void ctx.resume().catch(()=>{})
       const [{bank}]=await Promise.all([import('./dsp.js'),ctx.audioWorklet.addModule('/wilds/worklet.js')])
       node=new AudioWorkletNode(ctx,'dimension-six',{
         numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:bank(ctx.sampleRate)
       })
       volume=ctx.createGain()
       volume.gain.value=0
       node.connect(volume).connect(ctx.destination)
       if(inspect)node.port.onmessage=e=>{stats=e.data}
       return true
     }catch(error){
       console.warn('Using per-chapter audio',error)
       void ctx?.close()
       return false
     }
   })()
 }
 document.addEventListener('visibilitychange',apply)
 // With direct chapter links the gesture can originate inside the active
 // cross-site driver. The parent receives activation but not its key event.
 let unlocking=false
 const unlock=()=>{
   if(ctx?.state!=='suspended'||unlocking||!navigator.userActivation?.hasBeenActive)return
   unlocking=true
   void ctx.resume().catch(()=>{}).finally(()=>{unlocking=false})
 }
 for(const event of ['keydown','pointerdown'])addEventListener(event,unlock)
 if(inspect)window.tourAudio=()=>({stats,state:ctx?.state,gain:volume?.gain.value,duck,profile,rpm:response?.rpm,spin:response?.spin,overrun:response?.overrun,rates:voice?.rates??[]})
 return {
   connect,
   select(model){
     const id=engines[model]
     if(!node||!id||profile===id)return
     voice?.stop()
     profile=id
     response=new EngineResponse(id)
     voice=id==='porsche'?undefined:engine(ctx,volume,id)
   },
   reset(){master=0;duck=1;paused=muted=false;apply()},
   mute(on){muted=on;apply()},
   pause(on){paused=on;apply()},
   flight(on){duck=on?.16:1;apply()},
   update({packet,gain}){
     if(!node||!(packet instanceof Float32Array)||packet.length!==103||!Number.isFinite(gain))return
     unlock()
     const release=duck!==1
     duck=1
     master=Math.max(0,Math.min(1,gain))
     apply(release)
     // A structured clone belongs to this host. Reduce only the shared
     // motor layer. Keep impacts, tyres, wind and road at their own levels.
     response?.update(packet,ctx.currentTime)
     if(voice){
       voice.update(packet,response)
       packet[15]*=profile==='obsidian'?.34:.12
     }
     node.port.postMessage(packet)
   }
 }
}
