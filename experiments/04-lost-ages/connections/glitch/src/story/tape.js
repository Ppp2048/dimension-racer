// What only this chapter needs to hear: time running back, a bell, static, and a sun going out.
export function tape(sound){
  const now=k=>k.ac.currentTime
  const swell=(g,t,pts)=>{g.gain.setValueAtTime(.0001,t);for(const [at,v] of pts)g.gain.exponentialRampToValueAtTime(Math.max(.0001,v),t+at)}
  let bed=null
  return {
    /** A reel pulled backwards by hand; forward=true lets it run on. */
    reel(seconds,forward=false){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k),g=gain(fx),f=filter('bandpass',900,1.1,g)
      const [a,b]=forward?[380,4200]:[3600,300]
      f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+seconds)
      swell(g,t,[[.05,.32],[seconds*.7,.36],[seconds,.0001]])
      const nodes=[hiss(f)]
      // The flutter of the drive you just did, going the other way.
      for(const [n,v] of [[92,.5],[139,.34],[233,.16]]){
        const o=osc('sawtooth',n,gain(filter('lowpass',1500,.8,g),v))
        o.frequency.setValueAtTime(n*(forward?1:3.4),t);o.frequency.exponentialRampToValueAtTime(n*(forward?4.6:.7),t+seconds)
        for(let i=0;i<seconds*22;i++)o.detune.setValueAtTime((i%2?1:-1)*(60+50*Math.sin(i*1.7)),t+i/22)
        nodes.push(o)
      }
      play(nodes,t,t+seconds+.05)
      // The stop at the end is what tells you it happened.
      const c=gain(fx),o=osc('sine',forward?150:88,c);o.frequency.exponentialRampToValueAtTime(34,t+seconds+.22)
      c.gain.setValueAtTime(.0001,t+seconds-.01);c.gain.exponentialRampToValueAtTime(.6,t+seconds+.012);c.gain.exponentialRampToValueAtTime(.0001,t+seconds+.4)
      play([o],t+seconds-.01,t+seconds+.45)
    },
    /** One stroke of the bell above the village. side runs -1 to 1. */
    toll(side=0,level=.5){
      const k=sound.kit;if(!k)return
      const {ac,gain,osc,play,fx}=k,t=now(k),pan=ac.createStereoPanner(),out=gain(pan,level),base=196
      pan.pan.setValueAtTime(side+.5,t);pan.pan.linearRampToValueAtTime(side-.8,t+3);pan.connect(fx)
      // The hum, the strike note, the minor third that makes a bell sound like a bell.
      const parts=[[.5,.34,6],[1,.42,4.2],[1.19,.36,3.2],[1.5,.2,2.4],[2,.34,2.1],[2.52,.13,1.2],[3.01,.12,.9],[4.1,.08,.5],[5.4,.05,.3]]
      const all=parts.flatMap(([m,v,d])=>[-.7,.7].map(beat=>{const g=gain(out),o=osc('sine',base*m+beat,g);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*.5,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);return o}))
      play(all,t,t+6.1)
    },
    /** Static closing over the radio, and opening again. */
    static(seconds,level=.2){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,play,fx}=k,t=now(k),g=gain(fx),f=filter('bandpass',2300,.5,g)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.03)
      for(let i=1;i<seconds*30;i++)g.gain.setTargetAtTime(level*(.35+.65*Math.abs(Math.sin(i*12.7)*Math.sin(i*3.1))),t+i/30,.006)
      g.gain.setTargetAtTime(0,t+seconds,.03);play([hiss(f)],t,t+seconds+.3)
    },
    /** One second of a real room: a chair, rain, somebody trying not to be heard. Not on the radio. */
    room(){sound.kit?.strike('room',1.35)},
    /** Something very large and very close, breathing. level 0 stops it. */
    sun(level,fall=0){
      const k=sound.kit;if(!k)return
      if(!bed||bed.ac!==k.ac){
        if(level<=0)return
        const g=k.gain(k.music),low=k.filter('lowpass',130,.9,g),n=k.hiss(low),o=[36.7,55,55.4].map(f=>k.osc('sawtooth',f,k.gain(low,.22)))
        for(const x of [n,...o])x.start();bed={ac:k.ac,g,low,o}
      }
      const t=now(k);bed.g.gain.setTargetAtTime(level*.62,t,.25);bed.low.frequency.setTargetAtTime(110+520*fall*fall,t,.3)
      bed.o.forEach((o,i)=>o.detune.setTargetAtTime(700*fall*fall+i*4,t,.3))
    },
    /** One second of the nine. */
    tick(n){
      const k=sound.kit;if(!k)return
      const t=now(k),g=k.gain(k.fx),o=k.osc('triangle',n<4?880:587,g)
      swell(g,t,[[.004,n<4?.20:.12],[.12,.0001]]);k.play([o],t,t+.14)
    },
    /** No explosion. A breath in that goes on too long, the light going with it, and then the weight. */
    implode(){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k)
      const a=gain(fx),af=filter('bandpass',160,.7,a);af.frequency.exponentialRampToValueAtTime(2600,t+2.55);swell(a,t,[[.4,.05],[2.3,.46],[2.62,.0001]]);play([hiss(af)],t,t+2.7)
      for(const [n,v] of [[110,.16],[164.8,.10],[220.6,.07]]){const g=gain(fx),o=osc('sawtooth',n,filter('lowpass',700,.8,g));o.frequency.setValueAtTime(n,t);o.frequency.exponentialRampToValueAtTime(n*2.9,t+2.55);swell(g,t,[[.6,v*.3],[2.4,v],[2.62,.0001]]);play([o],t,t+2.7)}
      // It lands in the chest more than the ears.
      const b=t+2.78,g=gain(fx),o=osc('sine',62,g),o2=osc('sine',93,gain(g,.35));o.frequency.setValueAtTime(66,b);o.frequency.exponentialRampToValueAtTime(23,b+3.4);o2.frequency.setValueAtTime(99,b);o2.frequency.exponentialRampToValueAtTime(34,b+2.4)
      swell(g,b,[[.09,.72],[1.2,.40],[4.4,.0001]]);play([o,o2],b,b+4.5)
      const r=gain(fx),rf=filter('lowpass',150,.7,r);swell(r,b,[[.5,.34],[2.2,.22],[5.2,.0001]]);play([hiss(rf)],b,b+5.3)
    }
  }
}
