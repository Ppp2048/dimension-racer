import * as T from 'three'
import {burst} from '../../series/tour.js'
import {phoneLink} from '../../series/phone.js'
import {Pulse} from '../../series/story/pulse.js'
import {radio,takes} from '../../series/story/radio.js'
import {emerald} from '../../series/story/paint.js'
import {outline} from '../../series/story/rival.js'
import {screen} from '../../series/story/screen.js'
import {storyAddress} from '../../series/worlds.js'
import {lay,overlap} from '../../series/story/solid.js'
import {LENGTH,ROAD,cornerSpeed,curvature,frame,halfWidth} from '../course.js'
import {BELL,CRUISE,FALL,FROM,HAND,HOLD,LOOP,ON,PENCILS,RUN,STAR,beats as script,chakri as recording,checkpoint,lines,names,turn} from './lines.js'
import {bell,hand,pencils,star,supra} from './cast.js'
import {photograph,wearing,worldView} from '../../series/surroundings.js'
import {CLEAR,driver} from '../../series/story/driver.js'
import {tape} from './tape.js'
import './story.css'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k
const clips=takes(import.meta.glob('./voices/*.{mp3,m4a,wav,ogg}',{query:'?url',import:'default',eager:true}))
const home=()=>new URL(import.meta.env.VITE_GARAGE_URL||'http://127.0.0.1:5271/',location.href)
const key='drift-delirium/story'
/** What the last chapter left behind: the seconds between you and Vijay. Below zero you lead. */
function carried(){
  const asked=new URLSearchParams(location.search).get('lead')
  if(asked!==null&&Number.isFinite(+asked)&&Math.abs(+asked)<100)return +asked
  try{const was=JSON.parse(localStorage.getItem(key));if(Number.isFinite(was?.lead))return was.lead}catch{}
  return 0
}
/** Glassy fifths that never quite settle: the same four chords, over and over. */
const chords=[[45,52,59,64,71],[43,50,59,62,69],[41,48,57,64,67],[40,47,55,62,66]]

