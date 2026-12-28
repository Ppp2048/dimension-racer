import {thunder} from './thunder.js'
import {donors,recording} from '../recordings.js'

// Everything the story sounds like, made in the browser and sent through the
// game's own mixer, so mute, volume and pause all apply to it.
// A missing line is heard as a murmur in its speaker's own voice.
const vowels={a:[750,1180],e:[530,1840],i:[300,2300],o:[560,860],u:[330,900],y:[300,2100]}
// side: where the voice sits, from your left ear (-1) to your right (1).
const voices={
  purba:{pitch:318,size:1.3,pace:.112,swing:.3,radio:true,side:.12,level:.5},
  raju:{pitch:118,size:1.,pace:.142,swing:.12,side:.08,level:.42},
  vijay:{pitch:84,size:.92,pace:.178,swing:.05,breath:true,side:-.34,level:.62},
  // You sound like Vijay, because Vijay was you all along. Only here it is close, and nobody else.
  you:{pitch:92,size:.94,pace:.165,swing:.1,side:0,level:.55},
  tara:{pitch:208,size:1.14,pace:.15,swing:.14,side:-.2,level:.46},
  chakri:{pitch:152,size:1.06,pace:.098,swing:.32,side:-.28,level:.5},
  kaka:{pitch:112,size:.96,pace:.168,swing:.22,radio:true,side:.32,level:.5}
}
const minor=[[45,52,57,60,64],[41,48,57,60,65],[38,50,57,62,65],[40,52,56,59,64]]
const hz=n=>440*2**((n-69)/12)

/** Turns what import.meta.glob found into {name:url}. Later groups win over earlier ones. */
export const takes=(...groups)=>Object.fromEntries(groups.flatMap(Object.entries).map(([path,url])=>[path.split('/').at(-1).replace(/\.\w+$/,''),url]))

