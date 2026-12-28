import * as T from 'three'
import {Pulse} from '../series/story/pulse.js'
import {radio,takes} from '../series/story/radio.js'
import {screen} from '../series/story/screen.js'
import {outline} from '../series/story/rival.js'
import {lay,overlap} from '../series/story/solid.js'
import {journal,BOARDS} from '../series/journal.js'
import {chakri,kaka,leaves,morning,sparks,tara,vijay,water} from './cast.js'
import {sounds} from './sounds.js'
import {CHOICE,FALLS,FROM,GATE,GONE,LAST,PARKED,PERIOD,RACE,TEMPLE,TOGETHER,beats as script,breathing,checkpoint,lines,names,nextLead,pedals,riding,start as grid,stream,within} from './lines.js'
import './story.css'

const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const clips=takes(import.meta.glob('./forest/*.mp3',{eager:true,query:'?url',import:'default'}),import.meta.glob('./voices/*.mp3',{eager:true,query:'?url',import:'default'}))
const plates=import.meta.glob('./page/*.mp4',{eager:true,query:'?url',import:'default'}),plate=name=>plates['./page/'+name+'.mp4']
const key='drift-delirium/story'
const carried=()=>{
  const raw=new URLSearchParams(location.search).get('lead');if(raw!==null&&Number.isFinite(+raw))return clamp(+raw,-20,20)
  try{const was=JSON.parse(localStorage.getItem(key));if(Number.isFinite(was?.lead))return was.lead}catch{}
  return 0
}
/** Warm open fifths under a slow tune: the first chapter that is not afraid. */
const chords=[[41,53,57,60,65],[48,55,60,64,67],[38,53,57,62,65],[46,53,58,62,65]]
const DOWN=new T.Vector3(0,1,0),PALE='#f3f4e6'
const found=()=>{try{const b=journal().boards;return Object.values(b).reduce((n,bits)=>{for(let i=0;i<BOARDS;i++)n+=bits>>i&1;return n},0)}catch{return 0}}
const pedal=(name,grips)=>`<svg viewBox="0 0 60 ${name==='go'?92:64}" data-pedal="${name}" aria-hidden="true"><defs><clipPath id="clip-${name}"><rect x="0" y="0" width="60" height="100"/></clipPath></defs><path class="edge" d="${name==='go'?'M17 3h30q8 0 7 8l-7 70q-1 8-9 8H18q-8 0-8-8l0-70q0-8 7-8Z':'M10 4h40q8 0 8 8v40q0 9-9 9H11q-9 0-9-9V12q0-8 8-8Z'}"/><path class="full" clip-path="url(#clip-${name})" d="${name==='go'?'M17 3h30q8 0 7 8l-7 70q-1 8-9 8H18q-8 0-8-8l0-70q0-8 7-8Z':'M10 4h40q8 0 8 8v40q0 9-9 9H11q-9 0-9-9V12q0-8 8-8Z'}"/>${grips.map(y=>`<path class="grip" d="M18 ${y}h24"/>`).join('')}</svg>`

