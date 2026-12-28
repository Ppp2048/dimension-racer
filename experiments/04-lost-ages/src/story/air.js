// What only this chapter sounds like: camel bells, the lovely music of staying, sand running off a car, and rain.
export function air(sound){
  let bus=null,ac=null,on=false,next=0,pluck=0,flute=null,phrase=0,note=0,when=0,wet=null,bellAt=0
  const Sa=146.83,hz=n=>Sa*2**(n/12)
  // Desh, the raga of rain that has not come yet. [semitones above Sa, beats]. null is a breath.
  const song=[
    [[14,1.5],[17,1],[19,3],[null,1]],
    [[17,.5],[19,.5],[23,1],[24,3.5],[null,1]],
    [[24,.5],[22,1],[21,.5],[19,2.5],[null,.8]],
    [[21,.5],[19,.5],[17,.5],[16,.75],[14,2.5],[null,.8]],
    [[17,.5],[16,.5],[14,1],[12,.5],[11,1],[12,4],[null,2.5]]
  ]
  const beat=.86
  function tanpura(k,t){
    const f=hz([-5,0,0,-12][pluck++%4]),g=k.gain(bus),place=ac.createStereoPanner(),low=k.filter('lowpass',2600,.6,place);place.pan.value=-.18+.12*(pluck%4);place.connect(g)
    low.frequency.setValueAtTime(3600,t);low.frequency.exponentialRampToValueAtTime(420,t+3.4)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.085,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+4.2)
    // The buzzing bridge: many partials, each swelling a moment after the last.
    const nodes=[1,2,3,4,5,6,8].map((h,i)=>{const p=k.gain(low);p.gain.setValueAtTime(.0001,t);p.gain.linearRampToValueAtTime(.8/(1+i*.42),t+.05+i*.10);p.gain.exponentialRampToValueAtTime(.001,t+3.9);return k.osc(i?'sine':'triangle',f*h*(1+.0004*h),p)})
    k.play(nodes,t,t+4.3)
  }
  function breathe(k,t){
    if(!flute){
      const g=k.gain(bus),echo=ac.createDelay(1),back=k.gain(echo,.38),far=k.gain(bus,.30);echo.delayTime.value=.41;g.connect(echo);echo.connect(back);echo.connect(far)
      const body=k.filter('lowpass',2300,.5,g),a=k.osc('sine',hz(24),k.gain(body,.9)),b=k.osc('triangle',hz(24),k.gain(body,.22)),air=k.filter('bandpass',hz(24)*2,1.6,k.gain(body,.15)),wind=k.hiss(air)
      const depth=ac.createGain(),wob=k.osc('sine',5.1,depth);depth.gain.value=2.4;depth.connect(a.frequency);depth.connect(b.frequency)
      for(const n of [a,b,wind,wob])n.start(t);flute={g,a,b,air,all:[a,b,wind,wob]}
    }
    const [n,len]=song[phrase][note],long=len*beat
    if(n===null)flute.g.gain.setTargetAtTime(0,t,.16)
    else{
      const f=hz(n)*2,glide=note&&song[phrase][note-1][0]!==null?.075:.012
      for(const [o,m] of [[flute.a,1],[flute.b,1]])o.frequency.setTargetAtTime(f*m,t,glide)
      flute.air.frequency.setTargetAtTime(f*1.5,t,.05)
      flute.g.gain.setTargetAtTime(.105,t,.09);flute.g.gain.setTargetAtTime(.075,t+long*.55,.3)
    }
    if(++note>=song[phrase].length){note=0;phrase=(phrase+1)%song.length}
    return long
  }
  return {
    /** The music of staying. It comes in slowly and it is in no hurry at all. */
    stay(x){on=x;const k=sound.kit;if(!x&&bus&&k){const t=k.ac.currentTime,old=bus,f=flute;old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.5);f?.all.forEach(n=>n.stop(t+2.5));bus=null;flute=null;setTimeout(()=>old.disconnect(),4000)}},
    /** near runs 0 to 1, side -1 to 1. */
    bells(near,side){
      const k=sound.kit;if(!k||near<.03||k.ac.currentTime<bellAt)return
      const t=k.ac.currentTime+.02;bellAt=t+.34+Math.random()*.55
      const f=[620,742,558,905][Math.random()*4|0]*(1+.02*Math.random()),place=k.ac.createStereoPanner(),g=k.gain(place);place.pan.value=side*.8+(Math.random()-.5)*.3;place.connect(k.fx)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055*near*(.5+Math.random()*.5),t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.9)
      k.play([1,2.31,3.87,5.42].map((h,i)=>k.osc('sine',f*h,k.gain(g,[1,.55,.3,.16][i]))),t,t+1)
    },
    /** Sand running off the bodywork. */
    pour(seconds=1.6){
      const k=sound.kit;if(!k)return
      const t=k.ac.currentTime,g=k.gain(k.fx),f=k.filter('bandpass',5200,.6,g);f.frequency.setValueAtTime(6200,t);f.frequency.exponentialRampToValueAtTime(1500,t+seconds)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.20,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+seconds);k.play([k.hiss(f)],t,t+seconds+.1)
    },
    /** A paper kite, found. */
    found(i){
      const k=sound.kit;if(!k)return;const t=k.ac.currentTime+.02
      ;[0,1].forEach(j=>{const g=k.gain(k.fx);g.gain.setValueAtTime(.0001,t+j*.11);g.gain.exponentialRampToValueAtTime(.05,t+j*.11+.01);g.gain.exponentialRampToValueAtTime(.0001,t+j*.11+1.1);const f=hz(24+[0,2,7,12][Math.min(3,i)]+j*7);k.play([k.osc('sine',f,g),k.osc('sine',f*2.76,k.gain(g,.18))],t+j*.11,t+j*.11+1.2)})
    },
    /** The body of the storm as it stands up: more floor than sound. */
    loom(seconds=5){
      const k=sound.kit;if(!k)return
      const t=k.ac.currentTime,g=k.gain(k.music),f=k.filter('lowpass',90,.8,g);f.frequency.exponentialRampToValueAtTime(420,t+seconds*.6);f.frequency.exponentialRampToValueAtTime(140,t+seconds)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.62,t+seconds*.42);g.gain.exponentialRampToValueAtTime(.0001,t+seconds)
      k.play([k.hiss(f),k.osc('sawtooth',36.7,k.gain(f,.55)),k.osc('sawtooth',55.1,k.gain(f,.4)),k.osc('sine',41.2,k.gain(g,.5))],t,t+seconds+.1)
    },
    rain(level){
      const k=sound.kit;if(!k)return;const t=k.ac.currentTime
      if(!wet||wet.ac!==k.ac){if(level<=0)return;const g=k.gain(k.fx),soft=k.filter('lowpass',7000,.4,k.filter('highpass',900,.4,g)),low=k.filter('bandpass',480,.5,k.gain(g,.5)),n=[k.hiss(soft),k.hiss(low)];n.forEach(x=>x.start());wet={ac:k.ac,g}}
      wet.g.gain.setTargetAtTime(level*.17,t,.25)
    },
    update(){
      const k=sound.kit;if(!k)return
      ac=k.ac;const now=ac.currentTime
      if(!on)return
      if(!bus){bus=k.gain(k.music);bus.gain.setTargetAtTime(.0001,now,.01);bus.gain.setTargetAtTime(1,now+.05,2.2);next=when=now+.15;when+=beat*4;pluck=phrase=note=0}
      if(next<now-.6)next=now+.05;if(when<now-.6)when=now+.05
      while(next<now+.2){tanpura(k,next);next+=beat*1.25}
      while(when<now+.2)when+=breathe(k,when)
    }}
}
