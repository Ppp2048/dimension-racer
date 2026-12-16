// MotorSynth interpolation and engineBank adapted from Strada engine.js (MIT).
import {powerBank,PowerUnit} from './power.js'

export function bank(rate){
  const sine=new Float32Array(4096)
  for(let i=0;i<sine.length;i++)sine[i]=Math.sin(i*Math.PI/2048)
  return {sine,cars:powerBank(rate)}
}

export class Synth {
  constructor(rate,data){
    this.rate=rate
    this.power=new PowerUnit(rate,data)
    this.x=new Float32Array(103)
    this.x[0]=900
    this.x[10]=this.x[19]=1
    this.target=this.x.slice()
    this.dx=new Float32Array(103)
    this.seed=412
    this.low=this.air=this.whine=this.chirp=this.impact=0
  }
  set(packet){
    this.target.set(packet)
    this.impact=Math.max(this.impact,packet[8])
  }
  process(L,R){
    const {x,dx,rate,target}=this,n=L.length
    const slow=(1-Math.exp(-n/rate*53))/n
    const fast=(1-Math.exp(-n/rate*122))/n
    for(let k=0;k<x.length;k++)dx[k]=(target[k]-x[k])*(k===0||k===9?fast:slow)
    this.power.process(L,R,x,dx)
    // Local tyre, brake, contact, pavement and air layers with independent gain ramps.
    const speed=Math.min(1,x[3]*2.5),cab=1-.6*x[14]
    const air=cab*speed*speed*.18*x[17],road=x[4]*.065*x[16]
    const slip=x[6]*x[16],brake=x[85]*x[16]
    for(let i=0;i<n;i++){
      this.seed=Math.imul(this.seed,1664525)+1013904223|0
      const noise=this.seed/2147483648
      this.low+=.06*(noise-this.low)
      this.air+=.018*(noise-this.air)
      this.whine+=(1040+speed*210+noise*55)/rate
      this.chirp+=(520+speed*270+noise*170)/rate
      const surface=road*this.low+air*this.air+slip*(.045*noise+.035*Math.sin(this.chirp*6.283185))+
        brake*(.023*Math.sin(this.whine*6.283185)+.015*noise)+this.impact*x[16]*(noise*.09+this.low*.52)
      this.impact*=.99935
      const gain=x[15]+i*dx[15]
      L[i]=Math.tanh(L[i]*gain+surface)
      R[i]=Math.tanh(R[i]*gain+surface)
    }
    for(let k=0;k<x.length;k++)x[k]+=dx[k]*n
  }
}
