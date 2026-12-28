// What this world sounds like: a choir that breathes in and out like the machine
// beside a hospital bed, marble that cracks, and a road coming apart.
const hz=n=>440*2**((n-69)/12)
// The score moves through four chords; the choir holds open notes that sit under all of them.
export const chords=[[36,55,60,64,67],[33,57,60,64,69],[29,53,57,60,65],[31,55,59,62,67]]
const held=[[48,55,60,67,72],[48,55,60,62,67]]
export function choir(sound){
  let k=null,at=0,turn=0,out,stop
  function begin(){
    k=sound.kit;if(!k)return false
    out=k.gain(k.music,0);at=k.ac.currentTime+.1;return true
  }
  // Four seconds in, three out: the pace a ventilator keeps.
  function sigh(t,chord,level){
    const {ac,gain,osc,hiss,filter,play}=k,end=t+7
    const g=gain(out)
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+3.1);g.gain.setTargetAtTime(level*.55,t+3.4,.5);g.gain.setTargetAtTime(.0001,t+6.2,.55)
    // "Ah": three vowel bands, a little wider than a real throat so it stays soft.
    const ah=[[700,5,1],[1120,7,.55],[2600,8,.16]].map(([f,q,v])=>filter('bandpass',f,q,gain(g,v)))
    const nodes=[]
    for(const n of chord)for(const cents of [-7,5]){
      const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=hz(n)
      o.detune.setValueAtTime(cents-14,t);o.detune.linearRampToValueAtTime(cents,t+1.4)
      const v=osc('sine',4.6+Math.random()*.8,gain(o.detune,6));nodes.push(v)
      const s=gain(ah[0],.34/chord.length);o.connect(s);for(const b of ah.slice(1))s.connect(b);nodes.push(o)
    }
    play(nodes,t,end+1.4)
    // And the air itself, in through the valve and out again.
    const b=gain(out),f=filter('bandpass',900,.8,b)
    b.gain.setValueAtTime(.0001,t);b.gain.linearRampToValueAtTime(level*.42,t+1.5);b.gain.linearRampToValueAtTime(.0001,t+3);b.gain.setValueAtTime(.0001,t+3.5);b.gain.exponentialRampToValueAtTime(level*.3,t+3.9);b.gain.exponentialRampToValueAtTime(.0001,t+6.4)
    f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1500,t+3);f.frequency.linearRampToValueAtTime(420,t+6.4)
    play([hiss(f)],t,t+6.6)
  }
  return {
    /** level 0 to 1. Call it every frame. */
    sing(level){
      if(!sound.awake||(!k||k.ac!==sound.kit?.ac)&&!begin())return
      const now=k.ac.currentTime
      out.gain.setTargetAtTime(level*.8,now,.6)
      if(at<now-1)at=now+.05
      while(at<now+.4){sigh(at,held[turn++%2],.5);at+=6.4}
    },
    /** Voices from inside the stone: breath shaped like words that never arrive, then one long cry behind a wall. */
    souls(seconds){
      const q=sound.kit;if(!q)return
      const {ac,fx,gain,osc,hiss,filter,play}=q,t=ac.currentTime
      const wall=filter('lowpass',1500,.6,gain(fx,.9));wall.frequency.setValueAtTime(700,t);wall.frequency.linearRampToValueAtTime(3400,t+seconds*.92)
      for(let i=0;i<5;i++){
        const pan=ac.createStereoPanner();pan.pan.value=(i-2)*.42;pan.connect(wall)
        const g=gain(pan,.0001),a=filter('bandpass',700,6,g),b=filter('bandpass',1700,8,g),n=hiss(a);n.connect(b)
        for(let s=t+.1+i*.13;s<t+seconds-.25;){
          const l=.07+Math.random()*.17,v=(.10+.24*(s-t)/seconds)*(.6+Math.random()*.7)
          g.gain.setTargetAtTime(v,s,.018);g.gain.setTargetAtTime(.0001,s+l*.7,.03)
          a.frequency.setTargetAtTime(380+Math.random()*560,s,.03);b.frequency.setTargetAtTime(1100+Math.random()*1500,s,.03)
          s+=l+(Math.random()<.2?.22:.02)
        }
        play([n],t,t+seconds+.1)
      }
      const g=gain(wall),u=t+seconds*.55,end=t+seconds
      g.gain.setValueAtTime(.0001,t);g.gain.setValueAtTime(.0001,u);g.gain.exponentialRampToValueAtTime(.34,end-.10);g.gain.setTargetAtTime(.0001,end-.06,.012)
      for(const [n,k] of [[62,1],[63,.8],[68,.6],[74,.35]]){
        const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(hz(n-3),u);o.frequency.exponentialRampToValueAtTime(hz(n+.7),end)
        for(const [f,w] of [[820,.5],[1250,.4],[2700,.16]])o.connect(filter('bandpass',f,7,gain(g,w*k)))
        play([o,osc('sine',6.2,gain(o.detune,28))],u,end+.1)
      }
      const low=gain(fx),h=osc('sine',41,low);low.gain.setValueAtTime(.0001,t);low.gain.linearRampToValueAtTime(.40,end-.1);low.gain.setTargetAtTime(.0001,end-.05,.02);play([h],t,end+.2)
    },
    /** Marble giving way where a wall was touched. */
    crack(side=0,size=1){
      const q=sound.kit;if(!q)return
      const {ac,fx,gain,osc,hiss,filter,play}=q,t=ac.currentTime,pan=ac.createStereoPanner();pan.pan.value=side*.5;pan.connect(fx)
      // A dry snap, then splinters running away through the stone.
      for(const [wait,v,f] of [[0,1,2400],[.045,.5,3600],[.11,.62,1900],[.19,.3,4200],[.31,.24,2900],[.47,.13,3800]]){
        const g=gain(pan),b=filter('bandpass',f,1.1,g),s=t+wait*(1+Math.random()*.4)
        g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.85*v*size,s+.002);g.gain.exponentialRampToValueAtTime(.0001,s+.055+.04*v)
        play([hiss(b)],s,s+.12)
      }
      const g=gain(pan),o=osc('sine',118,g);o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(41,t+.16)
      g.gain.setValueAtTime(.7*size,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);play([o],t,t+.34)
    },
    /** Four hundred metres of road letting go. */
    rumble(seconds){
      const q=sound.kit;if(!q)return
      const {ac,fx,gain,osc,hiss,filter,play}=q,t=ac.currentTime,g=gain(fx),f=filter('lowpass',240,.8,gain(g,1.5))
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.40,t+.35)
      for(let i=1;i<seconds*5;i++)g.gain.setTargetAtTime((.05+Math.random()*.07)*(1-i/(seconds*5.5)),t+.4+i/5,.09)
      g.gain.setTargetAtTime(0,t+seconds,.5)
      const low=osc('sine',34,gain(g,.9));low.frequency.linearRampToValueAtTime(25,t+seconds)
      play([hiss(f),low],t,t+seconds+2)
    },
    /** One slab arriving under you. */
    thud(side=0){
      const q=sound.kit;if(!q)return
      const {ac,fx,gain,osc,hiss,filter,play}=q,t=ac.currentTime,pan=ac.createStereoPanner();pan.pan.value=side;pan.connect(fx)
      const g=gain(pan),o=osc('sine',92,g),f=filter('lowpass',700,.7,gain(g,.8));o.frequency.exponentialRampToValueAtTime(38,t+.18)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.34)
      play([o,hiss(f)],t,t+.36)
    }
  }
}
