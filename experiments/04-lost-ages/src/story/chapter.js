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
import {CLEAR,driver} from '../../series/story/driver.js'
import {CROSSING,PACE,height,walkerX} from '../desert.js'
import {CRUISE,DEEP,FRIEND,FROM,HELMET,HERD,HUNT,MOUTH,OVER,PARK,PARKED,RACE,REST,STOP,WALL,ahead,checkpoint,front,limit,lines,names,voice,width} from './lines.js'
import {beyond,drift,dusted,kaka as settler,kings,patang,plume} from './cast.js'
import {air} from './air.js'
import './story.css'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a))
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
/** Desh again, now at a gallop: the drone stays, the light on it changes. */
const chords=[[38,50,57,62,66],[36,48,55,60,64],[43,50,55,59,62],[45,52,57,62,64]]

// Chapter five, The Man Who Liked It Here. It rides on the ordinary Lost Ages drive: the same car,
// physics and light, in a valley where nobody is chasing you and nothing is in a hurry.
export async function chapter(app){
  const {stage,sound:out}=app
  stage.scene.traverse(o=>{if(o.name==='Speed trap')o.visible=false})
  const ui=screen({names,chapter:5,title:'The Man Who Liked It Here',next:'Rann Kaka gave you the All-Terrain, and remembered where he was going. There is rain on the other side of the gate.',buttons:[['next','Chapter six'],['again','Drive it again'],['free','Free drive'],['home','Garage']]})
  ui.cover(1);ui.mode('dark');document.body.classList.add('sp-story');ui.tint('250,226,190')
  const audio={get ac(){return out.ctx},get fx(){return out.fx},get world(){return out.world},get asleep(){return !out.world||app.prefs.muted}}
  const sound=radio({audio,prefs:{music:.38}},{lines,clips,chords}),fx=air(sound)
  const court=kings(stage),mound=drift(stage),kite=patang(stage),gate=beyond(stage),kaka=await settler(stage),dust=plume(stage),wheel=driver(),lens=stage.lens
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  // Your car in the words the other driver understands: along, across, which way the nose points.
  const me={get s(){return app.drive.s},set s(v){app.drive.s=v},get offset(){return app.drive.x},set offset(v){app.drive.x=v},get yaw(){return app.drive.h},get speed(){return app.drive.speed},get lateral(){return app.drive.vx},set lateral(v){app.drive.vx=v}}
  let state='card',phase='cross',begun=false,pulse=new Pulse(),clock=0,world=0,shot=null,line=null,queue=[],gap=0,flats=0,prompt=null,veil=true,quake=0,known=0,lead=carried()
  // What each part of the drive remembers.
  let waited=0,said=0,seenKing=false,trek=HERD.first,stride=PACE                         // the camels
  let still=0,rest=0,pushing=0,bury=0,called=false,dig=0,sank=0,rested=0,shed=0 // the sand
  let next=0,found=0,flown=1,wing={x:0,s:0,fromX:0,fromS:0},free=0 // the voice
  let entry=-1,passed=false,gone=false,told=false,parked=false      // the race
  let inside=0,wallOn=false,wet=0,age=0                      // the storm

  // ---- cameras
  const at=(s,x,y,to=new T.Vector3())=>to.set(x,height(x,s)+y,-s)
  const eye=new T.Vector3(),aim=new T.Vector3(),tmp=new T.Vector3(),keepQ=new T.Quaternion(),keepP=new T.Vector3(),probe=new T.PerspectiveCamera()
  const shots={
    // You, small and stopped, and a string of camels between you and the sun.
    caravan:{time:4.2,put(cam,car,k){const d=app.drive;at(d.s-9.5+1.2*k,d.x-4.4+.5*k,1.05,eye);at(CROSSING+2,d.x+3.2-1.6*k,2.5,aim);return 40}},
    kaka:{time:4.0,put(cam,car,k){at(kaka.s+6.2-.5*k,kaka.offset+4.0-.9*k,.92,eye);at(kaka.s-.6,kaka.offset-1.4,.95,aim);return 36}},
    // The kings, and then the one that is not a king.
    helmet:{time:3.4,put(cam,car,k){court.at(aim);at(HELMET.s-23+5*k,HELMET.x+13-4*k,1.1+.5*k,eye);aim.y+=mix(-3.2,-.4,smooth(0,1,k));return mix(46,35,smooth(0,1,k))}},
    // He comes over the top of a dune as if it were a wave.
    crest:{time:3.1,put(cam,car,k){const d=app.drive;at(d.s+31-3*k,d.x-3.5,1.5,eye);tmp.copy(kaka.root.position);at(d.s+6,d.x+2.5,1.4,aim).lerp(tmp.setY(tmp.y+.7),.66);return 45-3*k}},
    laugh:{time:3.5,put(cam,car,k){const d=app.drive,m=(d.s+kaka.s)/2;at(Math.max(d.s,kaka.s)+7.6-2.2*k,(d.x+kaka.offset)/2-1.2*wheel.side,1.0,eye);at(m,mix(kaka.offset,d.x,.32),.85,aim);return 43-4*k}},
    // The two of you, and then what the two of you are driving at.
    beside:{time:7.2,put(cam,car,k){
      const d=app.drive,o=Math.sign(kaka.offset-d.x)||1,up=smooth(.36,.86,k),m=mix(kaka.offset,d.x,.55),low=smooth(.5,.9,k)
      at(kaka.s-5.4+.8*Math.min(1,k*2)-11*up,mix(kaka.offset+o*2.6,m,up),1.35+2.9*up,eye)
      at(kaka.s+mix(9,80,up),m,1.1,aim);aim.y=mix(aim.y,eye.y+4.4-.6*low,up);return mix(46,60,up)}},
    // He has stopped. You have not. And the whole horizon is standing up.
    wall:{time:3.6,put(cam,car,k){at(kaka.s-10.5-2.5*k,kaka.offset-3.6,1.15+.5*k,eye);at(kaka.s+90,mix(kaka.offset,0,.6),1,aim);aim.y=eye.y+mix(12,31,smooth(.05,.95,k));return mix(47,58,smooth(0,1,k))}}
  }
  function cut(name){shot={name,...shots[name],age:0};ui.mode('shot')}
  function uncut(){shot=null;if(state==='drive')ui.mode('drive')}

  // ---- voices
  const say=(...ids)=>queue.push(...ids)
  function speak(dt){
    if(line){line.left-=dt;if(line.left<=0){line=null;gap=.2;ui.quiet()}}
    else if((gap-=dt)<=0&&queue.length){const id=queue.shift(),[who,text]=lines[id];line={id,left:Math.max(sound.say(id),1.1+text.length*.034)+.25};ui.say(who,text)}
    // Words that come from over the hill stand on that side of the screen.
    const windy=line&&lines[line.id][2]==='wind',side=windy?bearing():0
    ui.root.style.setProperty('--from',(side*11).toFixed(1)+'vw');if(line)ui.root.toggleAttribute('data-wind',!!windy)
    if(windy)sound.wind(side,closeness())
  }
  function silence(){queue=[];line=null;ui.quiet();sound.hush()}
  const phone=()=>phoneLink().phone
  function ask(label,text,left=3.2,done=false){prompt={left,done};ui.ask(label,text);if(done)ui.answered()}
  const bearing=()=>{const d=app.drive;return clamp(Math.sin(turn(Math.atan2(wing.x-d.x,wing.s-d.s)-d.h))*1.6,-1,1)}
  const closeness=()=>{const d=app.drive;return clamp(1.15-Math.hypot(wing.x-d.x,wing.s-d.s)/125,.12,1)}

  // ---- the drive
  function opening(from=FROM){
    silence();shot=null;state='drive';clock=0;api.rate=1;begun=true;prompt=null;quake=0
    ui.card();ui.ask();ui.mode('drive');ui.cover(1,'#1a0f06');veil=true;sound.outside(1,.3);fx.stay(false);fx.rain(0);delete ui.root.dataset.gold
    waited=said=still=rest=pushing=bury=dig=sank=shed=0;called=seenKing=false;next=found=0;flown=1;free=0;entry=-1;passed=gone=told=parked=false;inside=wet=age=0;wallOn=false
    mound.grow(0);kite.show(false);kaka.hide()
    if(from<=FROM){pulse=new Pulse(52);phase='cross';rested=0}
    else phase=from<HUNT?'kings':from<RACE?'hunt':from<PARK?'race':'storm'
    const x=from<=FROM?-1.4:0
    app.launch(from,from===HUNT?10:CRUISE,x);const d=app.drive;d.walkLag=0;known=0
    if(phase==='cross'){d.walkTime=40;trek=HERD.first;stride=PACE;herd();Object.assign(kaka,{pitch:0});kaka.show(PARKED.s,PARKED.x,0);kaka.yaw=PARKED.yaw}
    else if(phase==='kings')d.walkTime=32
    else{d.walkTime=90;seenKing=true}
    if(phase==='hunt')toward(0)
    if(phase==='storm'){passed=gone=told=parked=true;kaka.show(from+34,7,0);kaka.yaw=.3;age=0}
  }
  function start(){if(state==='card'){app.wake();opening()}}
  /** The voice moves to the next dune face. */
  function toward(i){next=i;Object.assign(wing,{fromX:i?wing.x:-6,fromS:i?wing.s:HUNT+14});flown=0;kite.show(true);if(voice[i].say)say(voice[i].say)}
  /** They were walking long before you came, and they are in no hurry: a little slower if you are late, a little
   *  longer in the leg if you are early, so that the first of them is in your way as you pull up. */
  function herd(dt=0){
    const d=app.drive,left=Math.max(1.2,(STOP-4-d.s)/Math.max(9,d.speed*.72)),want=said?PACE:clamp((HERD.last-trek)/left,trek>HERD.last+9?0:trek>HERD.last+4?.45:1.15,PACE*1.25)
    stride+=(want-stride)*(1-Math.exp(-dt*1.6));trek+=stride*dt;d.walkLag=PACE*d.walkTime-13.2-trek
  }
  const across=d=>walkerX(d)>Math.max(d.x,-2)+4.6||d.s>CROSSING+5
  /** While Rann Kaka has something to say, the two of you ride side by side. */
  const riding=()=>phase==='race'&&passed
  const most=()=>Math.min(limit(app.drive.s,waiting(),phase!=='cross'&&phase!=='kings'),riding()?32:99)
  const waiting=()=>phase==='cross'&&!across(app.drive)

  // ---- parts of the drive
  function crossing(dt){
    const d=app.drive
    herd(dt);if(d.s>STOP-30&&d.speed<3||said)waited+=dt
    if(!said&&waited>.5){said=1;cut('caravan')}
    if(said===1&&waited>3.0){said=2;say('sit')}
    if(said===2&&waited>9.6){said=3;say('place')}
    if(said===3&&waited>10.4){said=4;if(!shot)cut('kaka')}
    if(said&&across(d)&&!shot&&!line&&!queue.length){phase='kings';ask(phone()?'Go':'W','Drive on',2.6)}
    const lead=walkerX(d)+HERD.long,mid=clamp(0,walkerX(d),lead);fx.bells(smooth(150,26,Math.hypot(d.s-CROSSING,d.x-mid)),clamp((mid-d.x)/16,-1,1))
  }
  function among(dt){
    const d=app.drive
    fx.bells(smooth(110,20,d.s-CROSSING+20)*(d.s>CROSSING?.8:1),clamp((walkerX(d)+13-d.x)/26,-1,1))
    if(!seenKing&&d.s>HELMET.s-46&&!shot){seenKing=true;cut('helmet');sound.sting(.5)}
    if(kaka.here&&d.s>1015)kaka.hide()
    // Sooner or later everybody stops.
    if(d.s>DEEP&&d.speed<1.3&&!shot)settle()
  }
  function settle(){
    const d=app.drive;phase='still';still=pushing=rest=0;d.vx=d.vs=d.speed=0;mound.settle(d);fx.stay(true);Object.assign(wing,{x:9,s:d.s+70})
  }
  function resting(dt){
    const d=app.drive,held=state==='drive'&&holding
    d.vx=d.vs=d.speed=0;if(d.body)Object.assign(d.body,{u:0,v:0,r:0})
    still+=dt;rested=still;rest=held?0:rest+dt;if(held)pushing+=dt
    // It covers you whether you like it or not, only slower while you struggle.
    if(!dig)bury=Math.min(1,bury+dt/(held?46:bury<.45?24:70))
    pulse.value=mix(pulse.value,9.5,1-Math.exp(-dt*.12))
    if(held&&!called&&(pushing%6)>1.1&&!prompt)ask(phone()?'-Go':'-W','Let go',2.4)
    if(!called&&(rest>12.5||still>21)){called=true;say('late')}
    if(called&&!line&&!queue.length&&!dig&&!prompt)ask(phone()?'Go':'W','Follow her voice',1e6)
    // Once you know where to go, the sand lets you.
    if(called&&held&&(!line||line.left<1.2)){dig+=dt;if(dig===dt)fx.pour(1.5);if(dig>1.05)out0()}
    else dig=Math.max(0,dig-dt*.25) // tapping digs too, only slower
  }
  function out0(){
    const d=app.drive;phase='hunt';prompt=null;ui.ask();fx.stay(false);fx.pour(1.8);free=.001;sank=bury;quake=.35
    d.vs=9*Math.cos(d.h);d.vx=9*Math.sin(d.h);d.speed=9;pulse.value=Math.max(pulse.value,30);toward(0)
  }
  function hunting(dt){
    const d=app.drive,t=voice[next]
    flown=Math.min(1,flown+dt/1.5);const e=flown*flown*(3-2*flown);wing.x=mix(wing.fromX,t.x,e);wing.s=mix(wing.fromS,t.s,e)
    const near=Math.hypot(t.x-d.x,t.s-d.s)
    if(flown>=1&&(near<15||d.s>t.s+3)){
      if(near<24){fx.found(found++);pulse.value=Math.min(99,pulse.value+9)}
      if(next<voice.length-1)toward(next+1);else{phase='race';kite.show(false)}
    }
  }
  function racing(dt){
    const d=app.drive
    if(entry<0&&d.s>RACE+4&&!line){entry=0;cut('crest')}
    if(!kaka.here&&entry<0)return
    if(entry>=0&&entry<1){
      // Down the face in one long curve, beside you and then ahead.
      if(!kaka.here){kaka.show(d.s-7,d.x+44,40);age=0}
      entry=Math.min(1,entry+dt/2.7);const e=smooth(0,1,entry),x=mix(44,7.4,e)+clamp(d.x,-9,9),s=d.s+mix(-7,23,entry**1.2)
      const vx=(x-kaka.offset)/Math.max(dt,1e-3),vs=(s-kaka.s)/Math.max(dt,1e-3)
      if(dt>0){kaka.yaw+=turn(Math.atan2(vx,Math.max(8,vs))*.8-kaka.yaw)*(1-Math.exp(-dt*8));kaka.steer=clamp(-.6*Math.sin(Math.PI*entry),-1,1);kaka.speed=clamp(Math.hypot(vx,vs),20,60)}
      kaka.s=s;kaka.offset=x
      if(entry>=1)wheel.reset(kaka)
      return
    }
    const apart=kaka.s-d.s
    if(!passed&&(apart<-4.6||d.s>GIVEN)){passed=true;say('malti','go');cut('laugh')}
    if(passed&&!told&&d.s>FRIEND&&!queue.length&&!line){told=true;say('friend');cut('beside')}
    if(!parked&&d.s>PARK&&told&&!queue.length&&!(line?.id==='friend'&&line.left>3.1)||d.s>WALL+110)parked=told=true
    if(parked&&!gone&&d.s>WALL&&(kaka.speed<1||d.s-kaka.s>150||d.s>WALL+200)){gone=true;phase='storm';age=0}
  }
  const GIVEN=1890
  function other(dt){
    if(!kaka.here||!(dt>0))return
    if(phase==='cross'||phase==='kings'){keepOut();return}
    if(entry>=0&&entry<1){keepOut();return}
    const d=app.drive,most=Math.min(21,width(kaka.s)+3),sep=kaka.s-d.s,need=kaka.wide+mine.wide+CLEAR
    if(parked){
      wheel.drive(kaka,dt,{speed:0,lane:clamp(kaka.offset,-9,9),drift:.9*smooth(30,8,kaka.speed)*(kaka.offset>0?1:-1),grip:4,brake:12});if(kaka.speed<.4){kaka.speed=0;keepOut()}else wheel.apart(kaka,me,mine.shape,dt,most);return
    }
    // The way water moves: long curves, never the same one twice, and always round you.
    if(!lane)lane=Math.sign(kaka.offset-d.x)||1
    const off=lane*(need+.9),fits=x=>Math.abs(x)<=most
    if(Math.abs(sep)>9&&!fits(d.x+off))lane=-lane
    const flow=Math.sin(kaka.s/43)+.45*Math.sin(kaka.s/19+1),level=Math.abs(sep)<17
    const goal=level?d.x+lane*(need+.9+1.5*(1+flow)*(shot?0:1)):clamp(d.x*.6+lane*5+10.5*flow,-most,most)
    const want=ahead(d.s),pace=Math.max(0,d.vs+clamp((want-sep)*.6,-9,9.5))
    const slope=Math.cos(kaka.s/43)
    wheel.drive(kaka,dt,{speed:pace,lane:clamp(goal,-most,most),drift:shot?0:.17*slope*(level?.4:1),grip:9})
    wheel.apart(kaka,me,mine.shape,dt,most)
  }
  let lane=0
  /** A car that stands where it stands: only you give way. */
  function keepOut(){
    const d=app.drive
    for(let i=0;i<3;i++){
      const h=overlap(lay(mine.shape,{d:d.s,l:d.x,yaw:d.h}),lay(kaka.shape,{d:kaka.s,l:kaka.offset,yaw:kaka.yaw}),.10);if(!h)break
      d.x-=h.l;d.s-=h.d;const n=Math.hypot(h.l,h.d)||1,into=(d.vx*h.l+d.vs*h.d)/n;if(into>0){d.vx-=into*h.l/n;d.vs-=into*h.d/n}
    }
  }
  function storming(dt){
    const d=app.drive;age+=dt
    if(!wallOn&&!shot){wallOn=true;if(kaka.here&&kaka.speed<1&&Math.abs(d.s-kaka.s)<170){cut('wall')};fx.loom(6.5);pulse.value=Math.min(99,pulse.value+12)}
    if(kaka.here&&d.s-kaka.s>330)kaka.hide()
    inside=smooth(-20,95,d.s-foot());wet=smooth(MOUTH-150,MOUTH-30,d.s)
    quake=Math.max(quake,.16+.22*inside*(1-wet))
    if(d.s>=OVER)finish()
  }
  /** Time moves the wall as well as you do: nobody can wait it out. */
  const foot=()=>{const s=app.drive.s;return Math.min(front(s),phase==='storm'?Math.max(s-600,3320-38*Math.max(0,age-7)):9e3)}

  function touched(){
    const d=app.drive;if(d.hits>known){pulse.hit((d.strikePoint?.deltaV??4)*.5);quake=.5}known=d.hits
  }
  let mine=kaka,measured=null,cover=null,holding=false
  function flatline(){if(state!=='drive')return;state='flat';clock=0;flats++;silence();shot=null;ui.ask();prompt=null;ui.mode('flat');fx.stay(false);sound.flat(2.4);say('tonight')}
  function finish(){
    if(state==='end')return
    state='end';api.rate=0;silence();ui.ask();fx.rain(.35)
    const now=+(lead-1.0+flats*.4).toFixed(1),beat=Math.round(46+pulse.mean*1.12),sat=Math.round(rested)
    try{localStorage.setItem(key,JSON.stringify({chapter:5,lead:now,won:true,pulse:Math.round(pulse.mean),car:'hybrid'}))}catch{}
    ui.cover(1,'#dfe9d8');ui.mode('pale')
    ui.end((sat>4?'You sat in the sand for '+sat+' seconds. ':'')+(now<=0?'You are '+(-now).toFixed(1)+' seconds ahead of Vijay.':'Vijay is '+now.toFixed(1)+' seconds ahead of you.')+' Your heart averaged '+beat+' beats a minute.',to=>{
      if(to==='next'){location.assign(storyAddress(6,'hybrid',import.meta.env,now));return}
      const url=to==='home'?home():new URL(location.href)
      url.searchParams.set('vehicle','hybrid')
      if(to==='home')url.searchParams.set('chapter','5')
      if(to==='free'){url.searchParams.delete('story');url.searchParams.delete('lead')}
      if(to==='again'&&url.href===location.href){ui.root.querySelector('.end').classList.remove('on');opening();return}
      location.assign(url)
    })
  }

  // Behind the cover everything that turns up later is drawn once now, so nothing stalls when it does.
  let warmed=0
  function warm(){
    if(warmed>8)return
    const d=app.drive;warmed++
    if(warmed<8){kaka.show(d.s+16,5,8);kite.show(true);kite.fly(-4,d.s+26,warmed);mound.settle(d);mound.grow(.2+warmed*.05);gate.set(.6,.5,warmed,stage.camera.position);lens.front.value.set(d.s+500,1,0);lens.gold.value=.4;cover?.set(.4);bury=.4}
    else{kaka.hide();kite.show(false);mound.grow(0);gate.set(0,0,0,stage.camera.position);lens.front.value.set(5e3,0,0);lens.gold.value=0;cover?.set(0);bury=0}
  }
  /** Which way the drive leans when your hand is loose: over the next dune face, or straight on. */
  const course=()=>{const d=app.drive;return phase==='hunt'?wing.x:phase==='cross'&&d.s<STOP?-1.4:d.s>2650?0:phase==='race'&&kaka.here&&Math.abs(kaka.s-d.s)<14?clamp(d.x,-7,7):clamp(d.x,-width(d.s)*.55,width(d.s)*.55)}
  function steerTo(x,ahead=34){const d=app.drive,want=Math.atan2(x-d.x,ahead);return clamp(turn(want-d.h)*2.3-(d.body?.r??0)*.22,-1,1)}

  const api={rate:0,get begun(){return begun},get busy(){return state==='card'||state==='end'},get state(){return state},get phase(){return phase},get pulse(){return pulse},get shot(){return shot?.name},
    get at(){const {s,x,speed,hits,h,slip}=app.drive;return {s,offset:x,speed,hits,yaw:h,slip}},get still(){return still},get bury(){return bury},get next(){return next},get passed(){return passed},get told(){return told},get inside(){return inside},get lead(){return lead},get flats(){return flats},get wing(){return wing},kaka,
    get line(){return line?.id},
    open(){if(begun){opening();return}app.launch(FROM,CRUISE,-1.4);herd();ui.card('open')},
    jump(s){app.wake();opening(s)},
    input(input){
      if(state==='card'){if(input.throttle||input.brake)start();return {}}
      const d=app.drive
      if(state==='end')return {}
      if(state==='flat')return {throttle:0,brake:1,steer:0}
      holding=!!input.throttle
      if(phase==='still')return {}
      const top=most(),over=d.speed-top,out={...input}
      if(shot){
        const cruise=Math.min(top,shot.name==='helmet'?14:shot.name==='caravan'||shot.name==='kaka'?0:42)
        return {throttle:d.speed<cruise-1?1:0,brake:d.speed>cruise+3?1:0,steer:steerTo(course()),handbrake:false}
      }
      // A loose hand on the wheel: it follows the line when you do not, and leans you off the banks.
      const w=width(d.s),edge=smooth(w*.72,w,Math.abs(d.x))*(d.x*Math.sin(d.h)>0||Math.abs(d.x)>w?1:0),lost=smooth(.75,1.25,Math.abs(d.h))
      if(!input.reverse){
        const lean=steerTo(course()),mine0=Math.abs(input.steer)>.05
        out.steer=mine0?mix(input.steer,steerTo(clamp(d.x,-w*.6,w*.6)),Math.max(edge,lost)):lean
        if(lost>.6)out.handbrake=false
      }
      if(over>0){out.throttle=0;if(over>1.5)out.brake=1}
      return out
    },
    update(dt){
      world=dt*api.rate;clock+=dt
      if(state==='card')return
      const d=app.drive
      fx.update();speak(dt)
      if(shot&&(shot.age+=dt)>=shot.time)uncut()
      if(prompt&&(prompt.left-=dt)<=0){prompt=null;ui.ask()}
      quake=Math.max(0,quake-dt*1.6)
      if(state==='drive'){
        if(veil){const k=smooth(.1,phase==='cross'?1.8:1.0,clock);ui.cover(1-k,'#1a0f06');veil=k<1}
        api.rate=shot?.name==='laugh'?.72:1
        const over=d.speed-most()
        // Sand has the last word on speed, and on which way is out.
        if(over>0&&phase!=='still'){const k=Math.exp(-world*(over>4?2.6:1.6+(d.s<REST+3&&d.s>DEEP||waiting()?5:0)));d.vx*=k;d.vs*=k;d.speed*=k}
        // Loose sand on a steep face: momentum is easy to lose, so there is always enough to go on with.
        if(holding&&phase!=='still'&&phase!=='cross'&&phase!=='kings'&&d.speed<17){const k=11*world;d.vs+=k*Math.cos(d.h);d.vx+=k*Math.sin(d.h);d.speed=Math.hypot(d.vx,d.vs)}
        const w=width(d.s),far=Math.abs(d.x)-w;if(far>0&&phase!=='still')d.vx-=Math.sign(d.x)*far*7*world
        if(Math.abs(d.h)>1.15&&phase!=='still'){d.h=turn(d.h);d.h-=Math.sign(d.h)*(Math.abs(d.h)-1.05)*2.6*world}
        if(phase==='cross')crossing(dt);else if(phase==='kings')among(dt);else if(phase==='still')resting(dt);else if(phase==='hunt')hunting(world);else if(phase==='race')racing(world);else storming(world)
        if(state==='drive'){
          touched();other(world)
          if(free){free+=dt;bury=sank*(1-smooth(0,1.7,free));if(free>2){free=0;bury=0;shed=0}}
          const quiet=phase==='cross'||phase==='kings'
          if(phase!=='still'){
            pulse.step(world,{speed:d.speed,limit:most()<14?Math.max(6,d.speed):Math.min(most(),40),sliding:d.slip>.45&&d.speed>14,boost:burst()>0})
            // The quietest minute sinks, but the desert is not in a hurry to have you.
            if(quiet){if(pulse.value>30)pulse.value-=world*1.1;pulse.value=Math.max(pulse.value,d.speed>1||waiting()||said?22:0)}
          }
          sound.beat(pulse.bpm,phase==='race'?.62:phase==='storm'?.5+.34*inside:phase==='hunt'?.22+.08*next:0,phase==='still'?.42:quiet?.32:.7)
          ui.pulse(dt,pulse.bpm,pulse.value)
          if(pulse.flat)flatline()
          sound.chase(kaka.here&&state==='drive'&&phase!=='cross'&&phase!=='kings'&&kaka.speed>1?{id:'hybrid',gap:kaka.s-d.s,across:kaka.offset-d.x,speed:kaka.speed,closing:(kaka.speed-d.speed)*Math.sign(d.s-kaka.s),load:clamp(.5+(kaka.speed-d.speed)*.1,.25,1)}:null)
          sound.outside(phase==='still'?.75:1,.4)
          if(phase==='storm'){fx.rain(wet);if(d.s>MOUTH+6){ui.cover(smooth(MOUTH+6,OVER,d.s)**1.3,'#dfe9d8');if(d.s>MOUTH+36)ui.mode('pale')}}
        }
      }else if(state==='flat'){
        api.rate=Math.max(0,1-clock*.9);ui.pulse(dt,0,0,false);other(world);sound.chase(null)
        if(clock>2.5)ui.cover(smooth(2.5,2.9,clock),'#1a0f06')
        if(clock>3.1){const from=checkpoint(d.s);pulse.value=60;opening(from);if(flats===1)say('again')}
      }else if(state==='end')sound.chase(null)
      // Inside the wall the air itself is sand; the ordinary desert already knows how that looks and sounds.
      if(phase==='storm'&&state!=='end')d.storm=Math.max(d.storm,.40*inside*(1-smooth(MOUTH-20,MOUTH+10,d.s)))
    },
    /** Called as each picture is drawn, once your car is in place. */
    cast(dt,time,car){
      const d=app.drive
      if(car&&car!==measured){measured=car;if(app.vehicle()==='zonda')emerald(car);mine=outline(car);cover=dusted(car,stage.noise)}
      if(state==='card')warm()
      court.show(d.s)
      // It has the wheels from the first moment. What takes time is the rest of you.
      const held=phase==='still'?Math.max(bury,.20*smooth(0,1.5,still)):bury
      if(held>0&&car)car.position.y-=.17*smooth(0,.8,held)
      cover?.set(phase==='still'||free?.10+.62*bury**.8:0)
      if(state!=='card'){mound.grow(phase==='still'?Math.max(0,held*1.15-(dig?dig*.12:0)):free?bury:0)}
      if(kaka.here){if(phase==='cross'||phase==='kings'){kaka.speed=0;kaka.steer=0}kaka.pose(world,parked);if(kaka.pitch)kaka.root.rotateX(kaka.pitch)}
      dust.update(time,world,kaka)
      if(kite.group.visible&&state!=='card'){const lift=phase==='hunt'?9*Math.sin(Math.PI*flown):0;kite.fly(wing.x,wing.s,time,lift)}
      lens.eyeWorld.value.copy(stage.camera.matrixWorld)
      if(state!=='card'){
        const shown=phase==='storm'?1:0
        lens.front.value.set(foot(),phase==='race'?smooth(2200,2400,d.s):shown,inside)
        lens.gold.value+=((phase==='still'?smooth(1.5,16,still)*(1-smooth(0,1,dig)):0)-lens.gold.value)*(1-Math.exp(-dt*(phase==='still'?.9:4)))
        const green=phase==='storm'?smooth(2720,2930,d.s):0;lens.green.value=green
        gate.set(green*(1-smooth(MOUTH+4,MOUTH+28,d.s)*.7),wet,time,stage.camera.position)
      }
    },
    /** After the world has set its light for this picture. */
    light({sun,ambient,fog}){
      if(state==='card')return
      const d=app.drive,shade=phase==='storm'?smooth(0,2.6,age):0
      // The last of the sun still lies along the sand in front of the wall. Inside it there is none.
      sun.intensity*=1-.24*shade-.58*inside*shade;ambient.intensity*=1+.22*shade
      fog.density=mix(fog.density,.0011+inside*.0040,shade)
      fog.color.lerp(tmpColor.setHex(0x5a321b),shade*.75).lerp(tmpColor.setHex(0x39502f),.55*smooth(2830,2975,d.s)*shade)
      stage.scene.environmentIntensity*=1-.10*shade
    },
    view(cam,car){
      const d=app.drive
      if(api.hold){cam.fov=shots[api.hold[0]].put(cam,car,api.hold[1]);cam.position.copy(eye);cam.lookAt(aim);return true}
      if(!shot){
        // Sit long enough and the camera wanders off by itself, slowly, as you would.
        const k=phase==='still'?smooth(1.6,6.5,still)*(1-smooth(0,.9,dig)):0
        if(k>0&&!calm.matches){
          const a=d.h+2.55+still*.022,r=6.1;keepP.copy(cam.position);keepQ.copy(cam.quaternion)
          at(d.s+r*Math.cos(a),d.x+r*Math.sin(a),1.15,eye);aim.copy(car.position);aim.y+=.62
          probe.position.copy(eye);probe.lookAt(aim);cam.position.lerpVectors(keepP,eye,k);cam.quaternion.slerpQuaternions(keepQ,probe.quaternion,k)
          cam.position.y=Math.max(cam.position.y,height(cam.position.x,-cam.position.z)+.8);cam.fov=mix(cam.fov,42,k)
        }
        if(quake>0&&!calm.matches){const q=quake*quake;cam.position.y+=Math.sin(clock*71)*q*.09;cam.rotateZ(Math.sin(clock*47)*q*.012)}
        // Someone just behind you would drive through the camera: it climbs over them.
        if(kaka.here&&state==='drive'){const back=d.s-kaka.s,near=smooth(4.5,2.4,Math.abs(kaka.offset-d.x)),lift=near*smooth(.8,3.4,back)*smooth(16,11,back);if(lift>0){cam.position.y+=lift*2.3;cam.rotateX(-lift*.115)}}
        return false
      }
      cam.fov=shot.put(cam,car,clamp(shot.age/shot.time,0,1));eye.y=Math.max(eye.y,height(eye.x,-eye.z)+.55)
      cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(aim)
      if(quake>0&&!calm.matches){const q=quake*quake;cam.position.y+=Math.sin(clock*71)*q*.06}
      return true
    },
    pause(on){const ac=out.ctx;if(!ac||state==='card')return;if(on)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})}
  }
  const tmpColor=new T.Color()
  const any=e=>{
    if(state!=='card'||document.getElementById('panel').open||e.repeat||e.target.closest?.('button,a,input,select'))return
    if(e.key==='Escape'||e.key==='F11'||e.metaKey||e.ctrlKey||e.altKey)return
    start()
  }
  addEventListener('keydown',any);addEventListener('pointerdown',any)
  if(new URLSearchParams(location.search).has('probe')){
    globalThis.__story=api
    // How deep the two bodies are inside each other, in metres. Always 0 if the solid check does its work.
    api.touching=()=>{const d=app.drive;return kaka.here&&kaka.root.visible?overlap(lay(mine.shape,{d:d.s,l:d.x,yaw:d.h}),lay(kaka.shape,{d:kaka.s,l:kaka.offset,yaw:kaka.yaw}))?.depth??0:0}
    api.mine=()=>mine.shape
    api.camera=()=>stage.camera
  }
  return api
}
