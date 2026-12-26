import type {Sound} from '../strada-adoption/playable/audio/audio'

// Original synthesis. A single revolution loops at wheel speed. The pop and
// escaping air are one-shot, including when multiple tyres fail together.
export function tyreClip(ctx:BaseAudioContext,hiss:boolean){
 const clip=ctx.createBuffer(1,Math.round(ctx.sampleRate*(hiss?.86:.18)),ctx.sampleRate)
 const a=clip.getChannelData(0)
 let seed=7163,low=0
 for(let i=0;i<a.length;i++){
   seed=(seed*16807)%2147483647
   const n=seed/1073741824-1
   low+=(n-low)*Math.min(1,4300/ctx.sampleRate)
   const t=i/ctx.sampleRate
   const pop=(low*1.2+.42*Math.sin(t*570))*Math.exp(-52*t)
   const leak=(n-low)*.135*Math.exp(-3.7*t)*(1-Math.exp(-42*t))
   const rubber=(.26*Math.sin(345*t)+low*.7)*Math.exp(-44*t)+low*.28*Math.exp(-105*Math.abs(t-.038))
   a[i]=(hiss?pop+leak:rubber)*Math.min(1,t*700,(a.length-1-i)*180/ctx.sampleRate)
 }
 return clip
}
export class TyreSound{
 private bus?:GainNode
 private roll?:AudioBufferSourceNode
 private level?:GainNode
 private last=0
 update(sound:Sound,pops:number,flat:boolean,velocity:number){
   const ctx=sound.context
   const burst=pops>this.last
   this.last=pops
   if(!ctx||sound.mode==='off'||ctx.state!=='running')return
   const now=ctx.currentTime
   if(!flat&&!burst){
     if(this.roll){
       this.level!.gain.setTargetAtTime(0,now,.009)
       this.roll.stop(now+.06)
       this.roll=undefined
       this.bus?.gain.setTargetAtTime(0,now,.018)
     }
     return
   }
   if(!this.bus){
     this.bus=ctx.createGain()
     this.bus.gain.value=0
     this.bus.connect(ctx.destination)
   }
   const volume=sound.muted?0:sound.volumes.master*sound.volumes.effects*.0001
   this.bus.gain.setTargetAtTime(volume,now,.006)
   if(burst&&volume){
     const air=ctx.createBufferSource()
     air.buffer=tyreClip(ctx,true)
     air.connect(this.bus);air.start()
   }
   if(!this.roll){
     const src=this.roll=ctx.createBufferSource()
     src.buffer=tyreClip(ctx,false);src.loop=true
     const g=this.level=ctx.createGain()
     g.gain.value=0
     src.connect(g).connect(this.bus)
     src.onended=()=>{src.disconnect();g.disconnect()}
     src.start()
   }
   const speed=Math.abs(velocity)
   this.roll.playbackRate.setTargetAtTime(Math.max(.12,.18*speed/2.13),now,.035)
   this.level!.gain.setTargetAtTime(Math.min(.78,Math.max(0,speed-.45)*.16),now,.024)
 }
}
