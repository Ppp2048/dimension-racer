// Adapted from cars@3c683b8, series/{recordings,sound}.js. See ENGINES.md.
// Index order is the Tour roster in chapters.mjs. Only the eight cars from
// that branch have recordings. The Porsche keeps its native 6S worklet.
export const engines=['porsche','obsidian','carbon','fastback','zonda','nocturne','aventador','amg','hybrid','daytona']
// Audio targets only. All drivers report the same 917–7200 virtual gearbox.
// idle, top, spin rise in RPM, grip recovery in seconds, body Hz, body dB,
// intake presence Hz, presence dB, lift-off intensity. See OPENING.md.
const profiles={
  porsche:  [880,7200, 760,.15,  0,  0,   0,  0,.38],
  obsidian: [760,7500, 970,.21,148,2.0,1070,2.7,.66],
  carbon:   [940,8500,1240,.12,246,1.5,2030,3.2,.48],
  fastback: [710,6000, 840,.28,116,2.7, 780,1.7,.88],
  zonda:    [990,8000,1220,.14,355,1.4,2380,4.4,.69],
  nocturne: [790,7100,1140,.24,185,1.2,1440,2.6,.58],
  aventador:[920,8500,1050,.17,312,2.4,1660,3.6,.81],
  amg:      [890,7600, 930,.19,154,2.5,1220,3.1,.76],
  hybrid:   [840,6100, 510,.11,215,1.1,1850,1.6,.19],
  daytona:  [960,9500,1360,.13,488,1.6,2940,3.8,.54]
}
const unit=n=>Math.min(1,Math.max(0,n))

// Only the host's private copy of the audio packet is modified. No clocks,
// tyre state or shifts are written back to Jolt. Keep a single envelope
// through a world change, but forget stale transients after a suspension.
export class EngineResponse {
  constructor(id){
    this.profile=profiles[id]
    this.last=-1
    this.spin=this.tail=this.open=this.phase=0
  }
  update(p,time){
    const [idle,top,rise,release]=this.profile
    const crackle=this.profile[8]
    const pedal=unit(p[1]),cut=unit(p[9])
    const power=unit(p[2]),raw=p[0]
    const fresh=this.last<0||time-this.last>.35||time<this.last
    const dt=fresh?0:time-this.last
    this.last=time
    if(fresh){
      this.open=pedal
      this.spin=this.tail=this.phase=0
    }
    const rev=unit((raw-917)/(7200-917))
    const base=raw<917?raw*idle/917:idle+(top-idle)*rev
    // Lateral slip without contact, a raised handbrake at rest, or a
    // coasting skid shouldn't rev the engine on its own.
    const drift=unit((p[6]-.08)/.78)*unit(p[4]*3)*unit((p[3]*65-3)/8)
    // The slide input sets brake even under throttle. The pedal itself
    // separates a driven slide from a brake-only skid in this gearbox.
    const aim=drift*pedal*(1-cut)
    this.spin+=(aim-this.spin)*(1-Math.exp(-dt/(aim>this.spin?.065:release)))
    this.tail=this.tail*Math.exp(-dt/.24)+Math.max(0,this.open-pedal)*rev*(1-cut)
    this.open=pedal
    this.phase+=dt*(4.3+rev*5+rise*.001)*Math.PI*2
    const flutter=Math.sin(this.phase)*.62+Math.sin(this.phase*1.71)*.38
    const free=this.spin*(1-cut)
    const lift=unit(this.tail)*crackle*(1-pedal)*(1-cut)
    const blip=cut*unit(p[84])*(1-pedal)*320
    const flare=(rise*(1+flutter*.095)*free+blip)
    this.rpm=p[0]=Math.min(top,base+flare*unit((top-base)/rise))
    this.overrun=lift*(.59+.41*flutter)
    this.bite=free*(.76+.24*flutter)
    p[2]=unit(power*(1-.18*free)+.07*this.overrun)
    p[15]*=1+.075*this.bite+.095*this.overrun
  }
}

