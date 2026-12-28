import {engineBus,vehicle} from '../series/native.js'
import {mouthOpen} from './desert.js'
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

  reset(s){
    this.hits=0
    this.previous=s
    this.burst?.stop()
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
      // Filtered noise separates wind howl and low stone-on-stone motion.
      const wind=this.ctx.createBuffer(1,this.ctx.sampleRate*3,this.ctx.sampleRate)
      const samples=wind.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
      const source=this.ctx.createBufferSource()
      source.buffer=wind
      source.loop=true
      this.sand=this.ctx.createBiquadFilter()
      this.sand.type='bandpass'
      this.sand.Q.value=.55
      this.roar=this.ctx.createGain()
      this.roar.gain.value=0
      source.connect(this.sand).connect(this.roar)
      // The story lowers the car and the wind while someone speaks. Voices go beside them, not through them.
      let last=this.master
      if(this.story){
        this.world=this.ctx.createGain();this.world.connect(this.master)
        this.fx=this.ctx.createGain();this.fx.gain.value=1.95;this.fx.connect(this.master)
        // A shout over a storm is still never louder than a loudspeaker can go. The trim undoes the browser's make-up gain.
        const top=this.ctx.createDynamicsCompressor(),even=this.ctx.createGain()
        top.threshold.value=-3;top.knee.value=0;top.ratio.value=20;top.attack.value=.001;top.release.value=.09;even.gain.value=.84
        this.master.connect(top).connect(even);last=even
      }
      this.roar.connect(this.world??this.master)
      source.start()
      last.connect(filter).connect(this.ctx.destination)
      await this.ctx.resume()
    } catch {
      return
    }

    // The source motor stays live. This context only adds local sand,
    // wind and gate sounds when a driving session is already audible.
    if(this.motor)return
    const out=this.world??this.master,bus=engineBus(this.ctx,out)
    try {
      await this.ctx.audioWorklet.addModule(asset('engine-worklet.js'))
      const motor = new AudioWorkletNode(this.ctx, 'dimension-motor', {
        numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2]
      })
      motor.connect(bus.bed)
      const delay=this.ctx.createDelay()
      delay.delayTime.value=.098
      this.echo=this.ctx.createGain()
      this.echo.gain.value=0
      bus.mix.connect(delay).connect(this.echo).connect(out)
      const returnGain=this.ctx.createGain()
      returnGain.gain.value=.47
      delay.connect(returnGain).connect(delay)
      this.send = bus.wrap(params => motor.port.postMessage(params))
    } catch {
      this.send = bus.wrap(fallback(this.ctx,bus.bed))
    }
  }

  setMuted(muted) {
    this.muted = muted
    this.motor?.postMessage({muted})
    this.master?.gain.setTargetAtTime(muted ? 0 : 0.62, this.ctx.currentTime, 0.018)
  }

  update(d,input){
    if(this.sand){
      const gate=mouthOpen(d.x,d.s)
      const stone=4*gate*(1-gate)*Math.min(1,d.speed/12)
      this.sand.frequency.setTargetAtTime(270+790*d.storm-195*stone,this.ctx.currentTime,.12)
      this.roar.gain.setTargetAtTime(.023+d.speed*.0014+d.storm*.45+stone*1.4,this.ctx.currentTime,.09)
    }
    this.echo?.gain.setTargetAtTime(.1+d.storm*.31,this.ctx.currentTime,.17)
    const packet={
      vehicle:vehicle(),
      rpm: d.rpm,
      speed: d.speed / 83,
      power: d.shift || input.brake || input.handbrake ? 0 : Number(input.throttle) || 0,
      slip: d.slip,
      hit: d.hits > this.hits
    }
    if(this.motor)this.motor.postMessage({...packet,muted:this.muted,echo:.1+d.storm*.31})
    else this.send?.(packet)
    this.hits = d.hits
  }
}
