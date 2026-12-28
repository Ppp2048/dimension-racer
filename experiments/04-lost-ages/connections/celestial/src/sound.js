import {engineBus} from '../series/native.js'
import {asset} from './assets.js'
// The simulation never depends on audio availability. An unsupported worklet
// falls back to an oscillator pair built from standard Web Audio nodes.
function fallback(ctx, master) {
  const gain = ctx.createGain()
  gain.gain.value = 0
  gain.connect(master)
  const tones = ['sine', 'triangle'].map(type => {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.connect(gain)
    osc.start()
    return osc
  })
  return ({ rpm, power }) => {
    const t = ctx.currentTime
    tones[0].frequency.setTargetAtTime(rpm / 30, t, 0.03)
    tones[1].frequency.setTargetAtTime(rpm / 15, t, 0.03)
    gain.gain.setTargetAtTime(0.025 + power * 0.044, t, 0.03)
  }
}

export class Sound {
  muted = false
  hits = 0

  reset(){
    this.hits=0
    this.score?.(0)
  }

  async start(video) {
    if (!window.AudioContext) return
    if (this.ctx) {
      if (this.ctx.state === 'suspended') await this.ctx.resume().catch(() => {})
      return
    }
    try {
      this.ctx = new AudioContext()
      this.master = this.ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 0.62
      // The exhaust pulses are asymmetric. Remove DC and subsonic rumble
      // before they reach speakers, especially during the shift transients.
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.value = 24
      this.master.connect(filter).connect(this.ctx.destination)
      if(video&&this.ctx.createMediaElementSource){
        this.film=this.ctx.createGain()
        this.film.gain.value=0
        this.ctx.createMediaElementSource(video).connect(this.film).connect(this.ctx.destination)
      }
      await this.ctx.resume()
    } catch {
      return
    }

    // The story lowers the car and the wind while someone speaks. Voices go beside them, not through them.
    let out=this.master
    if(this.story){
      this.world=this.ctx.createGain();this.world.connect(this.master);out=this.world
      this.fx=this.ctx.createGain();this.fx.gain.value=1.45;this.fx.connect(this.master)
    }
    const bus=engineBus(this.ctx,out)
    try {
      await this.ctx.audioWorklet.addModule(asset('engine-worklet.js'))
      const motor = new AudioWorkletNode(this.ctx, 'dimension-motor', {
        numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2]
      })
      motor.connect(bus.bed)
      this.send = bus.wrap(params => motor.port.postMessage(params))
    } catch {
      this.send = bus.wrap(fallback(this.ctx,bus.bed))
    }
  }

  // Short filtered reflections of the actual vortex sound continue over
  // the first few frames of the receiving motor. Never feed back dry audio.
  trail(){
    if(!this.film||this.reflections)return
    const ctx=this.ctx, filter=ctx.createBiquadFilter()
    filter.type='lowpass'
    filter.frequency.value=1700
    this.film.connect(filter)
    const bus=ctx.createGain()
    for(const [seconds,level] of [[.173,.29],[.319,.18],[.473,.105],[.637,.051]]){
      const tap=ctx.createDelay()
      tap.delayTime.value=seconds
      const gain=ctx.createGain()
      gain.gain.value=level
      filter.connect(tap).connect(gain).connect(bus)
    }
    bus.connect(ctx.destination)
    this.reflections={filter,bus}
  }

  clearTrail(){
    if(!this.reflections)return
    this.film.disconnect(this.reflections.filter)
    this.reflections.bus.disconnect()
    this.reflections=null
  }

  mix(blend,tail=1){
    this.blend=blend
    this.tail=tail
    if(!this.master)return
    const t=this.ctx.currentTime
    this.master.gain.setTargetAtTime(this.muted?0:.62*(1-blend),t,.029)
    this.film?.gain.setTargetAtTime(this.muted?0:blend*tail,t,.022)
  }

  setMuted(muted) {
    this.muted = muted
    this.mix(this.blend||0,this.tail??1)
  }

  update(d, input) {
    if(d.finale?.phase==='fallback'&&this.master&&!this.score)this.score=stormScore(this.ctx,this.master)
    this.score?.(d.finale?.phase==='fallback'&&!d.finale.struck?d.finale.exit:0)
    this.send?.({
      rpm: d.rpm,
      speed: d.speed / 83,
      power: d.shift || input.brake || input.handbrake ? 0 : Number(input.throttle) || 0,
      slip: d.slip,
      hit: d.hits > this.hits
    })
    this.hits = d.hits
  }
}

// Closing a menu or restarting a run must not let an old thunderclap fire.
// Shape three continuous voices from the shot clock instead of queuing timers.
function stormScore(ctx,master){
  const air=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const data=air.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const noise=ctx.createBufferSource()
  noise.buffer=air
  noise.loop=true
  const crack=ctx.createBiquadFilter()
  crack.type='lowpass'
  noise.connect(crack)
  function voice(source){
    const gain=ctx.createGain()
    gain.gain.value=0
    source.connect(gain).connect(master)
    return value=>gain.gain.setTargetAtTime(value,ctx.currentTime,.017)
  }
  const hiss=voice(crack)
  const hum=ctx.createOscillator(),bass=ctx.createOscillator()
  hum.type='triangle'
  const rise=voice(hum),rumble=voice(bass)
  for(const o of [noise,hum,bass])o.start()
  return t=>{
    const now=ctx.currentTime
    const hit=t<.48?0:Math.exp(-(t-.48)*4.2)
    const power=t>0&&t<.48?t/.48:0
    hum.frequency.setTargetAtTime(78+power*410,now,.023)
    bass.frequency.setTargetAtTime(38+18*power+hit*69,now,.027)
    crack.frequency.setTargetAtTime(258+power*3900+hit**3*11800,now,.012)
    hiss(power*.25+hit*.55)
    rise(power*.05)
    rumble(.104*power+hit*.44)
  }
}