// Steadier portions of the supplied 24 kHz takes, in milliseconds. End
// points minimise waveform mismatch over an 18 ms overlap. Edit only the
// decoded buffer so both the credit trail and source WAVs stay intact.
const windows={
  'amg-1':[324,521.792], 'fastback-1':[135,456.625], 'nocturne-0':[326,609],
  'hybrid-0':[110,625.333], 'hybrid-1':[30,548.125], 'daytona-1':[14,341.458]
}
function loopWindow(buffer,name){
  const range=windows[name]
  const rate=buffer.sampleRate
  const first=range?Math.round(rate*range[0]/1000):0
  const last=range?Math.round(rate*range[1]/1000):buffer.length
  const n=Math.min(Math.round(rate*.018),Math.floor((last-first)/4))
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
    const samples=buffer.getChannelData(ch)
    // The hybrid's idle mic also picked up a conversation. Isolate its
    // 51/101 Hz motor bed before transposing it. Keep the upper take bright.
    if(name==='hybrid-0'){
      const alpha=1-Math.exp(-2*Math.PI*208/rate)
      for(let pass=0;pass<5;pass++){
        let low=0
        for(let i=0;i<last;i++)samples[i]=low+=alpha*(samples[i]-low)
      }
      for(let i=first;i<last;i++)samples[i]*=1.52
    }
    for(let j=0;j<n;j++){
      const w=.5-.5*Math.cos(Math.PI*j/(n-1))
      const end=last-n+j
      samples[end]+=(samples[first+j]-samples[end])*w
    }
  }
  return [(first+n)/rate,last/rate]
}

function colour(ctx,id,outlet,cabin){
  const [,,,,body,bodyGain,bite]=profiles[id]
  const make=(type,hz,db,q)=>{
    const f=ctx.createBiquadFilter()
    f.type=type;f.frequency.value=hz;f.gain.value=db;f.Q.value=q
    return f
  }
  const low=make('highpass',33,0,-3)
  const chest=make('peaking',body,bodyGain,1.1)
  const intake=make('peaking',bite,0,.83)
  outlet.connect(low).connect(chest).connect(intake).connect(cabin)
  return intake
}

// Two source takes per car. Pitch anchors are tuning estimates, not
// tachometer readings. Files and authors are listed in ENGINE-CREDITS.txt.
// The local build fills this with content-addressed takes after Vite emits the host.
export const supplied={}
export const donors={
  nocturne:['Toyota Supra A80',2140,3070],
  carbon:['McLaren P1 twin-turbo V8',2280,4360],
  fastback:['2021 Mustang Mach 1',1230,2950],
  amg:['Mercedes-AMG GT · Fi Exhaust',1950,4560],
  daytona:['Daytona SP3 · NOVITEC exhaust',2870,6210],
  zonda:['Pagani Huayra V12',1330,3160],
  hybrid:['2017 Acura NSX hybrid',2020,4880],
  aventador:['Lamborghini Aventador',1650,3020]
}
const limitPitchValue=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
function recording(ctx,destination,id,hiss){
 if(!Object.hasOwn(donors,id))return
 const custom=supplied[id]
 const [,low,high]=donors[id]
 const [idle,pull]=custom?.rpm??[low,high]
 let closed=false
 const nodes=[],abort=new AbortController()
 // At part throttle the exhaust loses upper harmonics. Keep the low
 // sample present at speed on overrun and ease back on the gas.
 const exhaust=ctx.createBiquadFilter()
 exhaust.type='lowpass'
 exhaust.Q.value=-3
 exhaust.frequency.value=4200
 exhaust.connect(destination)
 const files=custom?.tracks??[id+'-0.wav',id+'-1.wav']
 Promise.all(files.map(async filename=>{
   const response=await fetch(new URL(`./motors/audio/${filename}`,import.meta.url),{signal:abort.signal})
   if(!response.ok)throw Error(filename+' HTTP '+response.status)
   return ctx.decodeAudioData(await response.arrayBuffer())
 })).then(buffers=>{
   if(closed||ctx.state==='closed')return
   if(hiss&&buffers[2]){
     // Blend the recording's valve attack with a soft, descending pulse tail.
     // Both buffers were decoded at the live context rate. Schedule one source.
     const recorded=buffers[2].getChannelData(0),tail=hiss.getChannelData(0)
     // Let the intake breathe between the compressor pulses. The mic
     // picked up quite a sharp initial hiss, so leave room for the engine.
     for(let j=0;j<Math.min(recorded.length,tail.length);j++){
       const t=j/ctx.sampleRate
       const pulse=Math.cos(Math.PI*(t-.049)/(.092+.025*t))**4
       const opening=Math.max(0,1-t/.16)
       tail[j]=recorded[j]*(.065+.43*pulse+.16*opening)+tail[j]*(1-.53*opening)
     }
   }
   for(const buffer of buffers.slice(0,2)){
     const source=ctx.createBufferSource(),gain=ctx.createGain()
     // The private loops have already been aligned and crossfaded offline.
     const [seam,end]=custom?[0,buffer.duration]:loopWindow(buffer,id+'-'+nodes.length)
     source.buffer=buffer
     source.loopStart=seam
     source.loopEnd=end
     source.loop=true
     gain.gain.value=0
     source.connect(gain).connect(exhaust)
     source.start(0,seam)
     nodes.push({source,gain})
   }
 }).catch(e=>{if(!closed)console.warn('Using harmonic layer for '+id,e)})
 return {
   get ready(){return nodes.length===2&&!closed},
   get rates(){return nodes.map(n=>n.source.playbackRate.value)},
   update(rpm,power,bite,overrun){
     if(closed||nodes.length!==2)return
     const rev=limitPitchValue(Number(rpm)||900,650,10000)
     const load=limitPitchValue(Number(power)||0,0,1)
     const x=unit((rev-idle*.69)/(pull-idle*.69)+.095*load+.06*bite)
     const blend=x*x*(3-2*x)
     // The A80's second clip is a series of exhaust pops. Use it as a
     // short lift-off accent instead of looping it under sustained power.
     const mix=!custom&&id==='nocturne'?Math.min(.42,1.45*overrun):blend*(.91+.09*load)
     const cross=mix*Math.PI/2
     exhaust.frequency.setTargetAtTime(1850+2750*blend+4950*load+1700*bite+1500*overrun,ctx.currentTime,.039)
     const trim=id==='daytona'?.84:id==='amg'?.87:1
     const level=(.285+.39*load+.15*overrun)*(1+(trim-1)*blend)
     for(let i=0;i<2;i++){
       const {source,gain}=nodes[i]
       source.playbackRate.setTargetAtTime(limitPitchValue(rev/(i?pull:idle),custom?.21:.32,3.2),ctx.currentTime,.026)
       gain.gain.setTargetAtTime(level*(i?Math.sin(cross):Math.cos(cross)),ctx.currentTime,.035)
     }
   },
   stop(){
     if(closed)return
     closed=true
     abort.abort()
     if(!nodes.length)exhaust.disconnect()
     for(const {gain,source} of nodes){
       gain.gain.setTargetAtTime(0,ctx.currentTime,.01)
       source.onended=()=>{source.disconnect();gain.disconnect();exhaust.disconnect()}
       source.stop(ctx.currentTime+.08)
     }
   }
 }
}

