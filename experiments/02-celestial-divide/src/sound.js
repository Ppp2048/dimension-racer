import {HIT,RELEASE,ramp} from './finale.js'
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

  async start() {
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
      await this.ctx.resume()
    } catch {
      return
    }

    try {
      await this.ctx.audioWorklet.addModule(asset('engine-worklet.js'))
      const motor = new AudioWorkletNode(this.ctx, 'dimension-motor', {
        numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2]
      })
      motor.connect(this.master)
      this.send = params => motor.port.postMessage(params)
    } catch {
      this.send = fallback(this.ctx, this.master)
    }
  }

  setMuted(muted) {
    this.muted = muted
    this.master?.gain.setTargetAtTime(muted ? 0 : 0.62, this.ctx.currentTime, 0.018)
  }

  update(d, input) {
    if(d.finale&&this.master&&!this.score)this.score=stormScore(this.ctx,this.master)
    this.score?.(d.finale?.time||0)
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
    const pull=ramp(t,1.3,RELEASE),fly=ramp(t,RELEASE,HIT)
    const hit=t<HIT?0:Math.exp(-(t-HIT)*4.2)
    const power=pull*(1-ramp(t,HIT-.03,HIT+.08))
    hum.frequency.setTargetAtTime(78+pull*177+fly*614,now,.023)
    bass.frequency.setTargetAtTime(38+18*power+hit*69,now,.027)
    crack.frequency.setTargetAtTime(258+power*fly*3900+hit**3*11800,now,.012)
    hiss(power*(.13+.19*fly)+hit*.55)
    rise(power*(.05+.07*fly))
    rumble(.104*power+hit*.44)
  }
}
