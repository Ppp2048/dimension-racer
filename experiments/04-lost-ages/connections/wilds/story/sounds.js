// What only this chapter needs to hear: a forest with lungs, a waterfall broken open, two lamps, and a quiet room.
// What was recorded, and how long each goes round. See art/forest.py: every file begins .25 s before its loop does.
const PRE=.25,ROUND={leaves:18,birds:26,rush:7,falls:9}
export function sounds(sound){
  let bed=null,next=0,side=1
  /** The forest itself, always there under everything, from the first metre to the last. */
  function grow(k){
    if(bed?.ac===k.ac)return bed
    if(!Object.keys(ROUND).every(n=>k.take(n)))return null
    const {ac,gain,filter,fx}=k,out=gain(fx),t=ac.currentTime;bed={ac,out}
    out.gain.value=0
    for(const [n,length] of Object.entries(ROUND)){
      const src=ac.createBufferSource(),pan=ac.createStereoPanner(),g=gain(pan),f=filter('lowpass',14000,.3,g);pan.connect(out);g.gain.value=0
      Object.assign(src,{buffer:k.take(n),loop:true,loopStart:PRE,loopEnd:PRE+length});src.connect(f);src.start(t,PRE+Math.random()*length)
      bed[n]={src,pan,g,f}
    }
    return bed
  }
  const now=k=>k.ac.currentTime,curve=(p,t,pts)=>{p.setValueAtTime(Math.max(.0001,pts[0][1]),t+pts[0][0]);for(const [at,v] of pts.slice(1))p.exponentialRampToValueAtTime(Math.max(.0001,v),t+at)}
  return {
    /** speed: yours. flow: how much of the wind you are in. breath: -1 to 1. race: 0 to 1. falls: metres to the water, across: which side it is on. */
    forest({speed=0,flow=0,breath=0,race=0,falls=999,across=0,quiet=0}){
      const k=sound.kit;if(!k)return
      const b=grow(k);if(!b)return
      const t=now(k),set=(p,v,soon=.18)=>p.setTargetAtTime(v,t,soon),fast=Math.min(1,speed/38),near=1/(1+(falls/34)**2)
      set(b.out.gain,sound.speaking?.42*(1-quiet):1-quiet,sound.speaking?.09:.4)
      // The canopy fills as the forest breathes in, and hisses past as you go faster.
      set(b.leaves.g.gain,(.62+.34*breath+.35*fast)*(1-.2*race));set(b.leaves.f.frequency,5200+3600*breath+5000*fast);set(b.leaves.src.playbackRate,1+.10*fast,.5)
      // Birds do not sing over a race.
      set(b.birds.g.gain,(1.15-.5*fast)*(1-.72*race)*(1-.6*near),.7)
      set(b.rush.g.gain,1.05*flow,.12);set(b.rush.src.playbackRate,.86+.30*fast+.08*flow,.2);set(b.rush.f.frequency,2600+10500*flow,.15)
      set(b.falls.g.gain,1.15*near,.2);set(b.falls.pan.pan,Math.max(-.8,Math.min(.8,across*.7)),.3);set(b.falls.f.frequency,900+12000*near,.25)
      // Branches at the edge of the road, one side and then the other, the way you hear them with the window down.
      if(speed>4&&t>next&&!quiet){
        next=t+(5+9*Math.random())/speed+.05;side=Math.random()<.75?-side:side
        const {ac,gain,filter,play}=k,p=ac.createStereoPanner(),long=Math.min(.55,3.4/speed+.10),g=gain(p),f=filter('highpass',900+900*Math.random(),.5,g),src=ac.createBufferSource()
        p.connect(b.out);p.pan.setValueAtTime(side*.35,t);p.pan.linearRampToValueAtTime(side*.95,t+long)
        curve(g.gain,t,[[0,.0001],[long*.4,(.30+.55*fast)*(.5+.5*Math.random())*(1-.35*race)],[long,.0001]])
        src.buffer=k.take('rush');src.playbackRate.value=.85+.5*Math.random();src.connect(f);src.start(t,PRE+Math.random()*5.5,long+.05);src.onended=()=>p.disconnect()
      }
    },
    /** Ten thousand leaves, moved by one breath. inward or out, for so many seconds. */
    breath(inward,seconds,level=.2){
      const k=sound.kit;if(!k||level<=.01)return
      const {gain,filter,hiss,play,fx}=k,t=now(k)
      for(const [f,q,v] of [[inward?760:420,.7,1],[inward?2700:1500,.5,.34],[150,.8,.9]]){
        const g=gain(fx),b=filter('bandpass',f,q,g);curve(b.frequency,t,[[0,f*(inward?.62:1.25)],[seconds,f*(inward?1.3:.6)]])
        curve(g.gain,t,[[0,.0001],[seconds*(inward?.72:.3),level*v],[seconds,.0001]]);play([hiss(b)],t,t+seconds+.05)
      }
    },
    /** A relay, and then current: somebody has switched their lamps on. */
    lamps(){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k)
      for(const at of [0,.16]){const g=gain(fx),f=filter('bandpass',2300,1.4,g);curve(g.gain,t+at,[[0,.8],[.03,.0001]]);play([hiss(f),osc('square',160,gain(g,.4))],t+at,t+at+.05)}
      const g=gain(fx),f=filter('lowpass',900,.7,g);curve(g.gain,t+.16,[[0,.0001],[.12,.16],[1.5,.0001]]);play([osc('sawtooth',55,f),osc('sawtooth',110.6,f)],t+.16,t+1.7)
    },
    /** Something heavy comes through a wall of water. */
    burst(){
      const k=sound.kit;if(!k)return
      const {ac,gain,filter,hiss,osc,play,fx}=k,t=now(k),pan=ac.createStereoPanner(),g=gain(pan),f=filter('lowpass',5200,.5,g),o=osc('sine',88,gain(g,.8));pan.connect(fx)
      pan.pan.setValueAtTime(.65,t);pan.pan.linearRampToValueAtTime(.1,t+.9);curve(g.gain,t,[[0,.0001],[.05,.75],[.35,.4],[1.7,.0001]]);curve(f.frequency,t,[[0,6500],[1.6,700]]);o.frequency.exponentialRampToValueAtTime(34,t+.35)
      play([hiss(f),o],t,t+1.75)
    },
    /** Rubber letting go of stone, until the car has stopped. */
    slide(seconds,side=-.3){
      const k=sound.kit;if(!k)return
      const {ac,gain,filter,hiss,play,fx}=k,t=now(k),pan=ac.createStereoPanner(),g=gain(pan);pan.pan.value=side;pan.connect(fx)
      curve(g.gain,t,[[0,.0001],[.06,.26],[seconds*.6,.16],[seconds,.0001]])
      play([[760,14,1.3],[1130,18,.8],[320,2,.8]].map(([f,q,v])=>{const b=filter('bandpass',f,q,gain(g,v));curve(b.frequency,t,[[0,f],[seconds,f*.72]]);return hiss(b)}),t,t+seconds+.05)
    },
    /** Light, if light made a sound. */
    gate(seconds){
      const k=sound.kit;if(!k)return
      const {gain,filter,osc,play,fx}=k,t=now(k),g=gain(fx),f=filter('lowpass',2600,.4,g);curve(g.gain,t,[[0,.0001],[seconds*.8,.13],[seconds+1.6,.0001]])
      play([261.6,392,523.3,659.3,784].flatMap(n=>[osc('sine',n*1.002,f),osc('triangle',n*.998,gain(f,.25))]),t,t+seconds+1.7)
    },
    /** A room with one machine in it. morning adds birds outside the window; night adds the pencil. */
    room(seconds,bpm,{morning=false,night=false,machine=true}={}){
      const k=sound.kit;if(!k)return
      const {ac,gain,filter,hiss,osc,play,fx}=k,t=now(k),g=gain(fx),f=filter('lowpass',morning?520:300,.6,g),hum=gain(g,.08)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.4);g.gain.setValueAtTime(.075,t+seconds-.4);g.gain.exponentialRampToValueAtTime(.0001,t+seconds)
      play([hiss(f),osc('sine',100,hum),osc('sine',200,gain(hum,.3))],t,t+seconds+.05)
      if(machine)for(let at=.45;at<seconds-.15;at+=60/bpm){const b=gain(fx),o=osc('sine',988,b);curve(b.gain,t+at,[[0,.0001],[.006,.075],[.085,.07],[.125,.0001]]);play([o],t+at,t+at+.14)}
      if(morning)for(let at=.7;at<seconds-.5;at+=.9+((at*7.3)%1)*1.1){
        const p=ac.createStereoPanner(),b=gain(p);p.pan.value=((at*3.7)%1)*1.4-.7;p.connect(fx)
        for(let i=0;i<3;i++){const u=t+at+i*.11,o=osc('sine',2900+500*i,b);o.frequency.setValueAtTime(2700+420*i,u);o.frequency.exponentialRampToValueAtTime(3900+200*i,u+.05);curve(b.gain,u,[[0,.0001],[.02,.022],[.08,.0001]]);play([o],u,u+.09)}
      }
      if(night)for(const [at,long] of [[.35,.5],[1.15,.5],[1.95,.6]]){const b=gain(fx),n=filter('bandpass',2100,1.3,b);curve(b.gain,t+at,[[0,.0001],[.08,.13],[long*.8,.08],[long,.0001]]);curve(n.frequency,t+at,[[0,1500],[long,2600]]);play([hiss(n)],t+at,t+at+long+.03)}
    },
    /** A key, pushed across a kitchen table. */
    key(wait=0,seconds=1.8){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k)+wait,g=gain(fx),f=filter('bandpass',3400,2.2,g);curve(g.gain,t,[[0,.0001],[.15,.10],[seconds*.7,.05],[seconds,.0001]]);play([hiss(f)],t,t+seconds+.03)
      for(const [at,n] of [[.04,3100],[.5,3600],[1.05,2900],[seconds-.08,3300]]){const b=gain(fx);curve(b.gain,t+at,[[0,.06],[.22,.0001]]);play([osc('sine',n,b),osc('sine',n*1.51,gain(b,.5))],t+at,t+at+.24)}
    },
    /** A letter lifted in the wind. */
    paper(){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,play,fx}=k,t=now(k),g=gain(fx),f=filter('highpass',1900,.5,g);g.gain.setValueAtTime(0,t);for(let i=0;i<16;i++)g.gain.setTargetAtTime(.10*Math.abs(Math.sin(i*1.9)),t+i*.055,.012);g.gain.setTargetAtTime(0,t+.9,.03);play([hiss(f)],t,t+1.1)
    }
  }
}
