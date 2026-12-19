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
      const delay=this.ctx.createDelay()
      delay.delayTime.value=.098
      this.echo=this.ctx.createGain()
      this.echo.gain.value=0
      motor.connect(delay).connect(this.echo).connect(this.master)
      const returnGain=this.ctx.createGain()
      returnGain.gain.value=.47
      delay.connect(returnGain).connect(delay)
      this.send = params => motor.port.postMessage(params)
    } catch {
      this.send = fallback(this.ctx, this.master)
    }
  }

  setMuted(muted) {
    this.muted = muted
    this.master?.gain.setTargetAtTime(muted ? 0 : 0.62, this.ctx.currentTime, 0.018)
  }

  update(d,input){
    this.echo?.gain.setTargetAtTime(.1+d.storm*.31,this.ctx.currentTime,.17)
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