// Harmonic balance at crank orders for a four-stroke motor. The final
// component models a turbocharger, intake resonance or electric drive.
const voices={
  // Fictional GT. Use a lower, uneven eight-cylinder variant of the branch voice.
  obsidian:[8,[.51,.75,.21,1,.32,.44,.21,.39],1.57,23],
  nocturne:[6,[.13,.23,1,.34,.14,.26],2.22,29],
  fastback:[8,[.47,.8,.32,1,.24,.34,.12,.26],1.22,0],
  carbon:[8,[.08,.42,.11,1,.11,.34,.1,.65],2.69,34],
  zonda:[12,[.09,.13,.48,.11,.08,1,.18,.26,.22,.07,.07,.53],2.34,0],
  aventador:[12,[.2,.16,.57,.19,.05,1,.15,.19,.53,.29,.09,.4],2.72,0],
  amg:[8,[.44,.88,.25,1,.37,.53,.3,.52],1.87,0],
  hybrid:[6,[.23,.26,1,.15,.26,.2],1.45,-18],
  daytona:[12,[.07,.07,.26,.12,.03,1,.09,.1,.24,.07,.11,.68],3.14,0],
}
// Parallel exhaust colour, mixed under the recorded takes. Keep the clean
// path for transients. Centre Hz, saturation, return gain, bite dB and
// optional burst frequency/length/level for boosted donor profiles.
const sport={
  carbon:   [730,4.1,.175,2.2,[2010,.81,.73]],
  fastback: [288,5.2,.212,2.7],
  zonda:    [1340,3.7,.172,2.5],
  nocturne: [520,4.8,.226,2.9,[1490,1,1]],
  aventador:[960,4.3,.185,2.2],
  amg:      [383,5.6,.181,2.5],
  hybrid:   [624,4.3,.165,2.3,[2430,.72,.49]],
  daytona:  [1580,3.6,.151,2.1]
}

