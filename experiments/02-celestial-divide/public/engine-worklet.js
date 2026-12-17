// Two crank revolutions per table. Eight combustion pulses, split into
// left and right exhaust banks, with a softer second pulse on each firing.
const SIZE = 4096
const banks = [new Float32Array(SIZE), new Float32Array(SIZE)]
const firing = [0, 1, 0, 0, 1, 0, 1, 1]
for (let i = 0; i < SIZE; i++) {
  for (let j = 0; j < 8; j++) {
    const t = (i * 8 / SIZE - j + 8) % 8
    banks[firing[j]][i] += Math.exp(-3 * t) *
      (Math.sin(t * 6.283) + 0.34 * Math.sin(t * 12.566) + 0.19 * Math.sin(t * 25.133))
  }
}

class Motor extends AudioWorkletProcessor {
  constructor() {
    super()
    this.port.onmessage = ({ data }) => {
      this.target = data
      if (data.hit) this.hit = 1
    }
    this.target = { rpm: 900, speed: 0, power: 0, slip: 0 }
    this.phase = this.hit = this.wind = this.rumble = this.tire = this.squeal = 0
    this.speed = this.power = this.slip = 0
    this.rpm = 900
    this.seed = 1787
    this.smooth = 1 - Math.exp(-55 / sampleRate)
    this.fade = Math.exp(-14 / sampleRate)
  }

  process(inputs, outputs) {
    const [left, right] = outputs[0]
    const target = this.target
    for (let i = 0; i < left.length; i++) {
      this.rpm += (target.rpm - this.rpm) * this.smooth
      this.speed += (target.speed - this.speed) * this.smooth
      this.power += (target.power - this.power) * this.smooth
      this.slip += (target.slip - this.slip) * this.smooth

      let bits = this.seed
      bits ^= bits << 13
      bits ^= bits >>> 17
      this.seed = bits ^= bits << 5
      const noise = bits / 2147483648
      this.wind += (noise - this.wind) * 0.095
      this.rumble += (noise - this.rumble) * 0.018
      this.tire += (noise - this.tire) * 0.28
      this.squeal += (5100 + this.wind * 650) / sampleRate
      const skid = Math.max(0, this.slip - 0.42)
      const road = this.speed * (this.wind * 0.22 + this.rumble * 0.53) +
        skid * (0.22 * this.tire + 0.067 * Math.sin(this.squeal))
      const thump = this.hit * (this.wind * 0.29 + this.rumble * 1.65)
      this.hit *= this.fade

      this.phase += (1 + this.rumble * 0.016) * this.rpm * SIZE / (120 * sampleRate)
      if (this.phase >= SIZE) this.phase -= SIZE
      const index = this.phase | 0
      const a = banks[0][index]
      const b = banks[1][index]
      const gain = (0.145 + 0.38 * this.power + 0.12 * this.speed) * (1 + this.wind * 0.18)
      const center = road + thump + (a + b) * gain * 0.68
      const l = center + a * gain * 0.32
      const r = center + b * gain * 0.32
      left[i] = l / (1 + Math.abs(l))
      right[i] = r / (1 + Math.abs(r))
    }
    return true
  }
}
registerProcessor('dimension-motor', Motor)