// Chapter three, Nine Seconds. It rides on the ordinary Glitched Reality drive:
// the same car, physics and light, on a road where time has a scratch in it.
export async function chapter(app){
  const {stage,sound:out}=app
  // Speed traps belong to free drive.
  stage.scene.traverse(o=>{if(o.name==='Speed trap')o.visible=false})
  const ui=screen({names,chapter:3,title:'Nine Seconds',next:'Chakri gave you the Supra, and stayed to hold the road. Somebody is drawing you a new one.',buttons:[['next','Chapter four'],['again','Drive it again'],['free','Free drive'],['home','Garage']]})
  ui.cover(1);ui.mode('dark');document.body.classList.add('sp-story')
  const audio={get ac(){return out.ctx},get fx(){return out.fx},get world(){return out.world},get asleep(){return !out.world||app.prefs.muted}}
  const sound=radio({audio,prefs:{music:.38}},{lines,clips,chords}),fx=tape(sound)
  const toll=bell(stage),box=pencils(stage),sun=star(stage),planet=stage.scene.children.filter(o=>o.geometry?.attributes.piece)
  const [chakri,marble]=await Promise.all([supra(stage),hand(stage)])
  // Two photographs for the paint: the storm as it is, and the same road with the star over it.
  const storm=worldView().map;sun.set(0,9,true);sun.set(0,99,true)
  const golden=photograph(stage.renderer,stage.scene,(p=>new T.Vector3(p.x,p.y+1.3,p.z))(frame(STAR)),[...stage.cars,chakri.root]);sun.set(0,0,false);wearing(storm)
  const wheel=driver()
  // The nine seconds, where you can see them. It counts up, and then it does not.
  const nine=document.createElement('p');nine.className='nine';nine.innerHTML='<b></b><span>Nine seconds earlier</span>';ui.root.append(nine)
  const count=(t,on=true)=>{nine.classList.toggle('on',on);if(on)nine.firstChild.textContent='00:0'+clamp(t,0,9).toFixed(1).replace('.',':').slice(0,3)}
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let state='card',begun=false,pulse=new Pulse(),beats=[],clock=0,world=0,shot=null,line=null,queue=[],gap=0,flats=0,prompt=null
  let veil=true,quake=0,known=0,racing=false,lead=carried(),tolled=false,holding=false
  // The nine seconds: how many times round, how far in, and everything your car did since they began.
  let loops=0,u=-1,reel=[],first=null,events=[],turned=0,told=false,free=false,wind=null
  // The star: seconds left once the run starts, and since it went.
  let left=0,ran=false,gone=0,fall=0,late=false

  // ---- cameras. Hard cuts, each with its own length.
  const at=(s,x,y,to=new T.Vector3())=>{const p=frame(s,x);return to.set(p.x,p.y+y,p.z)}
  const eye=new T.Vector3(),aim=new T.Vector3(),tmp=new T.Vector3()
  const shots={
    // The same shot at the same second, every time round.
    passing:{time:1.75,put(cam,car,k){const s=app.drive.s;at(s+8.6+3*k,mix(-1.2,-2.2,k),.58,eye);at(s-2+4.5*k,mix(-1.6,-3,k),.80,aim);return 41-3*k}},
    // Chakri's face, if a car has one: from ahead, close, with you just behind the shoulder.
    beside:{time:3.1,put(cam,car,k){const d=app.drive,o=Math.sign(chakri.offset-d.offset)||-1;at(chakri.s+7.4-1.5*k,chakri.offset+o*(2.5-1.1*k),.74+.22*k,eye);at((d.s+chakri.s*2)/3+.6,(d.offset+chakri.offset*2)/3,.76,aim);return 44}},
    hand:{time:2.2,put(cam,car,k){const s=app.drive.s;at(s-12-2*k,3.4,1.15,eye);at(s+15,-2,2,aim).lerp(marble.group.position,.42+.12*k);return 62}},
    // Pulled right back: two cars, one road, and the thing beside them.
    star:{time:3.6,put(cam,car,k){across(sun.group.position,13+5*k,2.1+.8*k,4.4);return 44}},
    collapse:{time:5.8,put(cam,car,k){across(sun.heart,15+3*k,1.7+.5*k,4.4);const e=smooth(.30,.98,k);tmp.copy(sun.heart).sub(eye).setLength(aim.distanceTo(eye)).add(eye);tmp.y-=1.9-.5*e;aim.lerp(tmp,.55+.35*e);return mix(50,33,e)}},
    // Whoever is drawing all this has dropped something.
    pencils:{time:1.7,put(cam,car,k){const s=app.drive.s;at(s-9,-2.6,1.2,eye);at(s+20,1,3,aim).lerp(box.group.position,.62+.1*k);return 50-5*k}},
    // Chakri's car slides to a stop across the road, and you do not stop with it.
    hold:{time:3.3,put(cam,car,k){at(chakri.s+13.5-3*smooth(0,1,k),2.6-1.2*k,1.0+.15*k,eye);at(chakri.s,chakri.offset,.72,aim);return 40-3*k},then:'left'},
    left:{time:2.5,put(cam,car,k){at(chakri.s-7.2,chakri.offset-2.4,1.55+.5*k,eye);at(app.drive.s,app.drive.offset,1.4,tmp);at(chakri.s+20,0,1.6,aim).lerp(tmp,.6);return 46-6*k}}
  }
  /** From the far side of the road, straight through both cars at something enormous. */
  function across(to,back,up,look){
    const d=app.drive;at((d.s+(chakri.here?chakri.s:d.s))/2,(d.offset+(chakri.here?chakri.offset:d.offset))/2,0,aim)
    tmp.copy(to).sub(aim).setY(0).normalize();eye.copy(aim).addScaledVector(tmp,-back);eye.y+=up;aim.addScaledVector(tmp,12);aim.y+=look
  }
  function cut(name){shot={name,...shots[name],age:0};ui.mode('shot')}
  function uncut(){if(!shot)return;const {then}=shot;shot=null;if(then&&state==='drive')cut(then);else if(state==='drive')ui.mode('drive')}

  // ---- voices
  const say=(...ids)=>queue.push(...ids)
  function speak(dt){
    if(line){line.left-=dt;if(line.left<=0){line=null;gap=.2;ui.quiet()}}
    else if((gap-=dt)<=0&&queue.length){
      const id=queue.shift(),[who,text]=lines[id]
      line={id,left:Math.max(sound.say(id),1.1+text.length*.034)+.25};ui.say(who,text)
    }
  }
  function silence(){queue=[];line=null;ui.quiet();sound.hush()}
  const phone=()=>phoneLink().phone
  function ask(label,text,left=3.2,done=false){prompt={left,done};ui.ask(label,text);if(done)ui.answered()}

  // ---- the drive
  function opening(from=FROM){
    silence();shot=null;state='drive';clock=0;api.rate=1;begun=true;racing=false;prompt=null;quake=0;wind=null;tolled=holding=false
    ui.card();ui.ask();ui.mode('drive');ui.cover(1,'#05060c');veil=true;sound.outside(1,.3);lens.tape=lens.drain=lens.dim=0
    u=-1;reel=[];first=null;turned=0
    nine.className='nine'
    if(from<=FROM){loops=0;told=free=false;pulse=new Pulse();chakri.hide()}
    else free=true
    beats=script.filter(b=>b.at>=from);app.launch(from,CRUISE);known=0
    left=0;ran=late=swapped=false;gone=0;fall=from>=STAR?.12:0;if(from>RUN.to){ran=swapped=true;gone=6;fall=.86}
    if(free){chakri.show(from+1,-3.4,CRUISE);wheel.reset(chakri);racing=from>=STAR-60}
  }
  function start(){if(state==='card'){app.wake();opening()}}

  // ---- nine seconds
  let bent=0,after=0,swapped=false
  const loopScript=[
    [[.55,()=>cut('passing')],[1.3,()=>say('race')]],
    // Once more, sooner cut off; then the static closes, and for a moment you are somewhere else.
    [[.55,()=>cut('passing')],[1.0,()=>say('hey')],[3.1,()=>say('broken')],[6.2,()=>{silence();fx.static(.42,.26);sound.outside(.0,.12);lens.dim=1}],[6.4,()=>fx.room()],[8.7,()=>{fx.static(.25,.2);sound.outside(1,.5);lens.dim=0}]],
    // Nobody says it a third time. This round is for getting out.
    [[.25,()=>say('nothing','hint')],[4.6,()=>prod()]]
  ]
  const prod=()=>ask(phone()?'Drift':'Space + D','Slide right',5)
  function arm(){u=0;bent=0;reel=[];turned=0;tolled=false;events=[...(loopScript[loops]||[[.4,()=>prod()]])];app.time=0;first=structuredClone(app.drive)}
  function around(dt){
    const d=app.drive
    if(u<0){if(d.s<LOOP.from)return;arm()}
    u+=world
    count(u)
    while(events.length&&u>=events[0][0])events.shift()[1]()
    d.speed=Math.min(d.speed,LOOP.cap)
    const c=recording(u)
    if(!chakri.here)chakri.show(c.s,c.offset,c.speed)
    // A recording, but a polite one: where you are in its way it goes round, and the current keeps you two apart.
    const most=halfWidth(c.s)-1.6,beside=smooth(17,8,Math.abs(c.s-d.s))*(1-c.gone),far=chakri.wide+mine.wide+CLEAR
    const line=mix(c.offset,Math.max(-most,Math.min(c.offset,d.offset-far)),beside),rate=world>0?1-Math.exp(-world*9):0
    bent+=(line-c.offset-bent)*rate
    Object.assign(chakri,{s:c.s,offset:c.offset+bent,yaw:c.yaw,steer:c.steer,speed:c.speed,lean:-c.steer*.03,pitch:0})
    // Its wake reaches you first. Nobody can sit on the line it is about to take.
    const wake=smooth(34,12,d.s-c.s)*(c.s<d.s+7?1:0),keep=far-most-.2
    if(wake>0&&d.offset<keep)d.lateral+=clamp((keep-d.offset)*9-d.lateral*3,-30,30)*wake*world
    if(c.gone<.5)wheel.apart(chakri,d,mine.shape,world,most)
    bent=chakri.offset-c.offset
    reel.push([d.s,d.offset,d.yaw,d.speed,d.steer,app.time,u,chakri.offset])
    if(told&&loops>=1){
      turned=turn(turned,world,{yaw:d.yaw,speed:d.speed})
      // Nobody stays here for eleven years: after a while it gives way on its own.
      if(loops>=3&&u>3.5)turned=Math.min(1,turned+world*.8)
      lens.slip=turned
      if(turned>=1){onward();return}
    }
    if(u>=LOOP.time||d.s>=LOOP.to)back()
  }
  /** Time runs back to where the nine seconds began. */
  function back(){
    silence();uncut();shot=null;prompt=null;ui.ask();state='tape';ui.mode('tape');api.rate=0;sound.outside(.12,.1);sound.chase(null);lens.dim=0;lens.slip=0
    nine.classList.add('back');wind={age:0,time:calm.matches?.7:1.35,back:true};fx.reel(wind.time);clock=0
  }
  /** And, once, it runs on. */
  function onward(){
    const d=app.drive
    silence();shot=null;prompt=null;ui.ask();state='tape';ui.mode('tape');api.rate=0;sound.outside(.12,.1);sound.chase(null);lens.dim=0;lens.slip=0;free=true
    nine.classList.add('past');wind={age:0,time:calm.matches?.5:.95,back:false,from:d.s,x:d.offset,yaw:d.yaw,t:app.time};fx.reel(wind.time,true);clock=0
  }
  function rewind(dt){
    const d=app.drive;wind.age+=dt
    const k=clamp(wind.age/wind.time,0,1),e=k*k*(3-2*k)
    lens.tape=calm.matches?0:Math.sin(Math.PI*Math.min(1,k*1.04))**.6*(wind.back?-1:1)
    if(calm.matches)ui.cover(Math.sin(Math.PI*k),'#05060c')
    if(wind.back){
      const r=reel[Math.round((1-e)*(reel.length-1))]
      if(r){[d.s,d.offset,d.yaw,d.speed,d.steer]=r;app.time=r[5];const c=recording(r[6]);Object.assign(chakri,{s:c.s,offset:r[7],yaw:c.yaw,steer:c.steer});u=r[6];count(u)}
      if(k>=1){Object.assign(d,structuredClone(first));loops++;told=true;ready();arm()}
    }else{
      count(9);d.s=mix(wind.from,ON,e);d.offset=mix(wind.x,2.4,e);d.yaw=wind.yaw*(1-e);d.steer=0;app.time=wind.t+e*3
      chakri.hide()
      if(k>=1){
        Object.assign(d,{s:ON,offset:2.4,yaw:0,lateral:0,steer:0,stick:0,slip:0,speed:CRUISE,body:undefined,contactOffset:0});ready();u=-1
        chakri.show(ON+.5,-3.2,CRUISE);wheel.reset(chakri);beats=script.filter(b=>b.at>ON);cut('beside');say('seen');sound.sting(1.5);pulse.value=Math.min(99,pulse.value+16)
      }
    }
  }
  function ready(){state='drive';nine.classList.remove('back');if(free)nine.classList.remove('on','past');ui.mode('drive');api.rate=1;lens.tape=0;wind=null;known=app.drive.hits;if(calm.matches)ui.cover(0);sound.outside(1,.2)}

  const acts={
    star(){cut('star');racing=true},
    run(){ran=true;left=RUN.time;ask('9','Get clear of the star',RUN.time+1)},
    // The countdown belongs to the star, not to the road: this is only where being clear begins.
    collapse(){if(ran&&!gone){ask(Math.max(1,Math.ceil(left))+'','Clear',2,true);left=Math.min(left,.55);pulse.value=Math.min(99,pulse.value+14)}},
    hold(){holding=true;racing=false;swapped=true;cut('hold');quake=0},
    fall(){descend()}
  }
  function burstStar(){
    gone=.001;fx.implode();cut('collapse')
    if(app.drive.s<RUN.to-6){late=true;pulse.hit(5);ask('0','Too close. Keep going.',2.4)}
  }
  /** Over the edge. The sound goes first, then the shape of things, then the colours. */
  function descend(){
    state='fall';clock=0;after=0;silence();prompt=null;ui.ask();shot=null;ui.mode('shot');sound.outside(0,.35);sound.chase(null);sound.breath(0);queue=[]
  }
  /** The most this bend allows, for what is coming. */
  function limit(s){
    let v=Math.min(78,cornerSpeed(s))
    for(let i=0;i<150;i+=6){const k=Math.min(.0036,Math.abs(curvature(s+i))*.7);if(k>.0006)v=Math.min(v,Math.sqrt(12.5/k+14*Math.max(0,i-10)))}
    return u>=0&&!free?Math.min(v,LOOP.cap):v
  }
  const steerTo=x=>{const d=app.drive;return clamp((x-d.offset)*.3-d.lateral*.13,-.9,.9)}
  const room=s=>Math.min(9,halfWidth(s)-3.4)
  function touched(){
    const d=app.drive;if(d.hits<=known){known=d.hits;return}
    known=d.hits;pulse.hit((d.strikePoint?.deltaV??4)*.5);quake=.5
  }
  // Your own car's outline, measured once from the model you drive.
  let mine=chakri,measured=null
  function rival(dt){
    if(!chakri.here||!free)return
    const d=app.drive,most=Math.max(2.4,room(chakri.s)),curve=curvature(chakri.s)
    if(holding){
      // Brakes on, tail round, and there Chakri stays.
      wheel.drive(chakri,dt,{speed:0,lane:clamp(chakri.offset,-3,3),drift:-Math.sign(chakri.offset||1)*1.42*smooth(36,9,chakri.speed),grip:4,brake:13})
      wheel.apart(chakri,d,mine.shape,dt,most);return
    }
    // Two friends on a wide road: now one is ahead by a car, now the other, never on top of each other.
    const want=d.s>HOLD-110?-15:racing?2.2+3.4*Math.sin((d.s-STAR)/118):d.s<ON+190?1.4:6.5+3.2*Math.sin(d.s/105)
    const {lane,tight}=wheel.lane(chakri,d,{home:racing?3.1:3.4+.7*Math.sin(d.s/160),wide:chakri.wide+mine.wide,most})
    const apart=chakri.s-d.s,aimed=tight?(apart>-1?Math.max(want,8.5):-9):want
    const pace=Math.max(0,d.speed*Math.cos(d.yaw)+clamp((aimed-apart)*.62,-7,tight?14:9))
    wheel.drive(chakri,dt,{speed:pace,lane,curve,drift:shot?0:-clamp(curve*26,-.16,.16)})
    wheel.apart(chakri,d,mine.shape,dt,most)
  }
  function flatline(){
    if(state!=='drive')return
    state='flat';clock=0;flats++;silence();shot=null;ui.ask();prompt=null;ui.mode('flat');fx.sun(0);sound.flat(2.4);say('tonight')
  }
  function finish(){
    state='end';api.rate=0;silence();ui.ask()
    const now=+(lead-1.1+(late?.5:0)-Math.max(0,.6-.2*Math.max(0,loops-2))).toFixed(1),beat=Math.round(46+pulse.mean*1.12)
    try{localStorage.setItem(key,JSON.stringify({chapter:3,lead:now,won:true,pulse:Math.round(pulse.mean),car:'nocturne'}))}catch{}
    ui.cover(1,'#fbfaf6');ui.mode('pale')
    ui.end((now<=0?'You are '+(-now).toFixed(1)+' seconds ahead of Vijay.':'Vijay is '+now.toFixed(1)+' seconds ahead of you.')+' Your heart averaged '+beat+' beats a minute.',to=>{
      if(to==='next'){location.assign(storyAddress(4,'nocturne',import.meta.env,now));return}
      const url=to==='home'?home():new URL(location.href)
      url.searchParams.set('vehicle','nocturne')
      if(to==='home')url.searchParams.set('chapter','3')
      if(to==='free'){url.searchParams.delete('story');url.searchParams.delete('lead')}
      if(to==='again'&&url.href===location.href){ui.root.querySelector('.end').classList.remove('on');opening();return}
      location.assign(url)
    })
  }

  // Behind the black cover everything that turns up later is drawn once now, so nothing stalls when it does.
  let warmed=0
  const lens={tape:0,drain:0,dim:0,slip:0,white:0}
  function warm(){
    if(warmed>7)return
    const s=app.drive.s
    if(!warmed++){chakri.show(s+11,-2.4,0)}
    chakri.dissolve(warmed<7?.5:0,.01);sun.set(.3,0,warmed<7,warmed<7?.3+warmed*.6:0)
    for(const [i,g] of [toll.group,marble.group,box.group].entries()){g.visible=warmed<7;at(s+40+i*18,(i-1)*14,8,g.position)}
    if(warmed>=7)chakri.hide()
  }
  const api={rate:0,lens,get begun(){return begun},get busy(){return state==='card'||state==='end'},get state(){return state},get pulse(){return pulse},get shot(){return shot?.name},
    get loops(){return loops},get turned(){return turned},get told(){return told},get free(){return free},get left(){return left},get gone(){return gone},get u(){return u},
    get at(){const {s,offset,speed,hits,yaw,slip}=app.drive;return {s,offset,speed,hits,yaw,slip}},chakri,
    /** How much of the black hole the story has already let in. The world keeps the larger of this and its own. */
    get hole(){return gone?smooth(1.5,3.6,gone):0},
    /** Where it is, and how wide the dark part. */
    get heart(){return free&&!swapped?sun.heart:undefined},
    /** The metre to draw the road's light around, when the picture is not of you. */
    get seen(){return shot?.name==='hold'?chakri.s+4:shot?.name==='left'?chakri.s+14:undefined},
    /** The first time there is a card to press past. After that a restart goes straight in. */
    open(){
      if(begun){opening();return}
      app.launch(FROM,CRUISE);ui.card('open')
    },
    jump(s,round){app.wake();if(round!==undefined){opening();loops=round;told=round>0}else opening(s)},
    input(input){
      if(state==='card'){if(input.throttle>.3||input.brake>.3)start();return {}}
      const d=app.drive,most=limit(d.s),over=d.speed-most
      if(state==='tape'||state==='end')return {}
      if(state==='flat')return {throttle:0,brake:.35,steer:steerTo(0),handbrake:false}
      if(state==='fall')return {throttle:1,steer:steerTo(0)}
      if(shot&&shot.name!=='passing'){
        const cruise=Math.min(most,shot.name==='hold'||shot.name==='left'?52:47)
        return {throttle:clamp((cruise-d.speed)*.3+.35,0,1),brake:clamp((d.speed-cruise-6)*.1,0,.6),steer:steerTo(wheel.side>0?clamp(d.offset,-4,-1.6):clamp(d.offset,1.6,4)),handbrake:false}
      }
      const out={...input},sliding=input.handbrake||Math.abs(d.yaw)>.2,edge0=room(d.s)
      // Here a slide is meant to be held, not survived: the car never comes round further than looks good.
      if(sliding&&!input.reverse){
        const far=smooth(.28,.5,Math.abs(d.yaw)),edge=smooth(edge0*.5,edge0,d.offset*Math.sign(d.yaw||1))
        if(far+edge>.5)out.handbrake=false
        out.steer=clamp(out.steer*(1-Math.max(far,edge))-d.yaw*(1.3*far+2.4*edge)-(d.lateral*.10)*edge,-1,1)
        if(input.throttle||input.handbrake){out.throttle=1;out.brake=0}
      }
      if(over>0&&!sliding){out.throttle*=1-clamp(over*.3,0,1);out.brake=Math.max(out.brake,clamp((over-1)*.13,0,.6))}
      // A loose hand on the wheel: it holds the lane when you do not, and leans you off the edge.
      if(!sliding&&!input.reverse){const w=Math.min(6,edge0*.75);out.steer=clamp(input.steer+steerTo(clamp(d.offset,u>=0&&!free?.6:-w,w))*(Math.abs(input.steer)>.05?.2:.8),-1,1)}
      return out
    },
    update(dt){
      if(api.still!==undefined){api.rate=0;gone=api.still;return}
      world=dt*api.rate;clock+=dt
      if(state==='card')return
      const d=app.drive
      if(state!=='tape')speak(dt)
      if(shot&&(shot.age+=dt)>=shot.time)uncut()
      if(prompt&&(prompt.left-=dt)<=0){prompt=null;ui.ask()}
      quake=Math.max(0,quake-dt*1.6)
      if(gone&&state!=='tape'&&state!=='end')gone+=state==='fall'?world:dt
      if(state==='tape'){rewind(dt);if(state==='tape')ui.pulse(dt,pulse.bpm,pulse.value)}
      else if(state==='drive'){
        if(veil){const k=smooth(.1,free?1.1:1.6,clock);ui.cover(1-k,'#05060c');veil=k<1}
        api.rate=shot?.name==='passing'?.8:shot?.name==='collapse'?.5:1
        if(!free)around(dt)
        if(state==='drive'){
          while(beats.length&&d.s>=beats[0].at){const b=beats.shift();if(b.do)acts[b.do]();if(b.say)say(b.say);if(state!=='drive')break}
        }
        if(state==='drive'){
          touched()
          // The bell rings as it crosses the middle, whichever time round this is.
          const across=toll.at(d.s,BELL);if(!free&&!tolled&&toll.group.visible&&across<4){tolled=true;fx.toll(.1,.42)}
          if(free&&!shot&&d.s>HAND-82&&d.s<HAND-55)cut('hand');if(free&&!shot&&d.s>PENCILS-118&&d.s<PENCILS-95)cut('pencils')
          if((d.speed<38&&d.speed>9)&&(Math.abs(d.yaw)>.12||free))d.speed+=9*world
          rival(world)
          // The star shrinks slowly on its own; the last nine seconds are counted.
          if(free){
            fall=Math.max(fall,.5*clamp((d.s-STAR)/(RUN.from-STAR),0,1))
            if(ran&&!gone){
              const was=Math.ceil(left);left-=world;const n=Math.ceil(left)
              fall=clamp(Math.max(fall,.86-.36*left/RUN.time),0,.86);quake=Math.max(quake,.10+.24*fall*fall)
              if(n!==was&&n>0&&prompt&&!prompt.done){ask(n+'','Get clear of the star',2);fx.tick(n)}
              if(left<=0){prompt=null;ui.ask();burstStar()}
            }
            fx.sun(smooth(ON,STAR+200,d.s)*(.4+.6*fall)*(1-smooth(.4,2.6,gone)),fall)
            if(gone>2.5&&gone<3.2)quake=Math.max(quake,.62)
          }
          // Near Chakri, nobody's heart is slow.
          const together=free&&chakri.here&&Math.abs(chakri.s-d.s)<7
          pulse.step(world,{speed:d.speed,limit:limit(d.s),sliding:d.slip>.35||Math.abs(d.yaw)>.19,boost:burst()>0});if(together&&racing&&d.speed>25)pulse.value=Math.min(99,pulse.value+world*1.6)
          sound.beat(pulse.bpm,clamp(!free?.22+.10*loops:racing?.55+.3*fall:holding?.12:.45,0,.86));ui.pulse(dt,pulse.bpm,pulse.value)
          if(pulse.flat)flatline()
          sound.chase(chakri.here&&state==='drive'&&chakri.root.visible?{id:'nocturne',gap:chakri.s-d.s,across:chakri.offset-d.offset,speed:chakri.speed,closing:(chakri.speed-d.speed)*Math.sign(d.s-chakri.s),load:clamp(.5+(chakri.speed-d.speed)*.1,.25,1)}:null)
        }
      }else if(state==='fall'){
        // Free drive's own fall: the same pull, the same tumble, the same camera. Only the clock
        // runs slower near the middle, because it would, and because Purba has something to say.
        const fly=clamp((d.s-ROAD)/(LENGTH-ROAD),0,1)
        api.rate=mix(1,.34,smooth(.10,.55,fly))*smooth(LENGTH-4,LENGTH-26,d.s);lens.drain=smooth(.16,.80,fly)
        if(fly>.12&&!wind){wind={said:true};say('drawing')}
        sound.beat(Math.max(46,pulse.bpm*(1-.09*clock)),0,1-smooth(.3,.75,fly))
        lens.white=smooth(.60,.86,fly);if(lens.white>0)ui.cover(lens.white**1.4,'#fbfaf6');if(lens.white>.5)ui.mode('pale')
        if(lens.white>=1&&wind&&!line&&!queue.length&&(after+=dt)>.7){wind=null;shot=null;finish()}
      }else if(state==='flat'){
        api.rate=Math.max(0,1-clock*.9);ui.pulse(dt,0,0,false);rival(world);sound.chase(null)
        if(clock>2.5)ui.cover(smooth(2.5,2.9,clock),'#05060c')
        if(clock>3.1){const from=checkpoint(d.s);pulse.value=60;opening(from);if(flats===1)say('again')}
      }else if(state==='end')sound.chase(null)
    },
    /** Called as each picture is drawn, once your car is in place. */
    cast(dt,time,car){
      if(car&&car!==measured){measured=car;if(app.vehicles?.[app.prefs.model]==='zonda')emerald(car);mine=outline(car)}
      if(state==='card'){warm();if(warmed<=7){if(chakri.here)chakri.pose(0,false);return}}
      const s=app.drive.s
      if(chakri.here){chakri.pose(world,holding);if(chakri.pitch)chakri.root.rotateX(chakri.pitch)}
      chakri.dissolve(free||!chakri.here?0:recording(Math.max(0,u)).gone,state==='tape'?0:world)
      if(state==='card'||free)toll.group.visible=false;else toll.at(s,BELL)
      if(free){marble.at(s,HAND);box.at(s,PENCILS,time)}else marble.group.visible=box.group.visible=false
      sun.set(gone?.86:fall,time,free&&s>ON-1,gone,0);wearing(free&&s>ON-1&&gone<1?golden:storm)
      // The broken planet belongs to free drive; here the star has that part of the sky.
      for(const o of planet)o.traverse(x=>x.layers.set(free?31:0))
      // Behind the cut to Chakri the settled hole becomes free drive's own, at the end of the road.
      stage.well.layers.set(free&&!swapped?31:0);if(swapped)sun.death.mesh.visible=false
    },
    view(cam,car){
      if(!shot?.put||calm.matches&&shot.name==='passing'){
        if(quake>0&&!calm.matches){const k=quake*quake;cam.position.y+=Math.sin(clock*71)*k*.09;cam.rotateZ(Math.sin(clock*47)*k*.012)}
        // Someone just behind you would drive through the camera: it climbs over them.
        if(chakri.here&&chakri.root.visible&&!shot&&state==='drive'){const back=app.drive.s-chakri.s,near=smooth(4.5,2.4,Math.abs(chakri.offset-app.drive.offset)),lift=near*smooth(.8,3.4,back)*smooth(16,11,back);if(lift>0){cam.position.y+=lift*2.3;cam.rotateX(-lift*.115)}}
        return false
      }
      cam.fov=shot.put(cam,car,clamp(shot.age/shot.time,0,1));cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(aim)
      if(quake>0&&!calm.matches){const k=quake*quake;cam.position.y+=Math.sin(clock*71)*k*.07}
      return true
    },
    pause(on){const ac=out.ctx;if(!ac||state==='card')return;if(on)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})}
  }
  const any=e=>{
    if(state!=='card'||document.getElementById('panel').open||e.repeat||e.target.closest?.('button,a,input,select'))return
    if(e.key==='Escape'||e.key==='F11'||e.metaKey||e.ctrlKey||e.altKey)return
    start()
  }
  addEventListener('keydown',any);addEventListener('pointerdown',any)
  if(new URLSearchParams(location.search).has('probe')){
    globalThis.__story=api
    // How deep the two bodies are inside each other, in metres. Always 0 if the solid check does its work.
    api.touching=()=>{const d=app.drive;return chakri.here&&chakri.root.visible?overlap(lay(mine.shape,{d:d.s,l:d.offset,yaw:d.yaw}),lay(chakri.shape,{d:chakri.s,l:chakri.offset,yaw:chakri.yaw}))?.depth??0:0}
    api.outline=()=>mine.wide
    api.mine=()=>mine.shape
  }
  return api
}
