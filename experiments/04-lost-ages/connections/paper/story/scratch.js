// What only this chapter needs to hear: a pencil on paper, a rubber, a room, and something enormous made of boxes.
export function scratch(sound){
  const now=k=>k.ac.currentTime,curve=(p,t,pts)=>{p.setValueAtTime(Math.max(.0001,pts[0][1]),t+pts[0][0]);for(const [at,v] of pts.slice(1))p.exponentialRampToValueAtTime(Math.max(.0001,v),t+at)}
  let lead=null,room=null,next=0
  const stroke=(k,t,length,level,side,bright)=>{
    const {ac,gain,filter,hiss,play,fx}=k,pan=ac.createStereoPanner(),g=gain(pan),f=filter('bandpass',bright,1.1,g),low=filter('bandpass',420,1.4,gain(g,.5))
    pan.pan.setValueAtTime(-side,t);pan.pan.linearRampToValueAtTime(side,t+length);pan.connect(fx)
    curve(g.gain,t,[[0,.0001],[length*.18,level],[length*.7,level*.7],[length,.0001]]);curve(f.frequency,t,[[0,bright*.8],[length*.5,bright*1.25],[length,bright*.9]])
    play([hiss(f),hiss(low)],t,t+length+.02)
  }
  return {
    /** Graphite on the tooth of the sheet: strokes, back and forth, for as long as it is called. level 0 is a lifted pencil. */
    pencil(level,quick=1,bright=3100){
      const k=sound.kit;if(!k||level<=.01)return
      const t=now(k);if(next<t-.3)next=t+.02
      while(next<t+.12){const length=(.10+.13*Math.random())/quick;stroke(k,next,length,.30*level*(.6+.6*Math.random()),(Math.random()-.5)*.9,bright*(.85+.3*Math.random()));next+=length+(.012+.05*Math.random())/quick}
    },
    /** One long line, drawn in one go. */
    line(seconds,level=.4){const k=sound.kit;if(!k)return;stroke(k,now(k)+.01,seconds,level,.5,2700)},
    /** The tip breaks off. */
    snap(){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k),g=gain(fx),f=filter('highpass',1900,.8,g),o=osc('triangle',1500,g)
      curve(g.gain,t,[[0,.7],[.018,.12],[.09,.0001]]);o.frequency.exponentialRampToValueAtTime(320,t+.05);play([hiss(f),o],t,t+.1)
      this.crinkle(.5,.34)
    },
    /** Paper giving way. */
    crinkle(seconds,level=.3){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,play,fx}=k,t=now(k),g=gain(fx),f=filter('bandpass',2100,.7,g);g.gain.setValueAtTime(0,t)
      for(let i=0;i<seconds*34;i++){const at=t+i/34;g.gain.setTargetAtTime(level*Math.random()**2.2*(1-i/(seconds*34)*.5),at,.004);f.frequency.setTargetAtTime(1200+3000*Math.random(),at,.006)}
      g.gain.setTargetAtTime(0,t+seconds,.03);play([hiss(f)],t,t+seconds+.2)
    },
    /** A rubber the size of a bus, back and forth. */
    rub(seconds,level=.55){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k),g=gain(fx),f=filter('bandpass',620,.9,g),low=gain(g,.7),nodes=[hiss(f),osc('sawtooth',58,filter('lowpass',240,1,low))]
      g.gain.setValueAtTime(.0001,t)
      const n=Math.round(seconds/.21);for(let i=0;i<n;i++){const at=t+i*.21;g.gain.setTargetAtTime(level,at,.03);g.gain.setTargetAtTime(level*.12,at+.14,.025);f.frequency.setTargetAtTime(i%2?760:520,at,.03);nodes[1].frequency.setTargetAtTime(i%2?66:52,at,.03)}
      g.gain.setTargetAtTime(0,t+seconds,.05);play(nodes,t,t+seconds+.3)
    },
    /** The world falls away and there is only a room: air, a clock's worth of quiet, and one machine that counts you. */
    room(seconds,bpm=62){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k),g=gain(fx),f=filter('lowpass',330,.6,g),hum=gain(g,.10)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.085,t+.5);g.gain.setValueAtTime(.085,t+seconds-.35);g.gain.exponentialRampToValueAtTime(.0001,t+seconds)
      play([hiss(f),osc('sine',100,hum),osc('sine',200,gain(hum,.3))],t,t+seconds+.05)
      for(let at=.55;at<seconds-.15;at+=60/bpm){const b=gain(fx),o=osc('sine',988,b);b.gain.setValueAtTime(.0001,t+at);b.gain.exponentialRampToValueAtTime(.085,t+at+.006);b.gain.setValueAtTime(.085,t+at+.085);b.gain.exponentialRampToValueAtTime(.0001,t+at+.125);play([o],t+at,t+at+.14)}
    },
    /** Air going past as the picture pulls away. */
    lift(seconds){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,play,fx}=k,t=now(k),g=gain(fx),f=filter('bandpass',300,.7,g)
      curve(f.frequency,t,[[0,240],[seconds*.75,1500],[seconds,500]]);curve(g.gain,t,[[0,.0001],[seconds*.6,.34],[seconds,.0001]]);play([hiss(f)],t,t+seconds+.05)
    },
    /** Cardboard, a throat, and a lot of tape. size 0 to 1. */
    roar(size=1,side=0){
      const k=sound.kit;if(!k)return
      const {ac,gain,filter,hiss,osc,play,fx}=k,t=now(k),long=.9+1.1*size,pan=ac.createStereoPanner(),g=gain(pan),wet=filter('lowpass',900+900*size,.8,g),a=filter('bandpass',360,2.2,gain(wet,1.5)),b=filter('bandpass',840,3,gain(wet,.8))
      pan.pan.value=side;pan.connect(fx);curve(g.gain,t,[[0,.0001],[.09,.62*(.5+.5*size)],[long*.55,.42*(.5+.5*size)],[long,.0001]])
      const nodes=[hiss(a),hiss(b)]
      for(const [n,v] of [[41,.9],[61.5,.6],[62.6,.6],[93,.35]]){const o=osc('sawtooth',n,gain(a,v)),r=ac.createGain();o.connect(b);curve(o.frequency,t,[[0,n*.8],[.16,n*1.55],[long,n*.72]]);nodes.push(o);r.disconnect?.()}
      // The rattle in a throat: the whole thing shaken thirty times a second.
      const shake=ac.createGain();shake.gain.value=.34;const l=ac.createOscillator();l.type='square';l.frequency.value=27;l.connect(shake);shake.connect(g.gain);nodes.push(l)
      curve(a.frequency,t,[[0,240],[.2,560],[long,190]]);curve(b.frequency,t,[[0,600],[.22,1300],[long,480]])
      play(nodes,t,t+long+.05)
      this.crinkle(long*.8,.16+.12*size)
    },
    /** One beat of wings made of boxes. */
    flap(level=.3,side=0){
      const k=sound.kit;if(!k)return
      const {ac,gain,filter,hiss,play,fx}=k,t=now(k),pan=ac.createStereoPanner(),g=gain(pan),f=filter('lowpass',520,.8,g);pan.pan.value=side;pan.connect(fx)
      curve(f.frequency,t,[[0,180],[.09,760],[.34,150]]);curve(g.gain,t,[[0,.0001],[.07,level],[.36,.0001]]);play([hiss(f)],t,t+.38)
    },
    /** Jaws the size of a garage door. */
    bite(){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k),g=gain(fx),f=filter('bandpass',900,.6,g),o=osc('sine',118,g);o.frequency.exponentialRampToValueAtTime(36,t+.2)
      curve(g.gain,t,[[0,.95],[.05,.4],[.34,.0001]]);curve(f.frequency,t,[[0,1900],[.2,240]]);play([hiss(f),o],t,t+.36);this.crinkle(.5,.3)
    },
    /** Two clicks, and then nobody. */
    over(){
      const k=sound.kit;if(!k)return
      const {gain,filter,hiss,osc,play,fx}=k,t=now(k)
      for(const [at,v] of [[0,.34],[.13,.5]]){const g=gain(fx),f=filter('bandpass',1700,1.1,g),o=osc('square',210,gain(g,.2));curve(g.gain,t+at,[[0,v],[.012,v*.2],[.05,.0001]]);play([hiss(f),o],t+at,t+at+.06)}
      const g=gain(fx),f=filter('bandpass',2300,.6,g);curve(g.gain,t+.02,[[0,.07],[.11,.06],[.13,.0001]]);play([hiss(f)],t+.02,t+.16)
    },
    quiet(){lead=room=null}
  }
}