// Keep pressure through a full-throttle upshift. Suppress the valve if the
// pedal was released during the cut itself. Discard stale charge on resume.
export class Boost {
  pressure=0
  last=-1
  release=0
  arm=false
  update(t,pedal,rev,shift){
    const dt=t-this.last
    this.last=t
    // Loading the launch straight can stall telemetry around the 2–3
    // shift. Keep established pressure only if the pedal is still down
    // at high RPM. Never replay a release that occurred in the gap.
    const held=this.arm&&pedal>.61&&rev>.5&&dt<.85
    if(dt<0||(dt>.36&&!held)||(shift>.05&&pedal<.61)){
      this.arm=false
      this.pressure=0
      this.release=0
      return 0
    }
    if(shift>.05){
      this.pressure*=Math.exp(-dt/.65)
      return 0
    }
    if(t<this.release)return 0
    const target=pedal*unit((rev-.15)*1.7)
    const stored=this.pressure
    this.pressure+=(target-stored)*(1-Math.exp(-dt/(target>stored?.16:.3)))
    if(pedal>.61&&this.pressure>.32)this.arm=true
    if(pedal>.31||!this.arm)return 0
    this.arm=false
    this.pressure=0
    this.release=t+.42
    return stored>.26?stored:0
  }
}

// One short original pressure-release sample per selected turbo profile.
// A smooth intake hiss breaks into progressively slower, softer pulses.
// Bake the envelopes at sample rate so a slow frame cannot smear the beats.
function surge(ctx,[pitch,length,level]){
  const rate=ctx.sampleRate
  const buffer=ctx.createBuffer(1,Math.ceil(.76*length*rate),rate)
  const data=buffer.getChannelData(0)
  let seed=3217
  const tau=2*Math.PI
  for(const [start,duration,weight,freq] of [[0,.161,.65,1.5],[.12,.091,1,1],[.219,.096,.81,.87],[.335,.11,.61,.75],[.469,.122,.39,.66],[.607,.139,.21,.57]]){
    const at=Math.floor(rate*start*length),n=Math.floor(rate*duration*length)
    let phase=0,lp=0,bp=0
    for(let i=0;i<n;i++){
      const u=i/n
      const hz=Math.min(rate*.12,pitch*freq*(1.19-.45*u))
      const a=2*Math.sin(Math.PI*hz/rate)
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const noise=seed/2147483648-1
      lp+=a*bp
      bp+=a*(noise-lp-.42*bp)
      phase+=tau*hz/rate
      const envelope=Math.sin(Math.PI*u**.69)**2
      data[at+i]+=level*weight*envelope*(.18*bp+.041*Math.sin(phase)+.048*noise)
    }
  }
  return buffer
}
function exhaustColour(ctx,id,input,output,hiss){
  const [hz,drive,amount,edge,boost]=sport[id]
  const shape=ctx.createWaveShaper(),band=ctx.createBiquadFilter(),wet=ctx.createGain()
  const curve=new Float32Array(1025)
  for(let j=0;j<curve.length;j++)curve[j]=Math.tanh((j/512-1)*drive)
  shape.curve=curve
  band.type='bandpass';band.Q.value=.91;band.frequency.value=hz
  wet.gain.value=0
  input.connect(shape).connect(band).connect(wet).connect(output)
  const valve=boost?new Boost():null
  return (time,load,rev,bite,lift,packet)=>{
    const pull=load*(.31+.69*rev)
    band.frequency.setTargetAtTime(hz*(.67+.62*rev),time,.037)
    wet.gain.setTargetAtTime(amount*(pull+.29*bite+.45*lift),time,.022)
    const pressure=valve?.update(time,packet[1],rev,packet[9])
    if(pressure){
      const jet=ctx.createBufferSource(),gain=ctx.createGain()
      jet.buffer=hiss
      jet.playbackRate.value=.87+.21*pressure
      gain.gain.value=.45+.94*pressure
      jet.connect(gain).connect(output)
      jet.onended=()=>{jet.disconnect();gain.disconnect()}
      jet.start()
    }
    return pull*edge
  }
}