/** lines: {id:[who,text,close]}. close means no radio at all: true is right beside you, 'near' a few steps off, 'wind' somewhere over the hill (see wind()). clips: {id:url}. storm makes the thunder too, which takes a moment. */
export function radio(app,{lines,clips={},storm:weather=false,chords=minor}){
  let ac,fx,voice,score,music,noise,world=1,next=0,count=0,drone
  const ended=[],buffers={}
  let talk=0,rise={},hold=0,foe=null,far={side:0,near:.5,nodes:null}
  // Decoded before the first key press, so the very first line is ready in time.
  const early=new OfflineAudioContext(1,1,44100)
  for(const [id,url] of Object.entries(clips))fetch(url).then(r=>r.arrayBuffer()).then(b=>early.decodeAudioData(b)).then(b=>buffers[id]=b).catch(()=>{})
  // One strike beside the road, two further off. A recording named thunder-near or thunder-far wins.
  const storm=weather?[{near:70,seed:3},{near:420,seed:11},{near:1500,seed:29}].map(o=>{
    const [l,r]=thunder(o),b=early.createBuffer(2,l.length,44100)
    b.copyToChannel(l,0);b.copyToChannel(r,1);return b
  }):[],rolling=[]
  // While someone speaks, the car, the rain and the score step back.
  function level(fade){
    const t=ac.currentTime,g=app.audio.world.gain,q=music.gain
    g.cancelScheduledValues(t);q.cancelScheduledValues(t)
    if(t<talk){
      g.setTargetAtTime(world*.24,t,Math.min(fade,.07));q.setTargetAtTime(.42,t,.07)
      g.setTargetAtTime(world,talk,.3);q.setTargetAtTime(1,talk,.35)
    }else{g.setTargetAtTime(world,t,fade);q.setTargetAtTime(1,t,.2)}
  }
  function ready(){
    const a=app.audio
    if(!a.ac||!a.fx||a.asleep)return false
    if(ac===a.ac)return ac.state==='running'
    ac=a.ac
    fx=ac.createGain();fx.connect(a.fx)
    // Even, close and a little bright, like a voice in a film mix.
    const hold=ac.createDynamicsCompressor();hold.threshold.value=-20;hold.ratio.value=3.5;hold.attack.value=.004;hold.release.value=.16
    const near=ac.createBiquadFilter();near.type='peaking';near.frequency.value=2700;near.Q.value=.8;near.gain.value=3
    voice=ac.createGain();voice.gain.value=1.5;voice.connect(near);near.connect(hold)
    // A shout must never be louder than a loudspeaker can go. The trim undoes the browser's make-up gain.
    const top=ac.createDynamicsCompressor(),even=ac.createGain();top.threshold.value=-2.5;top.knee.value=0;top.ratio.value=20;top.attack.value=.001;top.release.value=.08;even.gain.value=.85
    hold.connect(top);top.connect(even);even.connect(fx)
    music=ac.createGain()
    // Thunder, brass and score can land on the same instant; this keeps the sum clean. The trim undoes the browser's make-up gain.
    const calm=ac.createDynamicsCompressor(),trim=ac.createGain()
    calm.threshold.value=-14;calm.knee.value=8;calm.ratio.value=5;calm.attack.value=.002;calm.release.value=.18;trim.gain.value=.5
    music.connect(calm);calm.connect(trim);trim.connect(fx)
    score=ac.createGain();score.gain.value=0;score.connect(music)
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
    const n=noise.getChannelData(0)
    for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1
    a.world.gain.value=world
    return ac.state==='running'
  }
  const gain=(to,value=0)=>{const g=ac.createGain();g.gain.value=value;g.connect(to);return g}
  const osc=(type,f,to)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.connect(to);return o}
  const hiss=to=>{const b=ac.createBufferSource();b.buffer=noise;b.loop=true;b.connect(to);return b}
  const filter=(type,f,q,to)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b}
  function play(nodes,from,to){for(const n of nodes){n.start(from);n.stop(to)}nodes[0].onended=()=>nodes.forEach(n=>n.disconnect())}
  // Two clicks and a breath of static open and close the walkie-talkie.
  function click(t){
    const g=gain(voice),f=filter('bandpass',2100,.8,g)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.11)
    play([hiss(f)],t,t+.14)
  }
  // A recorded blow, straight to the mix: nothing ducks it and nothing squashes it.
  function strike(id,level,side=0,wait=0){
    if(!buffers[id])return
    const src=ac.createBufferSource(),place=ac.createStereoPanner(),g=gain(fx,level);place.pan.value=side;place.connect(g)
    src.buffer=buffers[id];src.connect(place);src.start(ac.currentTime+wait);src.onended=()=>g.disconnect()
  }
  return {
    get awake(){return ready()},
    /** Somebody is speaking, so everything else should step back. */
    get speaking(){return !!ac&&ac.currentTime<talk},
    /** For the sounds only one chapter needs. Null until sound is allowed. music is ducked by speech, fx is not. */
    get kit(){return ready()?{ac,fx,music,gain,osc,hiss,filter,play,strike,take:id=>buffers[id]}:null},
    /** Seconds the line takes, whether or not sound is allowed yet. */
    say(id){
      const [who,text,close]=lines[id],v=close?{...voices[who],radio:false,side:close==='near'?voices[who].side:close==='wind'?far.side:0}:voices[who]
      const parts=text.toLowerCase().match(/[aeiouy]+|[.,!?…]+/g)||[]
      let length=.12
      const marks=parts.map(p=>{const at=length;length+=/[aeiouy]/.test(p)?v.pace*(p.length>1?1.25:1):/,/.test(p)?.16:.3;return [p,at]})
      if(!ready())return length
      const t=ac.currentTime+.03
      if(buffers[id]){
        const src=ac.createBufferSource();src.buffer=buffers[id]
        // Purba talks out of a small toy speaker; Vijay from just behind your left ear.
        const place=ac.createStereoPanner();place.pan.value=v.side;place.connect(voice)
        if(close==='wind'){
          // Carried over the sand: no body to it, a little late off the far slope.
          const g=gain(place),air=filter('lowpass',2400,.5,g),thin=filter('highpass',260,.6,air),echo=ac.createDelay(1),again=gain(echo,.36),late=gain(place,.42)
          echo.delayTime.value=.37;g.connect(echo);echo.connect(again);echo.connect(late)
          src.connect(thin);far.nodes={place,g,air};this.wind(far.side,far.near,.01)
        }else src.connect(v.radio?filter('highpass',330,.7,filter('lowpass',4300,.7,place)):place)
        talk=t+buffers[id].duration+.12;level(.07)
        if(v.radio){click(t);click(t+buffers[id].duration+.05)}
        src.start(t+.05);ended.push(src)
        return buffers[id].duration+.1
      }
      const out=v.radio?filter('highpass',430,.7,filter('lowpass',3400,.9,gain(voice,1.25))):filter('lowpass',v.breath?2400:4200,.5,voice)
      const env=gain(out),low=filter('bandpass',600,5,env),high=filter('bandpass',1500,8,gain(env,.62))
      const source=v.breath?[hiss(low),hiss(high),osc('sawtooth',v.pitch,gain(low,.35))]:[osc('sawtooth',v.pitch,low)]
      if(!v.breath)source[0].connect(high)
      const pitch=source.at(-1).frequency
      marks.forEach(([p,at],i)=>{
        if(!/[aeiouy]/.test(p))return
        const when=t+at,[a,b]=vowels[p[0]],ask=marks.slice(i+1).find(m=>!/[aeiouy]/.test(m[0]))?.[0]||''
        const near=marks.slice(i+1).findIndex(m=>!/[aeiouy]/.test(m[0]))
        const lift=near>=0&&near<2?ask.includes('?')?.3:ask.includes('!')?.16:-.12:0
        const wander=((text.charCodeAt(i*3%text.length)*7919)%100/50-1)*v.swing
        pitch.setTargetAtTime(v.pitch*(1+wander*.5+lift*(v.breath?.3:1)),when,.024)
        low.frequency.setTargetAtTime(a*v.size,when,.018);high.frequency.setTargetAtTime(b*v.size,when,.018)
        env.gain.setTargetAtTime(v.level*(ask.includes('!')?1.25:1)*(v.breath?2.4:1),when,.014)
        env.gain.setTargetAtTime(0,when+v.pace*.62,.022)
      })
      if(v.radio){click(t);click(t+length+.02)}
      play(source,t,t+length+.2);ended.push(...source)
      return length
    },
    /** Where on the wind a voice is, while it speaks: side from -1 to 1, near from 0 to 1. */
    wind(side,near=.5,soon=.12){
      far.side=side;far.near=near
      if(!ac||!far.nodes)return
      const t=ac.currentTime,{place,g,air}=far.nodes
      place.pan.setTargetAtTime(side*.85,t,soon);g.gain.setTargetAtTime(.62+.5*near,t,soon);air.frequency.setTargetAtTime(1900+3400*near,t,soon)
    },
    hush(){for(const n of ended.splice(0))try{n.stop()}catch{};if(ac&&talk>ac.currentTime){talk=0;level(.1)}},
    /** How loud the car and the weather are, 0 to 1. */
    outside(x,seconds=.3){
      world=x
      if(ready())level(seconds/3)
    },
    /** size 1 is beside you and cracks at once; anything less rolls in later from the hills. */
    thunder(size=1){
      if(!ready())return
      const near=size>=.9,far=1+(Math.random()*2|0),clip=near?buffers['thunder-near']||storm[0]:buffers[far>1&&buffers['thunder-far-2']?'thunder-far-2':'thunder-far']||storm[far]
      if(!clip)return
      const t=ac.currentTime+(near?.07:.45+Math.random()*1.1),src=ac.createBufferSource(),g=gain(music)
      src.buffer=clip;src.playbackRate.value=.88+Math.random()*.2;src.connect(g)
      g.gain.setValueAtTime(near?1.25:.4+.55*size,t)
      // An older roll makes room for the new one.
      for(const o of rolling.splice(0))o.gain.setTargetAtTime(0,t,near?.12:.7)
      rolling.push(g);src.start(t);src.onended=()=>g.disconnect()
    },
    /** drop: how far the note falls as it goes past you. */
    horn(seconds=1.4,drop=0){
      if(!ready())return
      const t=ac.currentTime,g=gain(music),f=filter('lowpass',1700,.8,g);rise.horn=g
      g.gain.setTargetAtTime(drop?.1:.3,t,.03);if(drop)g.gain.setTargetAtTime(.42,t+seconds*.55,.35)
      g.gain.setTargetAtTime(0,t+seconds,.3)
      const nodes=[233,277,349].map(n=>osc('sawtooth',n*(1+drop*.35),f))
      if(drop)nodes.forEach((o,i)=>o.frequency.setTargetAtTime([233,277,349][i]*(1-drop*.6),t+seconds,.09))
      play(nodes,t,t+seconds+1.4)
    },
    /** Out of the tunnel: the whole storm at once. */
    gust(){
      if(!ready())return
      const t=ac.currentTime,g=gain(music),f=filter('bandpass',500,.5,g)
      f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(1500,t+.5);f.frequency.exponentialRampToValueAtTime(380,t+2.4)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.22);g.gain.exponentialRampToValueAtTime(.0001,t+2.6)
      play([hiss(f)],t,t+2.7)
    },
    /** Forty tonnes going by the window. */
    rush(){
      if(!ready())return
      const t=ac.currentTime,p=ac.createStereoPanner(),g=gain(p),f=filter('lowpass',3200,.6,g);p.connect(fx)
      p.pan.setValueAtTime(.2,t);p.pan.linearRampToValueAtTime(.9,t+.4)
      f.frequency.setValueAtTime(3600,t);f.frequency.exponentialRampToValueAtTime(190,t+.9)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.95,t+.07);g.gain.exponentialRampToValueAtTime(.0001,t+1.2)
      play([hiss(f),osc('sine',52,gain(g,.8))],t,t+1.3)
    },
    /** Everything lets go at once, and there is only blood in your ears. The quiet before a blow is what makes it land. */
    breath(left=.1){
      if(!ready())return
      const t=ac.currentTime
      for(const g of [rise.climb,rise.skid,...rolling.splice(0)])if(g){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.07)}
      this.outside(left,.22);hold=t+3
      score.gain.cancelScheduledValues(t);score.gain.setTargetAtTime(.0,t,.08)
      // Air drawn in: a low swell that stops where the hit begins.
      const g=gain(fx),f=filter('lowpass',150,.7,g);f.frequency.exponentialRampToValueAtTime(720,t+1.3)
      g.gain.setValueAtTime(.0001,t+.1);g.gain.exponentialRampToValueAtTime(.2,t+1.35);g.gain.setTargetAtTime(0,t+1.4,.03);rise.air=g
      play([hiss(f),osc('sine',41,gain(g,.9))],t+.1,t+1.7)
    },
    /** Bodywork on bodywork, once. */
    slam(){
      if(!ready())return
      const t=ac.currentTime;rise.air?.gain.cancelScheduledValues(t);rise.air?.gain.setTargetAtTime(0,t,.01)
      strike('slam',1.5,-.12)
      // The weight of it: a drop you feel more than hear.
      const g=gain(fx),o=osc('sine',74,g);o.frequency.setValueAtTime(74,t);o.frequency.exponentialRampToValueAtTime(29,t+.42)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.8,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.75)
      play([o],t,t+.8)
    },
    /** Low brass, once, when the picture cuts to Vijay. */
    sting(up=1){
      if(!ready())return
      const t=ac.currentTime,g=gain(music),f=filter('lowpass',300,2.2,g)
      f.frequency.setValueAtTime(240,t);f.frequency.exponentialRampToValueAtTime(1900,t+.12);f.frequency.exponentialRampToValueAtTime(170,t+2.2)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+2.5)
      play([55,55.4,82.3,110.6,116.5].map(n=>osc('sawtooth',n*up,f)),t,t+2.6)
    },
    /** Everything tightening, up to the moment the tyres let go. */
    climb(seconds){
      if(!ready())return
      const t=ac.currentTime,g=gain(music),f=filter('bandpass',300,1.4,g)
      f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(3400,t+seconds)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+seconds);g.gain.setTargetAtTime(0,t+seconds,.03);rise.climb=g
      const notes=[110,116.5,164.8].map(n=>osc('sawtooth',n,gain(f,.5)))
      notes.forEach(o=>o.frequency.exponentialRampToValueAtTime(o.frequency.value*2.1,t+seconds))
      play([hiss(f),...notes],t,t+seconds+.3)
    },
    /** Locked tyres on a wet road. */
    skid(seconds){
      if(!ready())return
      const t=ac.currentTime,g=gain(fx),wet=filter('highpass',2600,.5,gain(g,.35))
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.34,t+.09);g.gain.setValueAtTime(.34,t+seconds*.8);g.gain.exponentialRampToValueAtTime(.0001,t+seconds)
      rise.skid=g
      const nodes=[hiss(wet)]
      for(const [f,q,v] of [[870,16,1.5],[1190,20,1.1],[1730,18,.7]]){
        const b=filter('bandpass',f,q,gain(g,v));nodes.push(hiss(b))
        for(let i=0;i<seconds*9;i++)b.frequency.setTargetAtTime(f*(1-.16*i/(seconds*9)+.05*Math.sin(i*2.7+f)),t+i/9,.04)
      }
      play(nodes,t,t+seconds+.1)
    },
    /** The other engine: the same car as yours, pitched a little lower, heard from wherever it is. */
    chase(at){
      if(!ready())return
      if(!foe||foe.ac!==ac){
        if(!at)return
        const out=gain(app.audio.engine||app.audio.world),pan=ac.createStereoPanner(),body=filter('lowpass',1200,.4,pan);pan.connect(out)
        foe={ac,out,pan,body,take:recording(ac,body,Object.hasOwn(donors,at.id)?at.id:'amg'),rpm:3000}
      }
      const t=ac.currentTime
      if(!at){foe.out.gain.setTargetAtTime(0,t,.12);return}
      const {gap,across,speed,closing,load}=at,far=Math.hypot(gap,across)
      // Behind you it is mostly rumble; beside you it is the whole engine.
      foe.out.gain.setTargetAtTime(1.7/(1+(far/8.5)**2),t,.07)
      foe.pan.pan.setTargetAtTime(Math.max(-.85,Math.min(.85,across/(2.2+Math.abs(gap)*.5))),t,.07)
      foe.body.frequency.setTargetAtTime(gap<-4?900+60*Math.max(0,40+gap):5200,t,.12)
      const want=2700+speed%14.5/14.5*3300+500*load
      foe.rpm+=(want-foe.rpm)*(want<foe.rpm?.22:.08)
      foe.take?.update(foe.rpm*.9*(1+Math.max(-30,Math.min(30,closing))/340),load)
    },
    /** Mass, metal and glass in one blow; then steam, rain and the ringing in your own ears. */
    crash(){
      if(!ready())return
      const t=ac.currentTime
      for(const g of [rise.skid,rise.air,rise.horn])if(g){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.015)}
      strike('crash',1.5);strike('after',.55,0,1.1)
      const ring=gain(fx)
      ring.gain.setValueAtTime(.0001,t+.5);ring.gain.exponentialRampToValueAtTime(.035,t+1.3);ring.gain.setTargetAtTime(0,t+2.4,.6)
      play([osc('sine',3140,ring),osc('sine',3158,ring)],t+.5,t+5)
    },
    /** The line on the monitor. */
    flat(seconds){
      if(!ready())return
      const t=ac.currentTime,g=gain(fx)
      g.gain.setTargetAtTime(.085,t,.02);g.gain.setTargetAtTime(0,t+seconds,.12)
      play([osc('sine',932,g)],t,t+seconds+.8)
    },
    /** Paper the size of a coast. */
    fold(){
      if(!ready())return
      const t=ac.currentTime,g=gain(fx),f=filter('bandpass',420,.6,g)
      f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(1900,t+3.4);f.frequency.linearRampToValueAtTime(500,t+6)
      for(let i=0;i<34;i++)g.gain.setTargetAtTime(.1+.34*Math.abs(Math.sin(i*2.4)*Math.sin(i*.31)),t+i*.17,.03)
      g.gain.setTargetAtTime(0,t+5.8,.3)
      play([hiss(f)],t,t+7)
    },
    /** Heart and score share one clock. level 0 is the heart alone. */
    beat(bpm,level,heart=1){
      if(!ready())return
      const now=ac.currentTime
      if(now>hold)score.gain.setTargetAtTime(Math.min(1.3,app.prefs.music/.38),now,.2)
      if(next<now-.5)next=now+.05
      while(next<now+.14){
        const t=next,span=60/bpm,chord=chords[(count>>3)%4]
        for(const [at,f,v] of [[0,58,1],[Math.min(.17,span*.3),48,.7]]){
          const g=gain(score),o=osc('sine',f*1.9,g)
          o.frequency.exponentialRampToValueAtTime(f*.72,t+at+.09)
          g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(.62*v*heart+.0001,t+at+.012);g.gain.exponentialRampToValueAtTime(.0001,t+at+.2)
          play([o],t+at,t+at+.24)
        }
        if(level>.02){
          if(!(count&7)){
            // A slow pad under everything, one chord for eight beats.
            const g=gain(score),f=filter('lowpass',380+1500*level,.6,g),end=t+span*8
            g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05*(.4+level),t+.7);g.gain.setTargetAtTime(0,end-.2,.25)
            play(chord.slice(1).flatMap(n=>[osc('sawtooth',hz(n)*1.003,f),osc('sawtooth',hz(n)*.997,f)]),t,end+1.2)
          }
          const steps=level>.45?4:2
          for(let i=0;i<steps;i++){
            const at=t+span*i/steps
            const g=gain(score),f=filter('lowpass',240+900*level,3,g)
            g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.17*level+.01,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+span/steps*.8)
            play([osc('sawtooth',hz(chord[0]-(i%2?0:12)),f)],at,at+span/steps)
            if(level>.62){
              const h=gain(score),a=osc('triangle',hz(chord[1+(count+i)%4]+12),h)
              h.gain.setValueAtTime(.0001,at);h.gain.exponentialRampToValueAtTime(.07*level,at+.006);h.gain.exponentialRampToValueAtTime(.0001,at+.17)
              play([a],at,at+.2)
              const c=gain(score),cf=filter('highpass',7200,.7,c)
              c.gain.setValueAtTime(i%2?.05*level:.022,at);c.gain.exponentialRampToValueAtTime(.0001,at+.05)
              play([hiss(cf)],at,at+.07)
            }
          }
        }
        count++;next+=span
      }
    }
  }
}
