import {profile} from './dynamics.js'

// Harmonic balance at crank orders for a four-stroke motor. The final
// component models a turbocharger, intake resonance or electric drive.
const voices={
  nocturne:[6,[.13,.23,1,.34,.14,.26],2.22,29],
  fastback:[8,[.47,.8,.32,1,.24,.34,.12,.26],1.22,0],
  carbon:[8,[.08,.42,.11,1,.11,.34,.1,.65],2.69,34],
  zonda:[12,[.09,.13,.48,.11,.08,1,.18,.26,.22,.07,.07,.53],2.34,0],
  aventador:[12,[.2,.16,.57,.19,.05,1,.15,.19,.53,.29,.09,.4],2.72,0],
  amg:[8,[.44,.88,.25,1,.37,.53,.3,.52],1.87,0],
  hybrid:[6,[.23,.26,1,.15,.26,.2],1.45,-18],
  daytona:[12,[.07,.07,.26,.12,.03,1,.09,.1,.24,.07,.11,.68],3.14,0],
}
export function engine(ctx,destination,id){
  const [cylinders,partials,tone,whistle]=Object.hasOwn(voices,id)?voices[id]:voices.nocturne
  const {redline}=profile(id)
  const motor=ctx.createOscillator(),air=ctx.createOscillator(),level=ctx.createGain(),whine=ctx.createGain(),pipe=ctx.createBiquadFilter()
  const b=new Float32Array(partials.length*2+1)
  partials.forEach((v,i)=>b[2*i+2]=v)
  // Uneven bank pulses add half-orders to the two cross-plane V8s.
  if(id==='fastback'||id==='amg'){b[3]=.35;b[5]=.29;b[7]=.25}
  motor.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(b.length),b))
  level.gain.value=whine.gain.value=0
  pipe.type='lowpass'
  pipe.Q.value=.62
  motor.connect(pipe).connect(level).connect(destination)
  air.connect(whine).connect(destination)
  motor.start()
  air.start()
  let stopped=false,sample
  const recording=ctx.createGain()
  recording.gain.value=0
  if(id==='aventador'&&globalThis.location?.protocol?.startsWith('http')){
    recording.connect(destination)
    fetch(new URL('aventador-engine.wav',document.baseURI)).then(r=>{
      if(!r.ok)throw Error('Aventador sample unavailable')
      return r.arrayBuffer()
    }).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
      if(stopped||ctx.state==='closed')return
      sample=ctx.createBufferSource()
      sample.buffer=buffer
      sample.loop=true
      sample.connect(recording)
      sample.start()
    }).catch(e=>console.warn('Engine recording unavailable',e))
  }
  return {update({rpm=900,power=0,speed=0,slip=0}={}){
    if(stopped)return
    const t=ctx.currentTime,load=Math.min(1,Math.max(0,Number(power)))
    const hz=Math.max(700,Math.min(redline,rpm))/60
    if(sample){
      sample.playbackRate.setTargetAtTime(Math.max(.65,Math.min(2.7,hz/27.5)),t,.08)
      recording.gain.setTargetAtTime(.29+.43*load,t,.045)
    }
    motor.frequency.setTargetAtTime(hz*.5,t,.027)
    pipe.frequency.setTargetAtTime(145+tone*hz*(cylinders*.5+load*3.5),t,.038)
    level.gain.setTargetAtTime((sample?.46:1)*(.043+.074*load+.008*Math.min(1,slip)),t,.035)
    const electric=whistle<0
    air.frequency.setTargetAtTime(electric?175+Math.abs(speed*whistle):410+hz*whistle,t,.14)
    whine.gain.setTargetAtTime(whistle?load*(electric?.013:.006)*Math.min(1,hz/70):0,t,.08)
  },stop(){
    if(stopped)return
    stopped=true
    if(sample)sample.stop(ctx.currentTime+.07)
    for(const gain of [level,whine,recording])gain.gain.setTargetAtTime(0,ctx.currentTime,.01)
    motor.stop(ctx.currentTime+.07)
    air.stop(ctx.currentTime+.07)
    motor.onended=()=>{level.disconnect();whine.disconnect();recording.disconnect()}
  }}
}