export function engine(ctx,destination,id){
  const [cylinders,partials,tone,whistle]=voices[id]
  const [,redline,,,,,,presence]=profiles[id]
  const outlet=ctx.createGain(),cabin=ctx.createBiquadFilter()
  outlet.gain.value=0
  cabin.type='lowpass'
  cabin.Q.value=-3
  cabin.frequency.value=16000
  const intake=colour(ctx,id,outlet,cabin)
  cabin.connect(destination)
  const motor=ctx.createOscillator(),air=ctx.createOscillator(),level=ctx.createGain(),whine=ctx.createGain(),pipe=ctx.createBiquadFilter()
  const b=new Float32Array(id==='obsidian'?97:partials.length*2+1)
  partials.forEach((v,i)=>b[2*i+2]=v)
  // Uneven bank pulses add half-orders to the cross-plane V8s.
  if(id==='fastback'||id==='amg'||id==='obsidian'){b[3]=.35;b[5]=.29;b[7]=.25}
  if(id==='obsidian'){
    // Short, uneven exhaust pulses above the GT's original bass voicing.
    // Alternate banks over two crank rotations. Enrich the GT on load.
    for(let k=17;k<b.length;k++){
      let sum=0
      for(const firing of [0,1.013,2.97,6.01])sum+=Math.cos(k*firing*Math.PI/4)
      b[k]=sum*.16*(1-k/97)**1.4
    }
  }
  motor.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(b.length),b))
  level.gain.value=whine.gain.value=0
  pipe.type='lowpass'
  pipe.Q.value=.62
  motor.connect(pipe).connect(level).connect(outlet)
  air.connect(whine).connect(outlet)
  motor.start()
  air.start()
  let stopped=false
  const dry=sport[id]?ctx.createGain():outlet
  const hiss=sport[id]?.[4]?surge(ctx,sport[id][4]):null
  const boost=sport[id]?exhaustColour(ctx,id,dry,outlet,hiss):null
  if(boost)dry.connect(outlet)
  const take=recording(ctx,dry,id,hiss)
  return {
    get rates(){return take?.rates??[]},
    update(packet,{bite,overrun}){
      if(stopped)return
      const rpm=packet[0],speed=packet[3]*65
      const power=packet[1]*.63+packet[2]*.37
      const cut=1-.7*Math.min(1,Math.max(0,packet[9]))
      const inside=packet[14]>.5
      // The GT has no recording bed. Match its quieter oscillator to the rest of the fleet.
      const gain=packet[15]*packet[19]*packet[10]*cut*(id==='obsidian'?2.18:1)
      outlet.gain.setTargetAtTime(gain,ctx.currentTime,.024)
      cabin.frequency.setTargetAtTime(inside?1700:16000,ctx.currentTime,.06)
      const t=ctx.currentTime,load=Math.min(1,Math.max(0,Number(power)))
      const hz=Math.max(700,Math.min(redline,rpm))/60
      const rev=unit(rpm/redline)
      const edge=boost?.(t,load*cut,rev,bite,overrun,packet)??0
      intake.gain.setTargetAtTime(presence*(.24+.76*load)+1.7*bite+1.3*overrun+edge,t,.032)
      take?.update(Math.min(redline,rpm),load*cut,bite,overrun)
      motor.frequency.setTargetAtTime(hz*.5,t,.027)
      const bark=id==='obsidian'?145+load*1520:0
      pipe.frequency.setTargetAtTime(145+bark+tone*hz*(cylinders*.5+load*3.5+2*bite+overrun),t,.038)
      const bed=take?.ready?(id==='nocturne'?.43:id==='hybrid'?.26:.16):1
      level.gain.setTargetAtTime(bed*(1+.22*edge)*(.043+.074*load+.011*bite+.028*overrun),t,.035)
      const electric=whistle<0
      air.frequency.setTargetAtTime(electric?175+Math.abs(speed*whistle):410+hz*whistle,t,.14)
      whine.gain.setTargetAtTime(whistle?(load+(electric?0:overrun*.83))*(electric?.013:.006)*Math.min(1,hz/70):0,t,.08)
    },
    stop(){
      if(stopped)return
      stopped=true
      take?.stop()
      for(const gain of [level,whine,outlet])gain.gain.setTargetAtTime(0,ctx.currentTime,.01)
      motor.stop(ctx.currentTime+.07)
      air.stop(ctx.currentTime+.07)
      motor.onended=()=>{if(boost)dry.disconnect();level.disconnect();whine.disconnect();outlet.disconnect();cabin.disconnect()}
    }
  }
}