// Chapter six, Breathe. It rides on the ordinary Living Wilds drive: the same car, physics and forest.
export async function chapter(app){
  const {me}=app
  const ui=screen({names,chapter:6,title:'Home.',next:'',ink:'244,241,234',hot:'190,236,120',buttons:[['again','Drive it again'],['free','Free drive'],['home','Garage']]})
  ui.cover(1,PALE);document.body.classList.add('sp-story')
  const film=document.createElement('video');Object.assign(film,{className:'page',muted:true,playsInline:true,preload:'auto'});film.setAttribute('aria-hidden','true');ui.root.prepend(film)
  const deck=document.createElement('div');deck.className='pedals';deck.innerHTML=`<span>${pedal('brake',[20,32,44])}<kbd>S</kbd></span><span>${pedal('go',[20,34,48,62])}<kbd>W</kbd></span>`;ui.root.append(deck)
  const people=document.createElement('div');people.className='credits';ui.root.append(people)
  const fills={go:deck.querySelector('#clip-go rect'),brake:deck.querySelector('#clip-brake rect')}
  const audio={get ac(){return app.bus.ctx},get fx(){return app.bus.fx},get world(){return app.bus.world},get asleep(){return !app.bus.ctx||app.muted}}
  const sound=radio({audio,prefs:{music:.38}},{lines,clips,chords}),fx=sounds(sound)
  // One after the other: each brings its own model.
  const foe=await vijay(app),green=await tara(app),amber=await chakri(app),old=await kaka(app)
  const spray=water(app),spark=sparks(app),dawn=morning(app),wind=leaves(app),wheel=foe.wheel,u=app.world.g.u,rig=app.world.g.rig,sky=rig.weather
  app.world.g.cast=[foe.root,green.root,amber.root,old.root]
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let state='card',begun=false,pulse=new Pulse(),beats=[],clock=0,world=0,t=0,shot=null,line=null,queue=[],gap=0,flats=0,prompt=null
  let quake=0,lead=carried(),laps=0,mine=foe,measured=null,aimX=0,racing=false,phase='breathe'
  let lung=0,side=0,share=0,lit=false,said=0,ram=null,leap=null,letter=0,choice=null,feet=pedals(),ending=null,ended=0,wash=0,shown=false,skip=false,drew=0
  // How much of the forest's breath you have under you, how long it has carried you, and how fast you may go.
  let flow=0,carry=0,rode=0,chance=0,cap=13,taught=false

  // ---- cameras. Hard cuts, each with its own length.
  const eye=new T.Vector3(),aim=new T.Vector3(),tmp=new T.Vector3(),way=new T.Vector3()
  const at=(s,x,y,to=new T.Vector3())=>{const p=app.road(s,x);return to.set(p.x,p.y+y,p.z)}
  const shots={
    // Lying on your back under the trees, watching them breathe.
    canopy:{time:4.7,start(){this.s=me.s+30;this.x=me.offset<0?3.3:-3.3},put(k){const s=this.s,x=this.x;at(s+1.5*k,x,.75,eye);at(s+13,-x*.35,8.5+2.2*breathing(t+.5),aim);return 74}},
    // The black car in the shade behind you. Then two lamps.
    lamps:{time:3.6,put(k){at(foe.s+8.4-1.5*k,foe.offset*.4+.9,.62+.06*k,eye);at(foe.s-1,foe.offset,.62,aim);return 34-5*k}},
    pair:{time:2.5,put(k){const o=Math.sign(foe.offset)||1;at(me.s-6.8+1.5*k,o*3.9,1.25,eye);at((me.s+foe.s)/2+3.4,(me.offset+foe.offset)/2,.55,aim);return 52}},
    // Beside your back wheel, looking at what is coming, and then at what comes down.
    ram:{time:3.5,then:'after',put(k){k*=1.37;at(me.s-1.2+.5*k,me.offset+3.0,1.0+.15*k,eye);at(me.s-9.0,mix(-1.2,me.offset-.8,smooth(.1,.5,k)),mix(1.7,.75,smooth(.15,.45,k)),aim);return 58}},
    after:{time:3.4,start(){this.s=clamp(me.s-4.2,green.s+8,green.s+15.5);this.x=me.s-4.2<green.s+8?(me.offset>0?-3.2:3.2):.15},put(k){at(this.s+1.4*k*(this.x<1?1:0),this.x,.85+.1*k,eye);at(green.s,green.offset*.8,.7,aim);return 40-6*k}},
    falls:{time:2.5,start(){this.s=FALLS+20},put(k){at(this.s,-3.0,1.0,eye);at(mix(FALLS+1,Math.max(FALLS+5,amber.s),smooth(.3,.7,k)),mix(6.5,amber.offset,smooth(.3,.75,k)),mix(3.4,.8,smooth(.3,.72,k)),aim);return 50}},
    letter:{time:3.6,then:'mirror',put(k){at(PARKED.s-6.4+5.6*k,mix(-.05,.42,smooth(.1,.9,k)),mix(1.5,1.32,k),eye);old.arm.getWorldPosition(aim);aim.y+=.10;return 36-5*k}},
    mirror:{time:1.4,put(k){at(PARKED.s+13+2*k,.75,1.3,eye);at(PARKED.s,PARKED.x-.7,1.05,aim);return 32}},
    // Level, both of you, and the window ahead.
    level:{time:1e6,put(){const r=smooth(CHOICE,LAST,me.s),c=(me.offset+foe.offset)/2;at(me.s-7.4+.9*r,c*.7,1.75-.25*r,eye);at(me.s+22,c*.3,1.55+.5*r,aim);return 52-6*r}},
    wash:{time:5.4,then:'both',put(k){const o=foe.offset;at(foe.s+4.9-1.9*k,o+1.55-.25*k,1.0-.10*k,eye);at(foe.s+.5,o-.35,.62,aim);return 47-5*k}},
    both:{time:3.4,put(k){at(me.s-8.8+1.2*k,0,1.55,eye);at(me.s+14,0,1.9,aim);return 44}},
    first:{time:3,put(k){at(me.s-7.2,me.offset*.6,1.5,eye);at(me.s+16,me.offset*.3,1.8,aim);return 50-6*k}}
  }
  function cut(name){shot={name,...shots[name],age:0};shot.start?.();ui.mode('shot');app.recut()}
  function uncut(){if(!shot)return;const {then}=shot;shot=null;if(then)cut(then);else{app.recut();if(state==='drive')ui.mode('drive')}}

  // ---- voices
  const say=(...ids)=>queue.push(...ids),quiet=()=>!line&&!queue.length
  function speak(dt){
    if(line){line.left-=dt;if(line.left<=0){line=null;gap=.2;ui.quiet()}}
    else if((gap-=dt)<=0&&queue.length){
      const id=queue.shift(),[who,text]=lines[id]
      line={id,left:Math.max(sound.say(id),1.1+text.length*.034)+.25};ui.say(who,text)
    }
  }
  function silence(){queue=[];line=null;ui.quiet();sound.hush()}
  const phone=()=>!!window.phoneLink?.().phone
  function ask(label,text,left=3.2){prompt={left};ui.ask(label,text)}

  // ---- the drive
  function opening(from=FROM){
    silence();shot=null;clock=0;api.rate=1;begun=true;prompt=null;quake=0;ram=leap=null;letter=0;choice=null;feet=pedals();ending=null;ended=0;wash=0;shown=false;share=0;flow=carry=0;cap=from<=FROM?15:28;if(from<=FROM){rode=chance=0;taught=false}
    ui.card();ui.ask();ui.mode('drive');ui.cover(1,PALE);film.classList.remove('on');film.pause();deck.classList.remove('on');people.replaceChildren();sound.outside(1,.3);rig.weather=sky
    for(const o of [foe,green,amber,old])o.hide();spray.hide();amber.dissolve(0,0);foe.wash(0);foe.lights(from>=RACE?1:0);lit=from>=RACE;said=lit?2:0
    beats=script.filter(b=>b.at>=from);app.launch(from,0,from<=FROM?15:28);aimX=0;racing=false;side=0
    state='drive';phase=from<RACE?'breathe':'race'
    if(from<=FROM)pulse=new Pulse(54)
    if(from>=RACE){meet(from===RACE?grid(lead,30):-11);racing=true;share=from===RACE?0:1}
  }
  function start(){if(state==='card')opening()}
  function meet(ahead){side=me.offset>.4?-1:1;foe.show(me.s+ahead,side*2.35,Math.max(18,me.speed));wheel.reset(foe)}

  const acts={
    breathe(){if(!calm.matches)cut('canopy');say('own')},
    lamps(){side=1;foe.show(me.s-17,1.7,me.speed);wheel.reset(foe);foe.lights(0);phase='lamps';cut('lamps');clock=0;pulse.value=Math.min(99,pulse.value+8)},
    race(){
      if(phase==='lamps'&&said<2)said=2
      phase='race';racing=true;share=0
      if(Math.abs(lead)<.05)ask(phone()?'Go':'W','Race Vijay to the last gate',3.2);else ask(Math.abs(lead).toFixed(1)+' s',lead<0?'You start ahead':'Vijay starts ahead',3.2)
    },
    temple(){if(foe.here)ram={t:0,hit:false,landed:false,ready:false}},
    letter(){old.park();letter=.001;cut('letter');fx.paper()},
    choose(){
      phase='choose';silenceLate();cut('level');side=me.offset>0?-1:1;ui.ask();prompt=null;deck.classList.add('on');feet=pedals();fx.gate(5);ui.mode('shot')
    }
  }
  /** Nothing is said over the last choice. */
  function silenceLate(){if(queue.length)queue=[]}

  // ---- staying on the road
  let leaning=0,lost=0
  /** Leaning on another car must not spin you, and nobody is ever left sideways or among the trees. */
  function steady(live){
    if(!(world>0))return
    leaning=Math.max(0,leaning-world)
    const skew=Math.abs(me.yaw),k=Math.max(live?.slide?0:smooth(.38,.70,skew),leaning>0?smooth(.10,.34,skew):0)
    if(k>0&&skew<2.4)app.steady(-me.yaw*3.2,k*(1-Math.exp(-world*11)))
    const out=Math.sign(me.offset),past=Math.abs(me.offset)-3.3,away=me.lateral*out
    if(past>0){const most=Math.max(-2.5,1.2-past*2.8);if(away>most)app.kick(0,-out*(away-most)*(1-Math.exp(-world*16)))}
    const bad=me.upright<.72||skew>1.35||Math.abs(me.offset)>5.4||live?.gas>0&&Math.abs(me.speed)<2.5
    lost=bad?lost+world:0
    if(lost>(me.upright<.72?.35:.8)){lost=0;leaning=0;app.launch(me.s,clamp(me.offset,-2.4,2.4),20);aimX=clamp(me.offset,-2.4,2.4);quake=Math.max(quake,.4)}
  }
  /** How fast this stretch wants to be. The bends have a word in it too. */
  function wanted(s){
    if(state!=='drive')return ending==='both'?7.5:ending==='home'?34:24
    if(phase==='breathe')return s<BREATHE_END-20?18:25+5*flow
    if(phase==='lamps')return shown?25:20.5
    if(phase==='choose')return 27
    if(ram&&!ram.done)return 24
    if(s>PARKED.s-165&&s<PARKED.s+22)return s<PARKED.s-40?27:21
    return s>PARKED.s?31:leap?.towing?47:38+9*flow
  }
  /** You are never grabbed: the most you may do climbs and falls like a car does. */
  const limit=()=>cap
  function pace(){
    if(!(world>0))return
    const w=wanted(me.s),hard=ram&&!ram.done||phase==='choose'||state==='gate'
    cap=w>cap?Math.min(w,cap+world*(phase==='breathe'?3.2:6.5)):Math.max(w,cap-world*(hard?11:4.6))
  }
  /** What the forest sounds like from here. In a room, or on a card, it is a long way off. */
  function woods(){
    if(!app.bus.fx)return
    const away=me.s-FALLS,here=state==='drive'||state==='gate'
    fx.forest({speed:here?me.speed:0,flow:here?flow:0,breath:u.breath.value,race:racing&&phase==='race'?1:phase==='lamps'?.45:0,falls:away>40?away*1.6:Math.abs(away),across:away>8?.2:1,quiet:here?phase==='choose'?.45:0:1})
  }
  /** In the stream of leaves the wind is behind you, and your heart comes down. */
  function breeze(dt){
    const free=state==='drive'&&!shot&&phase!=='choose',on=free?riding(me.s,me.offset):0
    if(world>0){
      flow+=(on-flow)*(1-Math.exp(-world*(on>flow?2.6:1.5)));carry+=(flow-carry)*(1-Math.exp(-world*(flow>carry?.9:.22)))
      if(free&&within(me.s)){chance+=world;rode+=world*on}
      if(flow>.05&&free&&me.speed<cap)app.kick(5.5*flow*world,0)
      if(on>.3)pulse.value=Math.max(24,pulse.value-world*3.2*on)
    }
    if(free&&!taught&&within(me.s+6)){taught=true;ask(phone()?'Steer':'A D','Ride the leaves. The wind carries you.',4.2)}
    wind.update(world,me,t,flow)
  }
  const BREATHE_END=210
  /** Room to either side of the middle for the centre of a car. */
  const MOST=3.15,SIDE=3.4

  // ---- the others
  function pushed(t0,most=MOST){
    const body={...me},was=body.lateral,across=body.offset
    wheel.apart(t0,body,mine.shape,world,most)
    if(world>0&&(body.lateral!==was||body.offset!==across)){app.kick(0,clamp(body.lateral-was+(body.offset-across)*8,-3,3));leaning=.6}
    // Whatever is still shared after that, they give up: your car is where the physics says it is.
    wheel.apart(t0,{...me},mine.shape,0,6)
  }
  function black(){
    if(!foe.here)return
    if(ram&&!ram.done){ramming();return}
    if(ending==='both'){beside();return}
    // Close enough to matter, never close enough to be in the way.
    // The wind decides it: ride the leaves and you are past them, miss them and they are past you.
    const swing=mix(8.6,-18.5,smooth(.16,.44,carry))+1.2*Math.sin((me.s-RACE)/92)
    share=Math.min(1,share+world/9)
    let wish=phase==='lamps'?(shot?.name==='lamps'?-16+5*smooth(0,3.4,shot.age):.4):mix(grid(lead,30),swing,smooth(0,1,share))
    const passing=me.s>PARKED.s-150&&me.s<PARKED.s+40,fallen=ram?.done&&me.s<ram.until
    if(fallen||passing)wish=-15
    if(me.s>TEMPLE-150&&me.s<TEMPLE+20&&!ram)wish=-11
    if(leap&&!leap.gone)wish=-17
    if(phase==='choose'||me.s>PARKED.s+40)wish=0
    if(ending==='home')wish=-7;if(ending==='lap')wish=26
    const apart=foe.s-me.s
    let {lane}=wheel.lane(foe,me,{home:2.35,wide:foe.wide+mine.wide-.55,most:SIDE})
    // Room for both of them side by side, or not.
    const tight=Math.abs(apart)<16&&Math.abs(lane-me.offset)<foe.wide+mine.wide+.32
    if(phase==='lamps'&&shot?.name==='lamps')lane=1.5
    if(phase==='choose'||ending==='home'||ending==='lap')lane=side*2.15
    if(passing)lane=-2.15
    const aimed=tight&&phase!=='choose'?(apart>-1?Math.max(wish,8.5):Math.min(wish,-11.8)):wish
    // In the last metres they are exactly your speed.
    const pull=.62
    if(!(world>0))return
    if(phase==='choose'||me.s>PARKED.s-150){
      // The last straight: no more games. They come alongside and stay there.
      const v=me.speed+clamp((wish-apart)*1.25,-9,12);foe.speed+=clamp(v-foe.speed,-15*world,15*world)
      wheel.drive(foe,world,{speed:foe.speed,lane:passing?-2.15:side*2.15,curve:app.at(foe.s).k});if(old.here)wheel.apart(foe,{...old},old.shape,world,MOST);pushed(foe);return
    }
    wheel.drive(foe,world,{speed:Math.max(0,me.speed+clamp((aimed-apart)*pull,-9,apart<-20?24:phase==='lamps'||ending==='lap'?12:tight?14:9.5)),lane,curve:app.at(foe.s).k,push:apart<-20?22:13})
    if(green.here)wheel.apart(foe,{...green},green.shape,world,MOST+.6)
    if(old.here){const o={...old};wheel.apart(foe,o,old.shape,world,MOST)}
    pushed(foe)
    if(Math.abs(foe.offset)>3.5)foe.offset=mix(foe.offset,Math.sign(foe.offset)*3.5,1-Math.exp(-world*7))
  }
  /** Off the temple terrace, over the stream of leaves, and into the one gap there is. */
  const long=shape=>Math.max(...shape.map(p=>Math.abs(p[1])))
  function ramming(){
    const r=ram,behind=long(mine.shape)+long(green.shape)+.5,meet=behind+long(green.shape)+long(foe.shape)+.05
    if(!r.ready){
      // First they drop in behind you. You see it in the lamps.
      const apart=foe.s-me.s;wheel.drive(foe,world,{speed:Math.max(0,me.speed+clamp((-15-apart)*1.1,-11,10)),lane:clamp(me.offset,-1.6,1.6),curve:app.at(foe.s).k});pushed(foe)
      r.t+=world;if((apart<-meet-2&&Math.abs(foe.offset-me.offset)<1.5&&r.t>.4)||r.t>4&&apart<-meet-1.2){r.ready=true;r.t=0;r.from=foe.s-me.s;foe.drift=0;cut('ram');sound.sting(1.25)}
      return
    }
    r.t+=world
    const q=r.t,LAND=.92,HIT=1.18
    if(!r.hit){
      // Vijay comes at your back wheel. The nose lifts; they mean it.
      const gapNow=mix(r.from,-meet,smooth(.45,HIT,q)),s=me.s+gapNow
      foe.speed=world>0?clamp((s-foe.s)/world,8,60):foe.speed;foe.s=s;foe.offset=mix(foe.offset,clamp(me.offset,-1.6,1.6),1-Math.exp(-world*5));foe.pitch=0;foe.steer=0;foe.yaw=mix(foe.yaw,0,1-Math.exp(-world*8))
      if(q>.18){
        const k=clamp((q-.18)/(LAND-.18),0,1)
        if(!green.here){green.show(me.s-behind-2,-10.8,me.speed);green.lights(1);green.h=2.6;const r=app.at(green.s);at(green.s,-9.6,.9,tmp);way.set(Math.cos(r.a)*7,0,Math.sin(r.a)*7);spray.throw(tmp,way)}
        const x=mix(-10.8,clamp(me.offset,-1.6,1.6)-.25,k),was=green.offset
        green.s=me.s-behind+.55*(k-1);green.offset=x;green.speed=me.speed
        green.h=k<1?Math.max(0,2.7*(1-k)*(1+1.9*k)):0;green.nose=k<1?.20*(1-1.9*k)*(1-.85*k**6):0
        const across=world>0?(x-was)/world:0;green.yaw=clamp(Math.atan2(across,me.speed)*.55,-.1,.42)*(1-smooth(.92,1.12,k));if(k>=1)green.yaw=mix(.14,0,smooth(LAND,HIT,q));green.lean=-.11*Math.sin(k*3.1)
        if(k>=1&&!r.landed){r.landed=true;quake=.45;spark.throw(at(green.s,green.offset,.1),way.set(0,0,0));sound.kit?.strike('slam',.35,-.2)}
      }
      if(q>=HIT){
        // The one blow of the chapter, and it was meant for you.
        r.hit=true;r.at=q;sound.slam();quake=1;fx.slide(1.9,-.2)
        const a=app.at(green.s);way.set(Math.sin(a.a),0,-Math.cos(a.a)).multiplyScalar(me.speed*.9);spark.throw(at((green.s+foe.s)/2,green.offset+.3,.5),way)
        r.spin=0;r.v=me.speed-3;r.x=green.offset;foe.speed=me.speed-13;wheel.reset(foe);green.lights(.9)
      }
      return
    }
    const h=q-r.at
    // Hit on the right rear corner, the tail steps out and the car goes round once by a half, to the left of the road.
    r.v=Math.max(0,Math.min(r.v,Math.max(0,me.speed-1.5+h*3))-world*(9+3*smooth(.2,.9,h)));green.s+=r.v*world;green.speed=r.v
    const turn=1-Math.exp(-h*2.2);green.yaw=-1.92*turn;green.offset=mix(r.x,-2.55,smooth(0,1.5,h));green.lean=.05*Math.exp(-h*2)*Math.sin(h*9);green.steer=.8*(1-smooth(.8,1.6,h));green.h=0;green.nose=0
    {const was=green.offset;wheel.apart(green,{...me},mine.shape,0,6);r.x+=green.offset-was}
    wheel.drive(foe,world,{speed:h<.9?Math.max(4,me.speed-15):Math.max(9,me.speed-10),lane:2.5,curve:app.at(foe.s).k,brake:15,grip:12})
    wheel.apart(foe,{...green},green.shape,world,MOST+.5);pushed(foe)
    if(!r.said&&shot?.name==='after'&&shot.age>.25){r.said=true;say('mind')}
    if(h>4.6){r.done=true;r.until=me.s+130;green.speed=0;share=1}
  }
  function lioness(){
    if(!green.here||ram&&!ram.done)return
    green.speed=0;if(me.s-green.s>420)green.hide()
  }
  /** Through the water, exactly on time. */
  function onTime(dt){
    if(!leap){
      const v=Math.max(16,me.speed),lead_=v*1.62-10
      if(state==='drive'&&phase==='race'&&me.s>=FALLS-lead_&&me.s<FALLS+8){leap={t:0};cut('falls');say('newbit')}
      return
    }
    const l=leap;l.t+=world
    if(l.gone){amber.dissolve(1,world);return}
    const OUT=.62,LAND=1.42
    if(l.t<OUT)return
    if(!amber.here){amber.show(FALLS-.5,10.2,14);amber.lights(1);amber.h=4.0;wheelA.reset(amber);at(FALLS-.3,9.0,4.1,tmp);const r=app.at(FALLS);way.set(-Math.cos(r.a)*9+Math.sin(r.a)*6,0,-Math.sin(r.a)*9-Math.cos(r.a)*6);spray.throw(tmp,way);fx.burst();quake=.35;l.s=amber.s}
    const k=clamp((l.t-OUT)/(LAND-OUT),0,1)
    if(k<1){
      const v=mix(11,Math.max(24,me.speed+6),k),was=amber.offset;amber.s+=v*world;amber.speed=v
      amber.offset=mix(10.2,-side*0+1.9,k);amber.h=4.0*(1-k)*(1+1.25*k);amber.nose=.18*(1-1.9*k)*(1-.85*k**6)
      amber.yaw=world>0?mix(amber.yaw,Math.atan2((amber.offset-was)/world,v)*.8,1-Math.exp(-world*18)):amber.yaw;amber.lean=.12*Math.sin(k*3.1);clear();return
    }
    if(!l.landed){l.landed=true;quake=.5;sound.kit?.strike('slam',.3,.25);amber.h=0;amber.nose=0;wheelA.reset(amber);l.towing=true}
    // In front of you now, pulling you along.
    const apart=amber.s-me.s,off=me.offset>.9?-1.9:1.9
    wheelA.drive(amber,world,{speed:Math.max(0,me.speed+clamp((11+2*Math.sin(t*1.1)-apart)*.8,-9,13)),lane:off,curve:app.at(amber.s).k});clear()
    if(me.speed>18&&me.speed<44&&me.s>FALLS+30)app.kick(4.2*world,0)
    if(me.s>GONE){l.fade=(l.fade||0)+world/1.15;amber.dissolve(Math.min(1,l.fade),world);if(l.fade>=1){l.gone=true;l.towing=false;amber.here=false}}
  }
  const wheelA=amber.wheel
  function clear(){const body={...me};if(amber.h>.3)return;wheelA.apart(amber,body,mine.shape,0,MOST+1);if(foe.here)wheelA.apart(amber,{...foe},foe.shape,0,MOST+1)}

  // ---- the last gate
  function decide(over){
    const what=feet.choice(over);if(!what)return
    choice=ending=what;state='gate';ended=0;deck.classList.remove('on');silence()
    if(what==='both'){
      // Rain, at last. Side by side, slowly.
      rig.weather=2;app.launch(TOGETHER,-2.05,7.5);aimX=-2.05;side=1;foe.show(TOGETHER+.5,2.05,7.5);wheel.reset(foe);u.damp&&(quake=0);cut('wash')
    }else{shot=null;cut('first');if(what==='home')pulse.value=Math.min(99,pulse.value+20)}
  }
  function beside(){
    const apart=foe.s-me.s
    wheel.drive(foe,world,{speed:Math.max(0,me.speed+clamp((.3-apart)*1.4,-4,4)),lane:2.05,curve:app.at(foe.s).k});pushed(foe)
  }
  function gate(dt){
    ended+=dt
    if(ending==='both'){wash=smooth(.7,4.5,ended);foe.wash(wash)}
    if(ending==='home'&&world>0&&me.speed<38)app.kick(7*world,0)
    const far=ending==='both'?smooth(6.6,8.3,ended):Math.max(smooth(GATE-34,GATE-10,me.s),smooth(3.4,4.4,ended))
    ui.cover(far,ending==='lap'?'#0b0c0a':PALE)
    if(far>=1)room(ending==='lap'?'night':'morning')
  }
  const reel={morning:{seconds:7,bpm:64,say:4.75,opts:{morning:true}},night:{seconds:4.6,bpm:50,say:.9,opts:{night:true}},kitchen:{seconds:6,bpm:60,say:2.9,opts:{morning:true,machine:false}}}
  let playing=null
  function room(name){
    state='room';clock=0;playing=name;shown=false;api.rate=0;shot=null;for(const o of [foe,green,amber,old])o.hide();wind.hide();sound.chase(null);sound.outside(0,.3);rig.weather=sky;dawn.set(0,0)
    ui.mode('room');film.src=plate(name)??'';film.loop=false;try{film.currentTime=0}catch{};film.play().catch(()=>{});film.classList.add('on')
    const r=reel[name];fx.room(r.seconds+3.2,r.bpm,r.opts);if(name==='kitchen')fx.key(58/24,1.8)
  }
  function screening(dt){
    const r=reel[playing],dark=playing==='night'?'#0b0c0a':PALE
    ui.cover(1-smooth(.05,.7,clock),dark)
    if(!shown&&clock>r.say){shown=true;say(playing==='night'?'lap':playing==='kitchen'?'ten':ending==='both'?'dinner':'home')}
    if(clock>r.seconds+.35&&shown&&quiet()){
      ended=Math.max(ended,0);const k=smooth(0,.8,clock-(r.off??=clock));ui.cover(k,dark)
      if(k>=1){
        delete r.off;film.classList.remove('on');film.pause()
        if(playing==='night'){laps++;lead=nextLead(lead);opening(RACE)}
        else if(playing==='morning')credits();else finish()
      }
    }
  }
  const cast=[['Purba','who drew the road'],['Raju','who held the left hand'],['Tara','who lost, once'],['Chakri','who was on time'],['Rann Kaka','who read the letter'],['Vijay','who was you']]
  const PAGE=2.9;let gone=0
  function credits(){
    state='credits';clock=0;skip=false;gone=0;ui.mode('pale');ui.cover(1,PALE)
    people.innerHTML=cast.map(([who,what],n)=>`<figure><img src="${new URL(`./people/${n}.webp`,import.meta.url).href}" alt="" width="780" height="576"><figcaption><b>${who}</b><span>${what}</span></figcaption></figure>`).join('')
  }
  function finish(){
    state='end';api.rate=0;silence();ui.ask();people.replaceChildren()
    const now=+lead.toFixed(1),beat=Math.round(46+pulse.mean*1.12),n=found(),all=6*BOARDS
    try{localStorage.setItem(key,JSON.stringify({chapter:6,lead:now,won:true,ending,pulse:Math.round(pulse.mean),car:app.model}))}catch{}
    ui.cover(1,PALE);ui.mode('pale')
    ui.root.querySelector('.end h2').textContent=ending==='both'?'Both of You.':'Home.'
    ui.root.querySelector('.end .gap').nextElementSibling.textContent=n>=all?'You found every one of her drawings.':`You have found ${n} of her ${all} drawings. They are hidden along the roads in free drive.`
    ui.end((laps?`It took ${laps+1} laps. `:'')+(chance>4?`The forest carried you ${Math.round(100*rode/chance)}% of the way it could. `:'')+`Your heart averaged ${beat} beats a minute.`,to=>{
      const car=app.model
      if(to==='home'){const url=new URL(import.meta.env.VITE_GARAGE_URL||'http://127.0.0.1:5271/',location.href);url.searchParams.set('chapter','6');url.searchParams.set('vehicle',car);location.assign(url);return}
      const url=new URL(location.href);url.searchParams.set('vehicle',car)
      if(to==='free'){url.searchParams.delete('story');url.searchParams.delete('lead')}
      if(to==='again'){ui.root.querySelector('.end').classList.remove('on');laps=0;lead=carried();opening();return}
      location.assign(url)
    })
  }
  function flatline(){
    if(state!=='drive'||phase==='choose')return
    state='flat';clock=0;flats++;silence();shot=null;ui.ask();prompt=null;ui.mode('flat');sound.flat(2.4);say('tonight')
  }

  let lastHalf=null
  /** The forest has lungs, and they are yours: quicker when you race, slow when it is quiet. */
  function breathe(dt){
    const deep=state==='card'?0:shot?.name==='canopy'?1.5:phase==='breathe'?1.1:phase==='choose'||state==='gate'?1.2:letter?.9:.55
    drew+=(deep-drew)*(1-Math.exp(-dt*1.5));lung+=dt/(PERIOD*(racing&&phase==='race'?.86:1));u.breath.value=calm.matches?0:breathing(lung*PERIOD)*drew
    const p=lung%1,half=p<.38?'in':p<.86?'out':'rest'
    if(half!==lastHalf){lastHalf=half;if(half!=='rest'&&(state==='drive'||state==='gate'))fx.breath(half==='in',half==='in'?PERIOD*.40:PERIOD*.5,.16*Math.min(1.2,drew)*(racing&&phase==='race'?.45:1))}
  }

  const api={rate:0,get begun(){return begun},get over(){return state==='end'},get busy(){return ['card','room','credits','end'].includes(state)},get state(){return state},get phase(){return phase},get pulse(){return pulse},get shot(){return shot?.name},get lead(){return lead},get flow(){return flow},get carry(){return carry},get rode(){return chance?rode/chance:0},get ending(){return ending},get laps(){return laps},get feet(){return {go:feet.go,brake:feet.brake}},
    foe,green,amber,old,get at(){return {...me}},get line(){return line?.id},get leap(){return leap},get ram(){return ram},
    /** The picture is outside your car, whatever seat you were in. */
    get outside(){return !!shot||!!api.still},
    open(){if(state==='card')opening()},
    restart(){laps=0;opening()},
    jump(s){opening(s)},
    /** live is this world's own input: gas forwards, turn to the left. */
    input(live,dt){
      app.look()
      const out={...live},v=me.speed,most=limit(me.s)
      if(state==='flat')return {...out,gas:-.3,turn:hold(0),slide:false}
      if(state!=='drive'&&state!=='gate')return {...out,gas:0,turn:hold(0),slide:false}
      if(phase==='choose'&&state==='drive')feet.step(dt*api.rate,live)
      const auto=!!shot||state==='gate',near=me.s>PARKED.s-80&&me.s<PARKED.s+14
      if(auto){
        const want=phase==='choose'||state==='gate'?(ending==='both'?-2.05:-side*2.05):near?-2.15:shot?.name==='ram'||shot?.name==='after'?clamp(aimX,-1.4,1.4):clamp(aimX,-2.3,2.3)
        aimX=mix(aimX,want,1-Math.exp(-dt*2.4))
      }
      // The keys move the line you are holding across the road; the hands on the wheel do the rest.
      if(phase==='lamps'&&!shown)aimX=mix(aimX,-1.3,1-Math.exp(-dt*.9))
      const pick=auto?0:clamp(-live.turn,-1,1)
      aimX=clamp(aimX+pick*dt*(6+.05*v),-MOST,near?-1.55:MOST);
      // Once you are in the wind it holds you, lightly. Let go of the wheel and it takes you round the bends itself.
      if(!auto&&!near&&phase!=='choose'){const there=stream(me.s+4+me.speed*.30),by=within(me.s+4)?smooth(2.3,.7,Math.abs(there-me.offset)):0;aimX+=(there-aimX)*(1-Math.exp(-dt*by*(pick?1.6:4)))
        // Let go and you go straight on, from where you are.
        if(!pick)aimX+=(me.offset+me.lateral*.22-aimX)*(1-Math.exp(-dt*5*(1-by)))}
      if(!auto&&Math.abs(me.offset-aimX)>1.6)aimX=me.offset+Math.sign(aimX-me.offset)*1.6
      if(near)out.slide=false
      if(!(out.slide&&!auto))out.turn=hold(aimX)
      const over=v-most
      steady(auto?null:live)
      if(auto){out.gas=clamp(-over*.35+.14,-.6,1);out.slide=false}
      else if(live.gas>0)out.gas=over>1.5?clamp(-(over-1.5)*.10,-.7,0):live.gas*clamp(-over*.4+.25,0,1)
      return out
    },
    update(moved,dt){
      app.listen();if(app.bus.fx)app.bus.fx.gain.value=app.muted?0:1
      world=moved;clock+=dt;t+=world
      if(api.still){api.rate=0;return}
      woods()
      if(state==='card'||state==='end')return
      app.look();speak(dt);breathe(dt)
      if(shot&&(shot.age+=dt)>=shot.time)uncut()
      if(prompt&&(prompt.left-=dt)<=0){prompt=null;ui.ask()}
      quake=Math.max(0,quake-dt*1.6);spray.update(world);spark.update(world)
      if(state==='room'){screening(dt);return}
      if(state==='credits'){const page=(clock-.5)/PAGE;[...people.children].forEach((c,n)=>c.classList.toggle('on',!skip&&page>=n&&page<n+.86));sound.beat(60,.12*smooth(0,2,clock),.0);if(skip&&!gone)gone=clock;if(page>cast.length+.3||gone&&clock>gone+.7){if(found()>=6*BOARDS)room('kitchen');else finish()}return}
      if(state==='drive'){
        ui.cover(1-smooth(.05,1.2,clock+(phase==='breathe'?0:.4)),PALE)
        api.rate=shot?.name==='ram'?mix(1,.50,smooth(.1,.5,shot.age)*(1-smooth(2.1,2.8,shot.age))):shot?.name==='falls'?mix(1,.62,smooth(.3,.7,shot.age)):shot?.name==='letter'?.8:phase==='choose'?mix(1,.52,smooth(0,.5,shot?.age??1)):1
        while(beats.length&&me.s>=beats[0].at){const b=beats.shift();if(b.do)acts[b.do]();if(b.say)say(b.say)}
        if(phase==='lamps'){
          if(!lit&&shot?.name==='lamps'&&shot.age>1.25){lit=true;foe.lights(1);fx.lamps();sound.sting(.7)}
          if(!lit&&!shot){lit=true;foe.lights(1)}
          if(said===0&&lit&&clock>2.9){said=1;say('walk')}
          if(said===1&&shot===null&&!shown&&foe.s-me.s>-2.4){shown=true;cut('pair')}
          if(said===1&&quiet()&&clock>4){said=2;say('lose')}
        }
        if(letter)letter+=world
        pulse.step(world,{speed:me.speed,limit:Math.min(limit(me.s),app.drive.lane.limit?.[Math.min(app.drive.lane.length,Math.ceil(app.drive.s))]??40),sliding:false})
        if(racing&&foe.here&&me.speed>22)pulse.value=Math.min(99,pulse.value+world*1.5)
        if(phase==='breathe'||phase==='lamps')pulse.value=Math.max(pulse.value,26)
        sound.beat(phase==='breathe'?58:pulse.bpm,phase==='breathe'?.10:phase==='lamps'?.26:phase==='choose'?0:leap?.towing?.80:letter?.18:.58,phase==='choose'?1.2:phase==='breathe'?.4:.7)
        sound.outside(phase==='choose'?.35:phase==='breathe'?.6:phase==='lamps'?.8:1,.4)
        if(pulse.flat)flatline()
        if(phase==='choose')decide(me.s>=LAST)
      }else if(state==='gate'){
        api.rate=ending==='both'?1:.72;gate(dt);if(state==='room')return
        sound.beat(ending==='lap'?56:64,ending==='lap'?0:.34*smooth(1,5,ended),.8);sound.outside(ending==='both'?.6:.5,.5)
      }else if(state==='flat'){
        api.rate=Math.max(0,1-clock*.9);ui.pulse(dt,0,0,false)
        if(clock>2.5)ui.cover(smooth(2.5,2.9,clock),PALE)
        if(clock>3.1){const back=checkpoint(me.s);pulse.value=60;opening(back);if(flats===1)say('again')}
      }
      pace();black();lioness();onTime(dt);breeze(dt)
      if(state!=='flat')ui.pulse(dt,pulse.bpm,pulse.value)
      if(old.here&&me.s-PARKED.s>200)old.hide()
      const chasing=foe.here&&state==='drive'&&foe.speed>1
      sound.chase(chasing?{id:app.model,gap:foe.s-me.s,across:foe.offset-me.offset,speed:foe.speed,closing:(foe.speed-me.speed)*Math.sign(me.s-foe.s),load:clamp(.5+(foe.speed-me.speed)*.1,.25,1)}:null)
      if(phase==='choose'){for(const [n,box] of Object.entries(fills)){const h=n==='go'?92:64,k=feet[n];box.setAttribute('y',h*(1-k))}}
    },
    /** Every picture, once the world's own camera is in place. True when the story has the camera. */
    view(cam){
      const body=app.body
      if(body!==measured){measured=body;mine=outline(body)}
      if(foe.here)foe.pose(world);if(green.here)green.pose(world,ram?.hit);if(amber.here)amber.pose(world);if(old.here)old.pose(world,t,smooth(.95,1.9,letter))
      dawn.set(state==='drive'||state==='gate'?smooth(2640,3010,me.s)*(ending==='lap'?.25:1)*(state==='gate'?1.25:1):0,t)
      if(api.still){const {eye:[s,x,h],aim:[a,b,c],fov=50}=api.still;at(s,x,h,eye);at(a,b,c,aim);cam.fov=fov;cam.position.copy(eye);cam.up.copy(DOWN);cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld();return true}
      if(!shot?.put){
        if(quake>0&&!calm.matches){const k=quake*quake;cam.position.y+=Math.sin(clock*71)*k*.08;cam.rotateZ(Math.sin(clock*47)*k*.011)}
        // Someone just behind you would drive through the camera: it climbs over them.
        if(app.view<=1&&state==='drive')for(const o of [foe,green])if(o.here){const back=me.s-o.s,by=smooth(4.5,2.4,Math.abs(o.offset-me.offset)),lift=by*smooth(.8,3.4,back)*smooth(11.4,8.4,back);if(lift>0){cam.position.y+=lift*2.3;cam.rotateX(-lift*.115)}}
        // The whole of your car stands above the words. With the wind behind you the road opens.
        if(app.view<=1&&state!=='card')cam.rotateX(-.065)
        if(flow>.01&&!calm.matches){cam.fov+=(app.view<=1?7:3)*flow;cam.updateProjectionMatrix()}
        cam.updateMatrixWorld();return false
      }
      cam.fov=shot.put(shot.time>1e5?0:clamp(shot.age/shot.time,0,1))+(cam.aspect<1?14:0);cam.position.copy(eye);cam.up.copy(DOWN);cam.lookAt(aim)
      if(quake>0&&!calm.matches){const k=quake*quake;cam.position.y+=Math.sin(clock*71)*k*.05}
      cam.updateProjectionMatrix();cam.updateMatrixWorld();return true
    },
    /** While the loading screen is up everything that turns up later is drawn once, so nothing stalls when it does. */
    warm(show){
      app.look()
      if(show){
        const s=me.s;foe.show(s+9,2.2,0);green.show(s+15,-2.4,0);amber.show(s+21,2.2,0);old.park();old.s=s+27;old.offset=-2.6;for(const o of [foe,green,amber])o.lights(1);amber.dissolve(.5,.01);spray.throw(at(s+12,0,1,tmp),way.set(0,1,0));spark.throw(tmp,way);spray.update(.4);spark.update(.05);wind.show(s+8,true);dawn.set(.4,0);dawn.pane.position.copy(at(s+40,0,3,tmp))
      }else{for(const o of [foe,green,amber,old])o.hide();amber.dissolve(0,0);foe.lights(0);spray.hide();spark.update(9);wind.show(0,false);dawn.pane.position.copy(at(GATE-1.2,0,3.5,tmp));dawn.set(0,0)}
    },
    pause(on){if(state==='room'){if(on)film.pause();else film.play().catch(()=>{})}}
  }
  /** The turn of the wheel that brings the car to x metres right of the middle. */
  function hold(x){
    const car=app.drive.car,v=Math.max(0,car.speed),ahead=clamp(4+v*.34,5,34),p=app.road(clamp(me.s+ahead,1,3898),x),dx=p.x-car.pose.p.x,dz=p.z-car.pose.p.z
    let err=Math.atan2(dx,dz)-car.yaw;err=Math.atan2(Math.sin(err),Math.cos(err))
    const angle=clamp(Math.atan2(5.32*Math.sin(err),Math.max(1,Math.hypot(dx,dz)))*1.13,-.5,.5),full=clamp(.54/(1+.0025*v*v),.004,.54)
    return clamp(angle/full,-4,4)||1e-6
  }
  addEventListener('keydown',e=>{if(state==='credits'&&!e.repeat)skip=true});addEventListener('pointerdown',()=>{if(state==='credits')skip=true})
  if(new URLSearchParams(location.search).has('probe')){
    globalThis.__story=api;api.app=app
    // How deep any two bodies are inside each other, in metres. Always 0 if the solid check does its work.
    api.touching=()=>{
      const all=[[{s:me.s,offset:me.offset,yaw:me.yaw},mine.shape],...[foe,green,amber,old].filter(o=>o.here&&o.root.visible&&!(o.h>.3)).map(o=>[o,o.shape])];let most=0
      for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const [a,A]=all[i],[b,B]=all[j];most=Math.max(most,overlap(lay(A,{d:a.s,l:a.offset,yaw:a.yaw}),lay(B,{d:b.s,l:b.offset,yaw:b.yaw}))?.depth??0)}
      return most
    }
    api.mine=()=>mine
    // How far the camera is inside a car, in metres. It has no business there.
    api.lens=()=>{
      const c=app.camera.position,q=new T.Vector3();let most=0
      if(!shot&&app.view>1)return 0
      for(const [root,shape] of [[app.car,mine.shape],...[foe,green,amber,old].filter(o=>o.here&&o.root.visible).map(o=>[o.root,o.shape])]){
        q.copy(c);(root===app.car?app.body:root).worldToLocal(q);if(q.y<-.1||q.y>1.35)continue
        const w=Math.max(...shape.map(p=>Math.abs(p[0]))),l=Math.max(...shape.map(p=>Math.abs(p[1])));most=Math.max(most,Math.min(w+.12-Math.abs(q.x),l+.12-Math.abs(q.z)))
      }
      return most
    }
    api.end=n=>{ending=n;room(n==='lap'?'night':'morning')}
  }
  return api
}
