import * as T from 'three'
import {burst} from '../../series/tour.js'
import {phoneLink} from '../../series/phone.js'
import {Pulse} from '../../series/story/pulse.js'
import {radio,takes} from '../../series/story/radio.js'
import {storyAddress} from '../../series/worlds.js'
import {screen} from '../../series/story/screen.js'
import {lay,overlap} from '../../series/story/solid.js'
import {corners,curvature,frame} from '../route.js'
import {CLEAN,CRUISE,FROM,LIGHT,RACE,WAIT,beats as script,checkpoint,dare,lines,names} from './lines.js'
import {chords,choir} from './choir.js'
import {outline} from '../../series/story/rival.js'
import {colossus,cracks,gate,taraCar} from './cast.js'
import {GAP,advance as shake,landing,part} from './fracture.js'
import {souls} from './souls.js'
import './story.css'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const clips=takes(import.meta.glob('./voices/*.{mp3,m4a,wav,ogg}',{query:'?url',import:'default',eager:true}))
const home=()=>new URL(import.meta.env.VITE_GARAGE_URL||'http://127.0.0.1:5271/',location.href)
const key='drift-delirium/story'
/** What chapter one left behind: the seconds between you and Vijay. Below zero you lead. */
function carried(){
  const asked=new URLSearchParams(location.search).get('lead')
  if(asked!==null&&Number.isFinite(+asked)&&Math.abs(+asked)<100)return +asked
  try{const was=JSON.parse(localStorage.getItem(key));if(Number.isFinite(was?.lead))return was.lead}catch{}
  return 0
}
// Chapter two, The Woman Who Never Lost. It rides on the ordinary Celestial drive:
// the same car, physics and light, on a longer road that comes apart.
export async function chapter(app){
  const {stage,sound:out}=app
  const ui=screen({names,chapter:2,title:'The Woman Who Never Lost',next:'Tara gave you the emerald Zonda. Somewhere ahead, the lights are going out.',buttons:[['next','Chapter three'],['again','Drive it again'],['free','Free drive'],['home','Garage']]})
  ui.cover(1);ui.mode('dark');document.body.classList.add('sp-story')
  const audio={get ac(){return out.ctx},get fx(){return out.fx},get world(){return out.world},get asleep(){return !out.world||app.prefs.muted}}
  const sound=radio({audio,prefs:{music:.38}},{lines,clips,chords}),voices=choir(sound)
  const [tara,giant]=await Promise.all([taraCar(stage),colossus(stage,WAIT.statue)])
  // The four you are shown, and the one Tara waits under.
  const trapped=await souls(stage,[[205,-6.44],[205,6.44],[295,-6.44]].map(([s,x])=>frame(s,x)),giant.group)
  const wheel=tara.wheel,who=document.createElement('p');who.className='who';who.innerHTML='<b>Tara</b><span>Has never lost a race</span>';ui.root.append(who)
  let launched=false
  const marks=cracks(stage),light=gate(stage,LIGHT+70),calm=matchMedia('(prefers-reduced-motion: reduce)')
  let state='card',begun=false,pulse=new Pulse(),beats=[],clock=0,world=0,shot=null,line=null,queue=[],gap=0,flats=0,prompt=null
  let want=12,clean=0,nervous=false,known=0,corner=null,racing=false,daring=0,passed=false,side=1,road=0,landed=-1,rumbling=0,quake=0,asked=0,lead=carried()

  // ---- cameras. Hard cuts, each with its own length.
  const at=(s,x,y,to=new T.Vector3())=>{const p=frame(s,x);return to.set(p.x,p.y+y,p.z)}
  const eye=new T.Vector3(),aim=new T.Vector3(),mix=new T.Vector3()
  // Up against the marble. Places are in the statue's own head: two units from chin to crown.
  const bare=stage.renderer.toneMappingExposure
  const face=(i,s,from,to,on,stirs)=>({seen:()=>s,dark:.62,put(cam,car,k){
    const f=trapped.faces[i],e=smooth(0,1,k);f.stir(stirs(k,clock),clock)
    f.at(...from.map((a,n)=>a+(to[n]-a)*e),eye);f.at(...on,aim);return 31}})
  const shots={
    // Three statues, three cuts, one face.
    // The stone sleeps. Then a light wakes, deep behind the eyes.
    face1:{time:1.35,...face(0,205,[-1.9,-.30,5.2],[-1.5,-.22,4.6],[.05,-.42,.2],(k,t)=>({awake:smooth(.10,.60,k),press:-.62+.40*smooth(.15,1,k),cry:.15+.35*k,yaw:.42-.40*k,nod:.10*Math.sin(t*2.1)})),then:'face2'},
    // Another one, from the side. It turns, and it has seen you.
    face2:{time:1.25,...face(1,205,[3.7,.05,3.4],[3.3,.02,3.5],[.05,-.44,.25],(k,t)=>({awake:.92+.08*Math.sin(t*19),press:-.30+.16*k,cry:.4+.5*k,yaw:-.75+1.15*smooth(.15,.7,k),nod:-.08})),then:'face3'},
    // Face to face. It throws itself at the surface, and the light goes out.
    face3:{time:1.6,...face(2,295,[.25,-.38,4.1],[.12,-.30,3.0],[0,-.46,.3],(k,t)=>({awake:k>.93?0:smooth(0,.08,k)*(1+.12*Math.sin(t*31)),press:-.55+.60*smooth(.10,.62,k)+.03*Math.sin(t*23),cry:smooth(.15,.60,k),yaw:.16*Math.sin(t*7),nod:-.05}))},
    // From that face, fifteen metres tall, down to the car that waits under it.
    waiting:{time:2.2,seen:()=>WAIT.at,put(cam,car,k){
      tara.lights(0);const e=smooth(.10,.80,k);at(WAIT.at-10.5+2.6*e+.8*k,-.6+1.3*e,.62+.3*k,eye)
      aim.copy(at(WAIT.statue,10.6,16.2,mix)).lerp(at(WAIT.at,WAIT.side-.3,1.75,mix.clone()),e);return 38+10*e},then:'lamps'},
    // Dark, close, and then both lamps at once.
    lamps:{time:1.15,seen:()=>WAIT.at,put(cam,car,k){
      const t=k*1.15;tara.lights(t<.34?0:t<.42?1:t<.52?.08:1-.35*smooth(.52,1.2,t));who.classList.remove('on')
      at(WAIT.at+4.9-.35*k,WAIT.side-1.5+.12*k,.50,eye);at(WAIT.at+2.1,WAIT.side-.28,.60,aim);return 30-2*k},then:'flank'},
    // Along the whole length of it, low, while the sky goes by in the paint.
    flank:{time:1.8,seen:()=>WAIT.at,put(cam,car,k){
      tara.lights(.65);who.classList.add('on');const e=k*k*(3-2*k);at(WAIT.at+3.6-5.4*e,WAIT.side-2.75-.25*e,.56+.22*e,eye);at(WAIT.at+1.5-2.6*e,WAIT.side,.56+.05*e,aim);return 38}},
    // It goes as you arrive: two cars, one road.
    launch:{time:1.7,seen:()=>WAIT.at+6,put(cam,car,k){
      at(WAIT.at+15.5+2*k,-1.4,.55+.25*k,eye);at(tara.s+.8,mixed(tara.offset,app.drive.offset,.25),.72,aim);return 40+6*k}},
    // The road ahead lets go.
    part:{time:3.1,put(cam,car,k){const s=app.drive.s;const e=smooth(0,.8,k);at(s-9.5-3*e,-1.6+.9*e,3.6+11*e,eye);at(s+36+4*e,0,-1.5-4*e,aim);return 52+4*e},then:'under'},
    // And there is nothing beneath it.
    under:{time:4.3,put(cam,car,k){
      // Looking on towards the sun, so its light comes through every gap and round every stone.
      const s=app.drive.s,e=smooth(.06,.62,k);at(s-13+5*k,-13.5-8*e,2.0-13.5*e,eye);at(s+20+4*k,-.5,.4-2.6*e,aim);return 54}},
    side:{time:2.6,put(cam,car,k){
      // Low along Tara's car, nose to door, until your own comes out from behind it.
      const e=smooth(0,1,k),o=Math.sign(tara.offset-app.drive.offset)||1;at(tara.s+5.6-3.6*e,clamp(tara.offset+o*(1.9+.2*e),-5.4,5.4),.62+.34*e,eye);at(tara.s+1.2-1.9*e,tara.offset-o*(.3+.9*e),.66,aim);return 46}},
    pass:{time:2.8,put(cam,car,k){
      const s=app.drive.s,m=(s+tara.s)/2,x=(app.drive.offset+tara.offset)/2;at(m+8.6-1.2*k,x-side*(2.1-3.4*k),.72+.3*k,eye);at(m,x,.62,aim);return 44}}
  }
  let frozen=false
  const mixed=(a,b,k)=>a+(b-a)*k
  function cut(name){who.classList.remove('on');shot={name,...shots[name],age:0};ui.mode('shot')}
  function uncut(){if(!shot)return;who.classList.remove('on');tara.lights(.65);const {then}=shot;shot=null;if(then&&state==='drive')cut(then);else if(state==='drive')ui.mode('drive')}

  // ---- voices
  const say=(...ids)=>queue.push(...ids)
  function speak(dt){
    if(line){line.left-=dt;if(line.left<=0){line=null;gap=.24;ui.quiet()}}
    else if((gap-=dt)<=0&&queue.length){
      const id=queue.shift(),[who,text]=lines[id]
      line={id,left:Math.max(sound.say(id),1.1+text.length*.034)+.3};ui.say(who,text)
    }
  }
  function silence(){queue=[];line=null;ui.quiet();sound.hush()}
  const phone=()=>phoneLink().phone
  function ask(label,text,left=3.2,done=false){prompt={left,done};ui.ask(label,text);if(done)ui.answered()}

  // ---- the drive
  function opening(from=FROM){
    silence();shot=null;state='drive';clock=0;api.rate=1;begun=true;racing=passed=false;daring=0;landed=-1;prompt=null;quake=0;launched=from>WAIT.at-95;who.classList.remove('on');tara.lights(.65)
    ui.card();ui.ask();ui.mode('drive');ui.cover(1,'#f6f3ec')
    beats=script.filter(b=>b.at>=from);app.launch(from,CRUISE);known=0;corner=null
    if(from<=FROM){clean=0;nervous=false;marks.clear();pulse=new Pulse()}
    part(from>=2900&&from<GAP.to?1:0);shake(from,.001);rumbling=0
    from<WAIT.at?tara.show(WAIT.at,WAIT.side,0):tara.show(from+13,-1.5,CRUISE);want=12
  }
  function start(){if(state==='card'){app.wake();opening()}}
  const acts={
    faces(){cut('face1');voices.souls(4.1)},
    waiting(){cut('waiting')},
    launch(){launched=true;cut('launch');sound.sting?.(1.3)},
    clean(){if(!nervous)ask('0/'+CLEAN.need,'Take three corners without touching a wall',4)},
    // Tara falls back level with you, for a proper look.
    beside(){want=.1},
    side(){if(Math.abs(tara.s-app.drive.s)<4)cut('side')},
    away(){want=11},
    judge(){if(!nervous){nervous=true;say('sloppy')}},
    fracture(){cut('part');rumbling=.001;voices.rumble(6.5)},
    race(){asked=clock;racing=true;daring=0;passed=false;part(0);ask(phone()?'Drift':'Space','Slide past Tara',5)},
    yield(){if(!passed)daring=Math.max(daring,.97)},
    close(){want=-.4},
    light(){}
  }
  /** The most this bend allows, for what is coming. */
  function limit(s){
    let v=78
    for(let i=0;i<150;i+=6){const k=Math.min(.0036,Math.abs(curvature(s+i))*.7);if(k>.0006)v=Math.min(v,Math.sqrt(12.5/k+14*Math.max(0,i-10)))}
    return v
  }
  const steerTo=x=>{const d=app.drive;return clamp((x-d.offset)*.36-d.lateral*.13,-.9,.9)}
  function touched(){
    const d=app.drive;if(d.hits<=known){known=d.hits;return}
    known=d.hits
    const x=Math.sign(d.offset)||1,force=d.strikePoint?.deltaV??4
    marks.at(d.s+1.4,x);marks.burst(d.s+1.6,x*5.7,.35,d.speed,force>6?40:26);voices.crack(x,clamp(.6+force*.05,.6,1.1));pulse.hit(force*.55);quake=.5
    if(corner)corner.dirty=true
    if(d.s>CLEAN.from&&d.s<CLEAN.to&&clean<CLEAN.need)ask(clean+'/'+CLEAN.need,'The marble cracked. Try the next one.',2.2)
  }
  function count(s){
    const c=corners.find(c=>s>=c.from&&s<c.to)
    if(corner&&corner.at!==c){
      if(!corner.dirty&&corner.whole&&clean<CLEAN.need){
        clean++;ask(clean+'/'+CLEAN.need,'Clean',1.8,true);pulse.value=Math.min(99,pulse.value+5)
        if(clean===CLEAN.need&&!nervous){nervous=true;say('good')}
      }
      corner=null
    }
    if(c&&!corner&&s<CLEAN.to)corner={at:c,whole:s<c.from+25&&c.from>=CLEAN.from-60,dirty:false}
  }
  // Your own car's outline, measured once from the model you drive.
  let mine=tara,measured=null
  function rival(dt){
    if(!tara.here)return
    const d=app.drive,far=tara.wide+mine.wide+1.25
    let lane=-1.5,aimed=want,quick=1,slide0=0
    if(!launched){if(d.s>WAIT.at-94)launched=true;else return} // waits, engine running, until you are nearly there
    if(racing&&!passed){
      // Perfect, and always in your way; until you do something nobody sensible would.
      const slide=d.slip>.3||Math.abs(d.yaw)>.17
      daring=dare(daring,dt,{speed:d.speed,sliding:slide,boost:burst()>0})
      // Said again for anyone who has not tried it yet.
      if(!prompt&&daring<.2&&clock-asked>7){asked=clock;ask(phone()?'Drift':'Space','Slide past Tara',3)}
      if(d.s>RACE.to)daring=Math.min(1,daring+dt*.6)
      aimed=8.5-15*daring
      if(Math.abs(d.offset)>1||daring<.22)side=d.offset>0?1:-1
      if(daring<.22){lane=clamp(d.offset,-2.4,2.4)}
      else{lane=-side*2.7;quick=1.8}
      if(tara.s<d.s-1.1){passed=true;racing=false;want=-7;cut('pass');sound.sting(1.12);say('no','fun');pulse.value=Math.min(99,pulse.value+22)}
    }else if(passed){
      // Tara lets go too, a little late, a little wide.
      lane=Math.abs(want)<3?(d.offset>0?d.offset-far:d.offset+far):1.6*Math.sin(d.s/70)
      slide0=Math.abs(want)<3?0:-Math.sign(curvature(tara.s))*Math.min(.26,Math.abs(curvature(tara.s))*52)
    }else if(Math.abs(want)<3){lane=d.offset>0?d.offset-far:d.offset+far;quick=1.4}
    else lane=Math.sin(d.s/190)*1.4
    const apart=tara.s-d.s,beside=Math.abs(tara.offset-d.offset)>far-.95
    if(!beside&&Math.abs(apart)>4.7){if(apart>0)aimed=Math.max(aimed,6);else aimed=Math.min(aimed,-6)}
    // Closing in from behind: Tara moves over in good time.
    if(!racing&&!passed&&!beside&&Math.abs(apart)<11){lane=d.offset>0?d.offset-far:d.offset+far;quick=1.6}
    if(d.s<WAIT.at+150&&!passed)lane=Math.max(2.9,lane) // pulls out straight, on its own side
    // Braking behind you is your job; staying clear of your nose is Tara's.
    const nose=!beside&&apart>0&&apart<8?(8-apart)*4:0
    const pull=tara.speed<d.speed-12&&tara.s-d.s>-20 // off the line, hard
    wheel.drive(tara,dt,{speed:Math.max(0,d.speed*Math.cos(d.yaw)+clamp((aimed-apart)*(racing||passed?.95:.7),-13,pull?26:18)+nose),lane:clamp(lane,-4.1,4.1),curve:curvature(tara.s),drift:slide0,grip:quick>1?13:8,brake:13,push:pull||nose?16:11})
    // Never on top of each other: the air pushes first, and past that both are solid.
    wheel.apart(tara,d,mine.shape,dt,4.3)
  }
  function flatline(){
    if(state!=='drive')return
    state='flat';clock=0;flats++;silence();uncut();shot=null;ui.ask();prompt=null;ui.mode('flat');sound.flat(2.4);say('tonight')
  }
  function finish(){
    state='end';api.rate=0;silence();ui.ask()
    // Clean corners are worth a little, passing Tara a little more.
    const now=+(lead-.4*clean-1.2).toFixed(1),beat=Math.round(46+pulse.mean*1.12)
    try{localStorage.setItem(key,JSON.stringify({chapter:2,lead:now,won:true,pulse:Math.round(pulse.mean),car:'zonda'}))}catch{}
    ui.cover(1,'#f6f3ec');ui.mode('pale')
    ui.end((now<=0?'You are '+(-now).toFixed(1)+' seconds ahead of Vijay.':'Vijay is '+now.toFixed(1)+' seconds ahead of you.')+' Your heart averaged '+beat+' beats a minute.',to=>{
      if(to==='next'){location.assign(storyAddress(3,'zonda',import.meta.env,now));return}
      const url=to==='home'?home():new URL(location.href)
      url.searchParams.set('vehicle','zonda')
      if(to==='home')url.searchParams.set('chapter','2')
      if(to==='free'){url.searchParams.delete('story');url.searchParams.delete('lead')}
      if(to==='again'&&url.href===location.href){ui.root.querySelector('.end').classList.remove('on');opening();return}
      location.assign(url)
    })
  }

  // Behind the black cover everything that turns up later is drawn once now, so nothing stalls when it does.
  let warmed=0
  function warm(){
    if(warmed>5)return
    if(!warmed++){tara.show(FROM+11,-1.8,0);marks.at(FROM+9,1);marks.burst(FROM+9,1,.4,0,6);marks.step(.001)}
    else if(warmed>5){tara.show(WAIT.at,WAIT.side,0);marks.clear()}
  }
  const api={rate:0,get begun(){return begun},get busy(){return state==='card'||state==='end'},get state(){return state},get pulse(){return pulse},get shot(){return shot?.name},get clean(){return clean},get daring(){return daring},get passed(){return passed},get at(){const {s,offset,speed,hits,yaw,slip}=app.drive;return {s,offset,speed,hits,yaw,slip}},tara,
    /** The first time there is a card to press past. After that a restart goes straight in. */
    open(){
      if(begun){opening();return}
      app.launch(FROM,CRUISE);tara.show(WAIT.at,WAIT.side,0);shake(FROM,.001);ui.card('open')
    },
    jump(s){app.wake();opening(s)},
    input(input){
      if(state==='card'){if(input.throttle>.3||input.brake>.3)start();return {}}
      const d=app.drive,most=limit(d.s),over=d.speed-most
      if(state==='flat')return {throttle:0,brake:.35,steer:steerTo(0),handbrake:false}
      if(shot||state==='light'||state==='end'){
        const cruise=Math.min(most,shot?.name==='pass'?50:47)
        return {throttle:clamp((cruise-d.speed)*.3+.35,0,1),brake:clamp((d.speed-cruise-6)*.1,0,.6),steer:steerTo(shot?.name==='pass'?clamp(d.offset,-3,3):state==='light'?clamp(d.offset,-2.5,2.5):d.s<WAIT.at+60?-1.7:1.5),handbrake:false}
      }
      const out={...input},sliding=input.handbrake||Math.abs(d.yaw)>.2
      // Here a slide is meant to be held, not survived: the car never comes round further than looks good,
      // stays off the walls, and keeps its speed.
      if(racing||passed){const into=smooth(1.8,4,d.offset*Math.sign(input.steer||1));out.steer*=1-into;if(into>.4)out.handbrake=false}
      if(sliding&&!input.reverse){
        const far=smooth(.24,.46,Math.abs(d.yaw)),edge=smooth(1.6,3.8,d.offset*Math.sign(d.yaw||1))
        if(far+edge>.5)out.handbrake=false
        out.steer=clamp(out.steer*(1-Math.max(far,edge))-d.yaw*(1.5*far+2.4*edge)-(d.lateral*.10)*edge,-1,1)
        if(input.throttle||input.handbrake){out.throttle=1;out.brake=0}
      }
      if(over>0&&!sliding){out.throttle*=1-clamp(over*.3,0,1);out.brake=Math.max(out.brake,clamp((over-1)*.13,0,.6))}
      // A loose hand on the wheel: it holds the lane when you do not, and leans you off the wall.
      if(!sliding&&!input.reverse)out.steer=clamp(input.steer+steerTo(clamp(d.offset,-2.6,2.6))*(Math.abs(input.steer)>.05?.2:.8),-1,1)
      return out
    },
    update(dt){
      world=dt*api.rate;clock+=dt
      if(state==='card')return
      const d=app.drive
      speak(dt)
      if(shot&&!frozen&&(shot.age+=dt)>=shot.time)uncut()
      if(prompt&&(prompt.left-=dt)<=0){prompt=null;ui.ask()}
      quake=Math.max(0,quake-dt*1.6);marks.step(world)
      if(state==='drive'||state==='light'){
        if(state==='drive'&&clock<1.7)ui.cover(1-smooth(.1,1.6,clock),'#f6f3ec')
        while(beats.length&&d.s>=beats[0].at){const b=beats.shift();if(b.do)acts[b.do]();if(b.say)say(b.say)}
        api.rate=shot?.name==='pass'?.5+.5*smooth(.55,1,shot.age/shot.time):shot?.name==='under'?.8:1
        touched();count(d.s)
        if(rumbling){rumbling+=dt;part(smooth(.15,1.5,rumbling));if(d.s>GAP.to+100)rumbling=0}
        // The handbrake costs a little speed here, not all of it.
        if((racing||passed)&&d.speed<40&&d.speed>9)d.speed+=10*world
        shake(d.s,world)
        const slab=landing(d.s);if(rumbling&&slab!==landed){landed=slab;if(slab>=0){voices.thud(slab%2?.3:-.3);if(!shot)quake=Math.max(quake,.16)}}
        rival(world)
        pulse.step(world,{speed:d.speed,limit:limit(d.s),sliding:d.slip>.35||Math.abs(d.yaw)>.19,boost:burst()>0})
        const white=smooth(LIGHT-150,LIGHT+6,d.s)
        voices.sing(.42+.5*white-(racing?.2:0));sound.beat(pulse.bpm,clamp((racing||passed?.62:.16+(d.s-900)/9000)*(1-white),0,.8));ui.pulse(dt,pulse.bpm,pulse.value)
        if(state==='drive'&&pulse.flat)flatline()
        if(white>0&&(state==='light'||clock>1.7)){ui.cover(white**1.5,'#fffaf0');sound.outside(1-white,.2)}
        if(d.s>=LIGHT){
          if(state!=='light'){state='light';shot=null;ui.ask();prompt=null;clock=0;ui.mode('pale')}
          api.rate=Math.max(0,1-clock*1.2);if(d.s>LIGHT+60)api.rate=0
          if(!line&&!queue.length&&clock>1.6)finish()
        }
        const stage2=shot&&/^(lamps|flank)$/.test(shot.name)
        if(stage2)sound.chase({id:'zonda',gap:4,across:2,speed:shot.name==='lamps'?1:3+13*Math.max(0,Math.sin(shot.age*4.2))**2,closing:0,load:shot.name==='lamps'?.3:.25+.7*Math.max(0,Math.sin(shot.age*4.2))})
        else sound.chase(tara.here&&state==='drive'?{id:'zonda',gap:tara.s-d.s,across:tara.offset-d.offset,speed:tara.speed,closing:(tara.speed-d.speed)*Math.sign(d.s-tara.s),load:clamp(.5+(tara.speed-d.speed)*.1,.25,1)}:null)
      }else if(state==='flat'){
        api.rate=Math.max(0,1-clock*.9);ui.pulse(dt,0,0,false);shake(d.s,world);rival(world);voices.sing(0);sound.chase(null)
        if(clock>2.5)ui.cover(smooth(2.5,2.9,clock),'#f6f3ec')
        if(clock>3.1){pulse.value=60;opening(checkpoint(d.s));if(flats===1)say('again')}
      }else if(state==='end'){voices.sing(.5);sound.chase(null)}
    },
    /** Called as each picture is drawn, once your car is in place. Returns the metre to draw scenery for, if not yours. */
    cast(dt,time,car){
      if(car&&car!==measured){measured=car;mine=outline(car)}
      if(state==='card')warm()
      const s=app.drive.s,seen=shot?.seen?.()??s
      if(tara.here){tara.pose(world,tara.speed<1);if(Math.abs(tara.s-seen)<90)tara.shine()}giant.group.visible=Math.abs(giant.s-seen)<620;light(seen)
      return shot?.seen?seen:undefined
    },
    /** The cars the camera stands close to, in a shot. */
    bodies(car){return shot&&tara.here?[tara.root,car]:tara.here?[tara.root]:[]},
    view(cam,car){
      stage.renderer.toneMappingExposure=bare*(shot?.dark??1)
      if(!shot?.put){
        if(quake>0&&!calm.matches){const k=quake*quake;cam.position.y+=Math.sin(clock*71)*k*.09;cam.rotateZ(Math.sin(clock*47)*k*.012)}
        // Someone just behind you would drive through the camera: it climbs over them.
        if(tara.here&&!shot){const back=app.drive.s-tara.s,lift=smooth(.8,3.4,back)*smooth(16,11,back);if(lift>0){cam.position.y+=lift*2.3;cam.rotateX(-lift*.115)}}
        return false
      }
      cam.fov=shot.put(cam,car,clamp(shot.age/shot.time,0,1));if(api.eyeAt){const v=api.eyeAt();eye.copy(v.eye);aim.copy(v.aim)}cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(aim)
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
    // For photographs: hold one shot at one moment.
    api.stage=stage;api.tara=tara;api.trapped=trapped;api.freeze=(name,k)=>{shot={name,...shots[name],age:shots[name].time*k};frozen=true}
    // How deep the two bodies are inside each other, in metres. Always 0 if the solid check does its work.
    api.touching=()=>{const d=app.drive;return tara.here?overlap(lay(mine.shape,{d:d.s,l:d.offset,yaw:d.yaw}),lay(tara.shape,{d:tara.s,l:tara.offset,yaw:tara.yaw}))?.depth??0:0}
    api.outline=()=>mine.wide
    api.lays=()=>{const d=app.drive;return tara.here?[lay(mine.shape,{d:d.s,l:d.offset,yaw:d.yaw}),lay(tara.shape,{d:tara.s,l:tara.offset,yaw:tara.yaw})]:null}
  }
  return api
}
