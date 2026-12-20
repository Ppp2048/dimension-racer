import {CAPTURE,ramp} from './course.js'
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
    this.arrivalLevel=1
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
    this.master?.gain.setTargetAtTime(muted ? 0 : 0.62*this.arrivalLevel, this.ctx.currentTime, 0.018)
  }

  landing(t){
    this.arrivalLevel=.12+.88*ramp(t,.12,.84)
    this.setMuted(this.muted)
  }

  thunder(){
    const ctx=this.ctx
    const audio=ctx.createBuffer(2,ctx.sampleRate*4,ctx.sampleRate)
    for(let channel=0;channel<2;channel++){
      const buffer=audio.getChannelData(channel)
      let low=0, mid=0
      for(let i=0;i<buffer.length;i++){
        const t=i/ctx.sampleRate
        const white=Math.random()*2-1
        low+=.015*(white-low)
        mid+=.12*(white-mid)
        const crack=Math.exp(-22*t)+.61*Math.exp(-17*Math.abs(t-.31))
        const roll=Math.sin(2*Math.PI*(42*t+12*(1-Math.exp(-5*t)))+.1*channel)
        buffer[i]=Math.tanh((4.6*low+.31*roll)*Math.exp(-1.3*t)+crack*(mid+.25*white))*.77
      }
    }
    this.burst=ctx.createBufferSource()
    this.burst.buffer=audio
    this.burst.connect(this.master)
    this.burst.start()
  }

  update(d, input) {
    this.echo?.gain.setTargetAtTime(ramp(d.s,CAPTURE-130,CAPTURE+40)*.54,this.ctx.currentTime,.17)
    if(this.master&&this.previous<CAPTURE&&d.s>=CAPTURE)this.thunder()
    this.previous=d.s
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
