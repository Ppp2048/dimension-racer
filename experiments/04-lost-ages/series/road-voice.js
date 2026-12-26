import {spec} from './cars.js'
import {feel} from './physics.js'

/*
  What the driver hears from the tyres, the gearbox and the intake, driven by
  what the physics is doing at that moment. Everything is made from filtered
  noise and a few tones, so there is nothing to download.
    slide on tarmac   a howl that rises with speed and wavers as grip comes back
    locked wheel      a lower, harder screech       wheelspin  a high chirp
    loose ground      stones and sand thrown into the wheel arches
    lifting off       pops in the exhaust, or a turbo letting its air out
    race gearbox      straight-cut gears whining with road speed
*/
const clamp=(x,a,b)=>x<a?a:x>b?b:x
// pops on the overrun, blow-off valve, gear whine, thump of a shift
const traits={
  porsche:[.25,.55,0,.25],nocturne:[.3,1,0,.3],carbon:[.7,.8,.12,.45],aventador:[.9,0,0,.7],daytona:[.6,0,0,.4],
  zonda:[.8,0,.8,.8],amg:[1,0,1,.8],fastback:[.75,0,0,.9],hybrid:[.1,.35,.1,.25]
}
export function roadVoice(ctx,destination){
  const out=ctx.createGain(),length=2.7
  out.connect(destination)
  const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const nodes=[]
  const noise=(type,f,q)=>{
    const n=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain()
    n.buffer=buffer;n.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0
    n.connect(b).connect(g).connect(out);n.start(0,Math.random()*length);nodes.push(n)
    return {f:b.frequency,g:g.gain}
  }
  // Rubber sticking and letting go: a narrow band of noise and its overtones.
  const howl=[noise('bandpass',820,17),noise('bandpass',1640,14),noise('bandpass',2520,11)]
  const scrub=noise('bandpass',430,.7),stones=noise('highpass',2300,.4),air=noise('lowpass',420,.3)
  const gear=ctx.createOscillator(),gearLevel=ctx.createGain()
  gear.type='triangle';gearLevel.gain.value=0;gear.connect(gearLevel).connect(out);gear.start();nodes.push(gear)
  function burst(at,seconds,type,f0,f1,q,level){
    const n=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain()
    n.buffer=buffer;b.type=type;b.Q.value=q
    b.frequency.setValueAtTime(f0,at);b.frequency.exponentialRampToValueAtTime(f1,at+seconds)
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+Math.min(.012,seconds*.2))
    g.gain.exponentialRampToValueAtTime(.0001,at+seconds)
    n.connect(b).connect(g).connect(out);n.onended=()=>{n.disconnect();b.disconnect();g.disconnect()}
    n.start(at,Math.random()*(length-1));n.stop(at+seconds+.02)
  }
  let gas=0,peak=0,shifting=false,stopped=false,waver=0
  return {update(id,rpm=900,power=0,volume=1,now=globalThis.performance?.now?.()??0){
    if(stopped||ctx.state==='closed')return
    const t=ctx.currentTime,car=spec(id),[pops,valve,whine,thump]=traits[id]||traits.porsche
    const live=now-feel.when<300,v=live?feel.speed:0,loose=live?feel.loose:0,firm=1-loose
    const slide=live?feel.sliding:0,spin=live?feel.spin:0,lock=live?feel.lock:0
    const set=(p,x,k=.045)=>p.setTargetAtTime(x,t,k)
    set(out.gain,clamp(volume,0,1),.05)
    waver=.86*waver+.14*(Math.random()*2-1)
    // Grippy race rubber howls lower. Narrow old tyres squeal.
    const note=(560+190*clamp(car.edge/6.4,.7,1.5)+v*3.1+spin*230-lock*170)*(1+.075*waver)
    const bite=firm*clamp(v/9,0,1)*Math.max(.95*slide,.9*lock,.62*spin)
    howl.forEach((h,i)=>{set(h.f,note*(i+1)*(1+.012*i),.03);set(h.g,bite**1.25*[1.5,.62,.24][i])})
    set(scrub.f,260+v*9);set(scrub.g,(.05*firm+.30*loose)*Math.max(slide,.8*spin,lock)*clamp(v/7,0,1)+loose*.045*clamp(v/40,0,1))
    set(stones.g,loose*clamp(v/22,0,1)*(.010+.05*Math.max(slide,spin)))
    set(air.g,.085*clamp(v/75,0,1.2)**2,.2)
    set(gear.frequency,190+v*31,.03);set(gearLevel.gain,whine*.016*clamp(v/18,0,1)*(.45+.55*power),.06)
    // Gear changes: a knock through the driveline, harder in old and race cars.
    const change=live&&feel.shift>0
    if(change&&!shifting&&v>4)burst(t,.09,'lowpass',240,70,.8,1.2*thump)
    shifting=change
    // Coming off the throttle at high revs.
    const rev=rpm/car.redline
    if(power>.55)peak=Math.max(peak,rev)
    if(gas>.55&&power<.15&&!change&&v>6){
      const force=clamp((Math.max(rev,peak*.9)-.5)/.4,0,1)
      if(valve&&force)burst(t,.34,'bandpass',2900,900,1.1,.2*valve*force)
      if(pops*force>.12)for(let i=0,at=t+.07;i<2+Math.round(5*pops*force);i++,at+=.045+.11*Math.random())
        burst(at,.05,'bandpass',420+380*Math.random(),150,1.3,(.28+.4*Math.random())*pops*force)
      peak=0
    }
    gas=power
  },stop(){
    if(stopped)return
    stopped=true
    out.gain.setTargetAtTime(0,ctx.currentTime,.02)
    for(const n of nodes)n.stop(ctx.currentTime+.15)
    nodes[0].onended=()=>out.disconnect()
  }}
}
