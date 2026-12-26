import type {Sound} from '../strada-adoption/playable/audio/audio'

// One distant snap on approach and its low rolling tail on the receiving
// audio context. Never wake audio on a preload or a cold Glitched start.
export function storm(){
 let played=false,volume:GainNode|undefined
 return (sound:Sound,tail:boolean,trigger:boolean)=>{
   const ctx=sound.context
   if(!ctx||sound.mode==='off')return
   const level=sound.muted?0:sound.volumes.master*sound.volumes.effects*.0001
   if(volume)volume.gain.setTargetAtTime(level,ctx.currentTime,.018)
   if(played||!trigger)return
   played=true
   if(!level||ctx.state!=='running')return
   const duration=tail?2.45:1.2
   const clip=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate)
   const samples=clip.getChannelData(0)
   let seed=317,low=0,mid=0
   for(let i=0;i<samples.length;i++){
     const t=i/ctx.sampleRate
     seed=(seed*16807)%2147483647
     const n=seed/1073741824-1
     low+=(n-low)*Math.min(.5,870/ctx.sampleRate)
     mid+=(n-mid)*Math.min(.75,5400/ctx.sampleRate)
     const boom=(.61+.19*Math.cos(t*23)+.18*Math.sin(t*38))*Math.exp(-t*(tail?1.65:3.2))
     const crack=tail?0:(n*.22+mid*.56)*(Math.exp(-39*t)+.56*Math.exp(-67*Math.abs(t-.089)))
     samples[i]=Math.tanh(low*4.6*boom+crack)*Math.min(t*410,1,(duration-t)*30)
   }
   const source=ctx.createBufferSource()
   source.buffer=clip
   volume=ctx.createGain()
   const output=volume
   output.gain.value=level
   source.connect(output).connect(ctx.destination)
   source.onended=()=>{source.disconnect();output.disconnect();volume=undefined}
   source.start()
 }
}
