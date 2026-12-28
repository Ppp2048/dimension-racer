import * as T from 'three'
import {Pulse} from '../series/story/pulse.js'
import {radio,takes} from '../series/story/radio.js'
import {screen} from '../series/story/screen.js'
import {outline} from '../series/story/rival.js'
import {driver} from '../series/story/driver.js'
import {lay,overlap} from '../series/story/solid.js'
import {address,storyAddress} from '../series/worlds.js'
import {bare,clouds,crumbs,firstLines,gloom,mittens,pencil,vijay} from './cast.js'
import {scratch} from './scratch.js'
import {AWAY,DIVES,EDGE,FROM,HALVES,LAIR,PENCIL,RACE,RUB,SHADOW,STAINS,STUB,WAKE,beats as script,checkpoint,draw,ended,lines,names,undrawn} from './lines.js'
import './story.css'

const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const clips=takes(import.meta.glob('./voices/*.mp3',{eager:true,query:'?url',import:'default'}))
const plates=import.meta.glob('./page/*',{eager:true,query:'?url',import:'default'}),plate=name=>plates['./page/'+name]
const key='drift-delirium/story'
const carried=()=>{
  const raw=new URLSearchParams(location.search).get('lead');if(raw!==null&&Number.isFinite(+raw))return clamp(+raw,-20,20)
  try{const was=JSON.parse(localStorage.getItem(key));if(Number.isFinite(was?.lead))return was.lead}catch{}
  return 0
}
/** Four plain chords, like something picked out on a toy piano. */
const chords=[[48,55,60,64,67],[45,52,60,64,69],[41,53,60,65,69],[43,50,59,62,67]]
const DOWN=new T.Vector3(0,1,0),INK='34,32,37',HOT='150,88,12'

// Chapter four, Don't Run Out of Paper. It rides on the ordinary Unfinished World drive:
// the same car, physics and pencil, on a page somebody is still drawing.
export async function chapter(app){
  const {tale,scene,me}=app
  const ui=screen({names,chapter:4,title:'Don’t Run Out of Paper',next:'The dragon stayed to guard the page. The pencil is down to a stub, so the next road is one nobody has drawn.',ink:INK,hot:HOT,buttons:[['next','Chapter five'],['again','Drive it again'],['free','Free drive'],['home','Garage']]})
  ui.cover(1,'#f4f1ea');ui.mode('page');document.body.classList.add('sp-story')
  const film=document.createElement('video');Object.assign(film,{className:'page',muted:true,playsInline:true,preload:'auto',src:plate('room.mp4')??''});film.setAttribute('aria-hidden','true');ui.root.prepend(film)
  const track=plate('room.json')?await (await fetch(plate('room.json'))).json():null,line0=ui.root.querySelector('canvas')
  const audio={get ac(){return app.bus.ctx},get fx(){return app.bus.fx},get world(){return app.bus.world},get asleep(){return !app.bus.ctx||app.muted}}
  const sound=radio({audio,prefs:{music:.36}},{lines,clips,chords}),fx=scratch(sound)
  const foe=await vijay(app),wheel=driver(),beast=app.dragon,wool=mittens(),sky=clouds(scene),bits=crumbs(scene),dark=gloom(scene)
  const big=pencil(scene,.95),small=pencil(scene,.062),drawn=firstLines(app,100,560)
  const halves=HALVES.map(h=>bare(app,h)),rubs=[-1,1].map(side=>bare(app,{from:RUB.pick-30,to:RUB.pick+170,side,inner:.4,outer:5.35,edged:false}))
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let state='card',begun=false,pulse=new Pulse(),beats=[],clock=0,world=0,shot=null,line=null,queue=[],gap=0,flats=0,prompt=null
  let quake=0,racing=false,lead=carried(),t=0,mine=foe,measured=null,aimX=0,wasX=0
  // The pencil: where on the road it is, how fast, and for how long it hurries on. And how often you have run out.
  let tip={s:FROM,v:0,sulk:0},hurry=0,aimPen=0,warned=false,ends=0,slow=0,page='sketch',scold=0
  // The dragon: what it is doing, for how long, and where it is.
  let mood='off',age=0,dive=null,done=[],side0=1,rubbing=0,erased=false,hush=0,lastBeat=0,scribble=0
  const lair=new T.Vector3(),nose=new T.Vector3(15,0,9),want=new T.Vector3()

  // Coffee, tears, and places somebody has thought better of.
  const near=STAINS.map(q=>({...app.road(q.s,q.x),...q,wx:app.road(q.s,q.x).x,wz:app.road(q.s,q.x).z}))
  function stains(){near.map(q=>[Math.abs(q.s-me.s),q]).sort((a,b)=>a[0]-b[0]).slice(0,7).forEach(([,q],i)=>{tale.stains.value[i].set(q.wx,q.wz,q.r,1);tale.kinds.value[i]=q.kind})}
  const plane=(v,s,on)=>{const r=app.at(s),p=app.road(s,0),x=Math.sin(r.a),z=-Math.cos(r.a);v.set(x,z,p.x*x+p.z*z,on)}

  // ---- cameras. Hard cuts, each with its own length.
  const eye=new T.Vector3(),aim=new T.Vector3(),tmp=new T.Vector3(),up=new T.Vector3(0,1,0)
  const spot=new T.Vector3(),tilt=new T.Vector3()
  const at=(s,x,y,to=new T.Vector3())=>{const p=app.road(s,x);return to.set(p.x,p.y+y,p.z)}
  const on=(x,y,z,to)=>app.car.root.localToWorld(to.set(x,y,z))
  const shots={
    // Nothing, and then a line.
    line:{time:2.1,start(){fx.line(1.7,.62)},put(k){at(FROM+3.2,1.7,.62,eye);at(FROM+16,-.5,.35,aim);return 46}},
    // One wheel, in one go, with the pencil still on it.
    wheel:{time:2.0,put(k){const h=tale.hub.value[0];on(h.x+1.75-.25*k,h.y+.20,h.z+.62,eye);on(h.x,h.y+.03,h.z-.10,aim);return 40}},
    // Then all of it, nose to tail.
    shell:{time:3.0,put(k){on(3.5+.5*k,.62,4.5-1.5*k,eye);on(0,-.12,.15,aim);return 42}},
    hands:{time:4.5,seat:true},
    // The black car, before you see whose shape it has; then both of them.
    shadow:{time:2.7,put(k){at(foe.s+7.6-1.1*k,foe.offset*.45-Math.sign(foe.offset)*.9,.62+.10*k,eye);at(foe.s-2,foe.offset*.82,.62,aim);return 42-4*k}},
    pair:{time:2.0,put(k){const o=Math.sign(foe.offset);at(me.s-6.4+1.2*k,o*4.5,1.35,eye);at((me.s+foe.s)/2+3,(me.offset+foe.offset)/2,.6,aim);return 50}},
    eye:{time:1.7,put(k){beast.head.updateMatrixWorld();beast.head.localToWorld(eye.set(-side0*(3.0-.5*k),.62,-2.2));beast.head.localToWorld(aim.set(-side0*.6,.30,-1.15));return 34}},
    rise:{time:2.6,put(k){at(LAIR-15+2*k,-side0*4.4,.75,eye);beast.head.getWorldPosition(tmp);aim.copy(lair).lerp(tmp,.62);aim.y+=.4;return 64}},
    // It looks from one of you to the other, and has no idea.
    that:{time:3.4,put(k){const o=(me.offset+foe.offset)/2,s=Math.max(me.s,foe.s);at(s+10.5-.8*k,o+.3,.95+.15*k,eye);at((me.s+foe.s)/2-4,o,2.45,aim);return 55}},
    rub:{time:2.7,put(k){const o=Math.sign(foe.offset);at(foe.s-9.5+2*k,-o*3.5,2.9-.5*k,eye);at(foe.s+1.5,foe.offset*.8,1.5,aim);return 54}},
    // Half a drawing, half a car.
    edge:{time:2.9,then:'gone',put(k){at(me.s+1.7-1.2*k,me.offset-5.0,.62,eye);at(me.s-.1,me.offset,.52,aim);return 46-5*k}},
    gone:{time:3.6,put(k){at(me.s-6.2-9*k*k,me.offset-1.9+.6*k,1.05+.5*k,eye);at(me.s+6,me.offset,.85+.5*k,aim);return 44}}
  }
  function cut(name){shot={name,...shots[name],age:0};shot.start?.();ui.mode(state==='sketch'?'page':'shot');if(shot.seat)app.recut()}
  function uncut(){if(!shot)return;const {then,seat}=shot;shot=null;if(seat)app.recut();if(then)cut(then);else if(state==='drive')ui.mode('drive')}

  // ---- voices
  const say=(...ids)=>queue.push(...ids)
  function speak(dt){
    if(line){line.left-=dt;if(line.left<=0){const {id}=line;line=null;gap=.2;ui.quiet();if(id==='paper'){fx.over();hush=.001}}}
    else if((gap-=dt)<=0&&queue.length){
      const id=queue.shift(),[who,text]=lines[id]
      line={id,left:Math.max(sound.say(id),1.1+text.length*.034)+.25};ui.say(who,text)
    }
  }
  function silence(){queue=[];line=null;ui.quiet();sound.hush()}
  const phone=()=>!!window.phoneLink?.().phone
  function ask(label,text,left=3.2,done=false){prompt={left,done};ui.ask(label,text);if(done)ui.answered()}
  const steer=()=>phone()?'Steer':'A  D'

  // ---- the drive
  function opening(from=FROM){
    silence();shot=null;clock=0;api.rate=1;begun=true;prompt=null;quake=0;slow=hurry=scold=hush=0;dive=null;done=DIVES.map(d=>d.at<from+30);rubbing=0;erased=false;scribble=0
    ui.card();ui.ask();ui.tint(INK);film.classList.remove('on');document.body.removeAttribute('data-room');line0.style.cssText='';sound.outside(1,.3)
    for(const h of [...halves,...rubs])h.mesh.visible=false
    halves.forEach(h=>h.mesh.visible=true);big.stub(1);small.hide();big.hide();sky.set(false);tale.whole.value=0;tale.brink.value.w=0;tale.rubbed.value=0
    foe.hide();tale.shadow.value=0;beast.forget();mood='off';age=0;racing=false
    beats=script.filter(b=>b.at>=from);app.launch(from,from>=RACE.from?1.9:0,from<200?9:from<AWAY?24:36);aimX=wasX=me.offset;stains()
    tip={s:from+PENCIL.gap*.8,v:26,sulk:0}
    if(from<=FROM){flats=0;ends=0;warned=false;pulse=new Pulse();state='sketch';page='sketch';tale.sketch.value.set(0,0,0);tip.s=FROM;tale.air.value=0;ui.cover(0);cut(calm.matches?'shell':'line')}
    else{state='drive';ui.mode('drive');ui.cover(0);tale.sketch.value.set(1,1,1);tale.air.value=1;page=from<AWAY?'run':from<STUB?'whole':'stub';if(from>=RACE.from){meet();hunt()}}
  }
  function start(){if(state==='card')opening()}
  function meet(ahead=2){
    side0=me.offset>.2?-1:1
    foe.show(me.s+ahead,side0*2.9,Math.max(20,me.speed));wheel.reset(foe);tale.shadow.value=1;tale.rubbed.value=0
  }
  function hunt(){mood='hunt';age=0;racing=true;nose.set(14,0,15)}

  const acts={
    follow(){ask(steer(),'Stay on what she draws',4.2)},
    away(){away()},
    shadow(){meet(26);scribble=.001;fx.pencil(1,2);cut('shadow');shot.then='pair';sound.sting(.8)},
    wake(){
      side0=foe.offset>0?1:-1;mood='sleep';age=0;at(LAIR,side0*12.5,1.0,lair);beast.forget()
      cut('eye');shot.then='rise'
    },
    race(){racing=true;if(mood!=='hunt')hunt()},
    choose(){ask(steer(),'Pick a lane. She rubs out the other one.',3.6)},
    rub(){
      const mineSide=me.offset>=0?1:-1;side0=-mineSide;aimX=mineSide*2.75;dive=null
      foe.offset=side0*Math.max(2.4,Math.abs(foe.offset));rubbing=.001;wheel.reset(foe);prompt=null;ui.ask();cut('rub');fx.rub(2.0);sound.sting(1.3)
    },
    stub(){page='stub';big.stub(.16);tip={s:me.s+44,v:me.speed,sulk:0};say('paper')},
    edge(){cut('edge');state='edge';clock=0;sound.chase(null)}
  }

  // ---- out of the page, and back
  const from0=new T.Vector3(),turn0=new T.Quaternion(),turn1=new T.Quaternion(),m=new T.Matrix4(),look=new T.Vector3()
  const PULL=2.7,ROOM=track?.seconds??4.6,TOP=AWAY+26,HIGH=112
  let fov0=50,away0=0
  function away(){
    silence();state='away';clock=0;shot=null;prompt=null;ui.ask();ui.mode('page');from0.copy(app.camera.position);turn0.copy(app.camera.quaternion);fov0=app.camera.fov
    fx.lift(PULL);sound.outside(0,1.4);sound.beat(pulse.bpm,0);film.pause();try{film.currentTime=0}catch{}
    away0=tip.s
    api.rate=1
    // No flight for anyone who has asked for less movement: straight to the page.
    if(calm.matches)clock=PULL-.05
  }
  function top(k){
    const r=app.at(TOP),e=k*k*k*(k*(k*6-15)+10)
    at(TOP,0,HIGH,eye);tmp.set(Math.sin(r.a),0,-Math.cos(r.a));m.lookAt(eye,at(TOP,0,0,aim),tmp);turn1.setFromRotationMatrix(m)
    const cam=app.camera;cam.position.lerpVectors(from0,eye,e);cam.position.y+=14*Math.sin(Math.PI*Math.min(1,k*1.15))*(1-k);cam.quaternion.slerpQuaternions(turn0,turn1,smooth(.02,.86,k));cam.fov=mix(fov0,40,smooth(0,.8,k))
  }
  const ahead=(x,y,z)=>{const r=app.at(TOP);return tilt.set(Math.sin(r.a)*z+Math.cos(r.a)*x,y,-Math.cos(r.a)*z+Math.sin(r.a)*x)}
  function room(dt){
    const k=clamp(clock/PULL,0,1)
    api.rate=1-smooth(.1,1.0,clock);tale.whole.value=smooth(.25,.85,k);sky.set(k>.05&&k<1,at(TOP,0,0,look),HIGH,34)
    // From up here you can see how little of it there is.
    tip.s=mix(away0,TOP+9,smooth(0,.8,k));big.point(at(tip.s,0,.05,spot),ahead(.36,.62,.95));if(k<1)fx.pencil(.5*(1-k),1)
    const u=clock-PULL
    if(u<0)return
    if(!film.classList.contains('on')&&track){film.classList.add('on');document.body.dataset.room='';ui.tint('244,241,234','255,198,90');fx.room(ROOM,pulse.bpm);film.play().catch(()=>{})}
    monitor(u)
    if(u>=ROOM){
      film.classList.remove('on');film.pause();document.body.removeAttribute('data-room');line0.style.cssText='';ui.tint(INK,HOT)
      tale.whole.value=0;sky.set(false);state='drive';ui.mode('drive');clock=0;page='whole';app.launch(TOP+4,me.offset,36);aimX=me.offset;foe.hide()
      sound.outside(1,.12);pulse.value=Math.min(99,Math.max(58,pulse.value)+16);quake=.7;gap=1.1;say('saw','win')
    }
  }
  /** Your own line settles onto the machine it has been coming from all along. */
  function monitor(u){
    if(!track)return
    const f=clamp(u/track.seconds,0,1)*(track.quads.length-1),i=Math.min(track.quads.length-2,Math.floor(f)),q=track.quads[i].map((p,j)=>[mix(p[0],track.quads[i+1][j][0],f-i),mix(p[1],track.quads[i+1][j][1],f-i)])
    line0.style.transform='none';const box=line0.getBoundingClientRect()
    // The film fills the window; work out where its corners fall.
    const W=innerWidth,H=innerHeight,k=Math.max(W/16,H/9),x0=(W-16*k)/2,y0=(H-9*k)/2,e=smooth(1.35,2.55,u),on=smooth(1.9,2.7,u),green=[244,241,234].map((c,i)=>Math.round(mix(c,[118,240,170][i],on))).join()
    const home=[[box.left,box.top],[box.right,box.top],[box.right,box.bottom],[box.left,box.bottom]],goal=home.map((p,j)=>[mix(p[0],x0+q[j][0]*k,e)-box.left,mix(p[1],y0+q[j][1]*k,e)-box.top])
    ui.tint(green,green);line0.style.transformOrigin='0 0';line0.style.transform=square(box.width,box.height,goal)
  }
  /** The matrix that lays a rectangle onto any four corners. */
  function square(w,h,[a,b,c,d]){
    const dx1=b[0]-c[0],dy1=b[1]-c[1],dx2=d[0]-c[0],dy2=d[1]-c[1],sx=a[0]-b[0]+c[0]-d[0],sy=a[1]-b[1]+c[1]-d[1],det=dx1*dy2-dx2*dy1||1e-9
    const g=(sx*dy2-dx2*sy)/det,j=(dx1*sy-sx*dy1)/det
    return `matrix3d(${[(b[0]-a[0]+g*b[0])/w,(b[1]-a[1]+g*b[1])/w,0,g/w,(d[0]-a[0]+j*d[0])/h,(d[1]-a[1]+j*d[1])/h,0,j/h,0,0,1,0,a[0],a[1],0,1].map(x=>x.toFixed(9)).join()})`
  }

  // ---- the opening: a line, a wheel, a car, two mittens
  function sketch(dt){
    const k=shot?clamp(shot.age/shot.time,0,1):1,q=tale.sketch.value,name=shot?.name
    tale.air.value=smooth(2,9,clock)
    if(name==='line'){
      const e=smooth(.10,.95,k);tip.s=mix(FROM+4.6,FROM+70,e*e);at(tip.s,.06*Math.sin(tip.s*.7),.03,spot);big.grip(spot,.62,-app.at(tip.s).a+.5,-.5)
    }else{tip.s=Math.max(tip.s,me.s+48);big.hide()}
    const h=tale.hub.value
    if(name==='wheel'){
      q.x=.25*smooth(.05,.80,k);const a=q.x*4*1.12*6.2832-1.57,r=.335
      on(h[0].x+.17,h[0].y+r*Math.sin(a),h[0].z+r*Math.cos(a),spot);small.point(spot,lean(.62,.85,-.50+.10*Math.sin(clock*31)));fx.pencil(.9,1.6,3600)
    }else if(name==='shell'){
      q.x=Math.max(q.x,smooth(0,.35,k));q.y=smooth(.02,.62,k);q.z=smooth(.30,.96,k)
      const z=2.45-5*(k<.62?q.y:q.z),zig=Math.abs((clock*3.1)%2-1)*2-1
      on(.95+zig*.10,-.08+.30*Math.cos(clock*7),z,spot);small.point(spot,lean(.55,.95,-.55+.10*Math.sin(clock*27)));fx.pencil(1,1.5)
    }else if(name==='hands'){q.set(1,1,1);small.hide();fx.pencil(.22,1)}
    if(shot&&shot.age>=shot.time){
      const order=['line','wheel','shell','hands'],n=order[order.indexOf(name)+1]
      if(n){cut(n);if(n==='hands'){if(!line&&!queue.length)say('mittens')}}
      else{shot=null;q.set(1,1,1);state='drive';page='run';ui.mode('drive');app.recut();tip={s:Math.max(tip.s,me.s+44),v:28,sulk:0}}
    }
  }
  const lean=(x,y,z)=>tilt.set(x,y,z).applyQuaternion(app.car.root.quaternion)

  // ---- staying on the road
  let leaning=0,lost=0
  /** Leaning on another car must not spin you, and nobody is ever left sideways or off the page. */
  function steady(live){
    if(!(world>0))return
    leaning=Math.max(0,leaning-world)
    const skew=Math.abs(me.yaw),k=Math.max(live?.slide?0:smooth(.38,.70,skew),leaning>0?smooth(.10,.34,skew):0)
    if(k>0&&skew<2.4)app.steady(-me.yaw*3.2,k*(1-Math.exp(-world*11)))
    // The edge of the paper turns up a little: it leans you back before a wheel can drop off it.
    const out=Math.sign(me.offset),past=Math.abs(me.offset)-3.7,away=me.lateral*out
    if(past>0){const most=Math.max(-2.5,1.2-past*2.6);if(away>most)app.kick(0,-out*(away-most)*(1-Math.exp(-world*16)))}
    const bad=me.upright<.72||skew>1.35||Math.abs(me.offset)>6.6||live?.gas>0&&Math.abs(me.speed)<2.5
    lost=bad?lost+world:0
    if(lost>(me.upright<.72?.35:.8)){lost=0;leaning=0;app.launch(me.s,clamp(me.offset,-2.6,2.6),22);aimX=me.offset;quake=Math.max(quake,.5);fx.crinkle(.6,.4)}
  }

  // ---- the run
  function run(){
    if(page==='run'){
      const was=tip.s;draw(tip,world,me)
      if(ended(tip,me.s)&&slow<=0&&!shot){
        // The end of the line. Nothing under the wheels, and it is nobody's fault but yours.
        ends++;slow=1.4;tip.sulk=1.8;tip.kind=ends>1;pulse.hit(3.2);quake=.55;fx.snap();app.kick(-Math.max(0,me.speed-19),0);ask(phone()?'-Go':'-W','Ease off. Let her draw.',2.8)
      }
      if(!warned&&tip.s-me.s<27){warned=true;ask(phone()?'-Go':'-W','Ease off. Let her draw.',3)}
      const sweep=Math.sin(t*3.4)
      const half=HALVES.find(h=>tip.s>h.from-8&&tip.s<h.to);aimPen+=((half?-half.side*2.7:0)-aimPen)*(1-Math.exp(-world*5));at(tip.s-1.5,aimPen+(half?1.9:4.6)*sweep,.05,spot);big.grip(spot,.50+.05*Math.sin(t*19),-app.at(me.s).a+.35*sweep,-.42-.06*Math.sin(t*15));if(tip.s>was)fx.pencil(.34+.25*smooth(60,20,tip.s-me.s),1.25)
      if(undrawn(me.s,me.offset)){
        // Half a road is still a road, on the half that is there.
        scold+=world;slow=Math.max(slow,.12);if(scold>.35){scold=-.9;pulse.hit(1.4);quake=Math.max(quake,.34);fx.crinkle(.35,.36)}
      }else scold=Math.max(0,scold-world)
    }else if(page==='stub'){
      const was=tip.s;tip.s=Math.min(EDGE,Math.max(tip.s,me.s+mix(44,26,smooth(STUB,EDGE-30,me.s))));at(tip.s-.6,2.2*Math.sin(t*2.3)*smooth(EDGE,EDGE-50,tip.s),.05,spot)
      if(me.s<EDGE-26&&!hush)big.grip(spot,.48+.05*Math.sin(t*14),-app.at(me.s).a+.2*Math.sin(t*2.3),-.40);else big.hide()
      if(tip.s>was&&!hush)fx.pencil(.5*smooth(EDGE,EDGE-60,tip.s),.75,2300)
    }else if(state!=='sketch'&&!rubbing)big.hide()
  }
  /** How fast this stretch wants to be. */
  function limit(s){
    if(state==='sketch')return shot?.name==='hands'?15:10
    if(state==='edge')return shot?.name==='edge'?15:19
    if(slow>0)return 17
    if(page==='run')return ends>1?Math.min(38,Math.max(20,tip.v+Math.max(0,(tip.s-s-24)*.5))):38
    if(page==='stub')return 31
    return racing?47:41
  }

  // ---- the one who wears your shape
  function rivals(){
    if(!foe.here&&!rubbing)return
    if(rubbing){
      rubbing+=world;const k=clamp((rubbing-.35)/1.75,0,1);tale.rubbed.value=k
      foe.speed=Math.max(0,me.speed+clamp((me.s+5.5-foe.s)*.8,-6,8)-5*k);foe.s+=foe.speed*world;foe.offset=mix(foe.offset,side0*2.8,1-Math.exp(-world*3))
      const you={...me},had=you.lateral,sat=you.offset;wheel.apart(foe,you,mine.shape,world,3.95)
      if(world>0&&(you.lateral!==had||you.offset!==sat))app.kick(0,clamp(you.lateral-had+(you.offset-sat)*8,-3,3))
      const r=rubs[side0<0?0:1];r.mesh.visible=true;r.span.set(RUB.pick-30,foe.s-1.2);if(k<=0)r.mesh.visible=false
      const go=Math.sin(rubbing*15);at(foe.s+1.9*go,foe.offset+.5*Math.sin(rubbing*6.1),1.18-.35*k,spot);big.rubber(spot,.55+.10*go,-app.at(foe.s).a+.4*side0,side0*.48)
      if(k>0&&k<1&&world>0)bits.throw(spot,3,2.2,[0,0,0])
      if(rubbing>2.35){big.hide();if(foe.here){foe.hide();tale.shadow.value=0;lead-=1.6}}
      if(rubbing>2.7&&!erased){erased=true;rubbing=0;mood='guard';age=0;pulse.value=Math.min(99,pulse.value+12)}
      return
    }
    const most=3.95,after=dive?.who==='you'?-13:dive?.who==='him'&&dive.t>1.6?-16:0
    const wish=shot?.name==='shadow'?22-12*clamp(shot.age/2.7,0,1):shot?.name==='that'?-.6+.8*Math.sin(t*1.3):after||(racing?1.4+3.4*Math.sin((me.s-RACE.from)/104):4.5)
    const {lane,tight}=wheel.lane(foe,me,{home:2.8,wide:foe.wide+mine.wide,most}),apart=foe.s-me.s,aimed=tight?(apart>-1?Math.max(wish,8.5):-9):wish
    wheel.drive(foe,world,{speed:Math.max(0,me.speed+clamp((aimed-apart)*.62,-9,tight?14:10)),lane,curve:app.at(foe.s).k})
    const body={...me},was=body.lateral,across=body.offset
    wheel.apart(foe,body,mine.shape,world,most)
    if(world>0&&(body.lateral!==was||body.offset!==across)){app.kick(0,clamp(body.lateral-was+(body.offset-across)*8,-3,3));leaning=.6}
    // Whatever is still shared after that, they give up: your car is where the physics says it is.
    wheel.apart(foe,{...me},mine.shape,0,6)
    // Nobody is pushed off the paper.
    if(Math.abs(foe.offset)>4.6)foe.offset=mix(foe.offset,Math.sign(foe.offset)*4.6,1-Math.exp(-world*7))
    if(scribble){scribble+=world;tale.rubbed.value=1-smooth(.05,1.5,scribble);if(scribble<1.5)fx.pencil(1,2.4,2500);else if(scribble>1.6)scribble=0}
  }

  // ---- the dragon
  const pose={back:new T.Vector3(),stir:1,beat:1,fold:1,gape:undefined,look:1,nod:0,open:1}
  function dragon(){
    dark.set(app,me.s,0,1,1,0)
    if(mood==='off')return
    age+=world
    const r=app.at(me.s)
    if(mood==='sleep'||mood==='rise'){
      // Folded up beside the road, with one eye open.
      const u=age-1.7,k=smooth(0,2.1,u),q=app.at(LAIR)
      if(mood==='sleep'&&u>0){mood='rise';fx.roar(1,.2);quake=.5}
      pose.back.set(Math.sin(q.a)*.92+Math.cos(q.a)*side0*.4,.02,-Math.cos(q.a)*.92+Math.sin(q.a)*side0*.4).normalize()
      want.copy(lair);want.y+=7.5*k;want.x-=Math.cos(q.a)*side0*5*k;want.z-=Math.sin(q.a)*side0*5*k
      Object.assign(pose,{stir:.04+.7*k,beat:.55,fold:.04+.96*k,gape:.55*smooth(.05,.35,u)*(1-smooth(1.3,1.9,u))+.03,look:0,nod:.42-.66*k,open:.06+.94*smooth(.55,.95,age)})
      beast.chase(want,t,pose)
      if(age>1.7+2.5){mood='hunt';age=0;beast.forget();nose.set(-15,0,6);if(!racing){cut('that');say('that');fx.roar(.8,-.3)}}
      return
    }
    // Everywhere else it follows your own road, so it keeps its place in the picture at any speed.
    let a=25+2.6*Math.sin(t*.7),x=3.4*Math.sin(t*.55),h=12.4+1.1*Math.sin(t*1.3),fast=2.2,gape,nod=.05,fold=.62,lookAt=1
    if(shot?.name==='that'){
      // Behind you both, its head swinging from one to the other.
      const swing=Math.sin(clamp(shot.age/shot.time,0,1)*9.4);a=-11.5+1.5*smooth(0,1,shot.age);x=(me.offset+foe.offset)/2+1.1*swing;h=5.0;fast=9;gape=.10+.55*smooth(2.2,2.7,shot.age);nod=.30;lookAt=0;pose.sway=swing
      if(shot.age>2.3&&!done.said){done.said=true;fx.roar(1,.1)}
    }else if(dive){
      dive.t+=world
      const who=dive.who==='you'||!foe.here?me:foe,u=dive.t
      if(u<.95)dive.lane+=(clamp(who.offset,-3.1,3.1)-dive.lane)*(1-Math.exp(-world*6))
      // Snapping at you it strikes just ahead of the car and is up again at once: the picture must never end up inside its neck.
      const at_you=dive.who==='you',down=smooth(1.35,1.68,u)*(1-(at_you?smooth(1.70,2.02,u):smooth(1.86,2.5,u))),lean=smooth(0,.9,u)*(1-smooth(1.9,2.5,u)),place=who===foe?foe.s-me.s:0
      a=mix(a,place+(at_you?8.5+5*smooth(1.70,2.0,u):4.5-1.6*down),lean);x=mix(x,dive.lane,lean);h=mix(mix(h,at_you?11:9.5,lean),at_you?5.2:4.15,down);fast=6+12*down;gape=.10+.85*smooth(.5,1.3,u)*(1-smooth(1.66,1.76,u));nod=mix(.05,-.30,lean)+.12*down;lookAt=1-lean
      dark.set(app,me.s+place+9.5,dive.lane,1.9-.5*smooth(.4,1.6,u),4.4-1.2*smooth(.4,1.6,u),.80*smooth(.1,1.2,u)*(1-smooth(1.8,2.3,u)))
      if(!dive.roar&&u>.35){dive.roar=true;fx.roar(.75,dive.lane/5);if(dive.who==='you')ask(steer(),'Get out of its way',1.4)}
      if(!dive.bit&&u>1.68){
        dive.bit=true;fx.bite();quake=Math.max(quake,.5);bits.throw(at(me.s+place+9,dive.lane,.1,spot),26,1.6,[0,0,0])
        if(dive.who==='you'){
          if(Math.abs(me.offset-dive.lane)<1.6){dive.hit=true;quake=1;pulse.hit(4.5);app.kick(-.32*me.speed,(me.offset>=dive.lane?1:-1)*1.6);lead+=.3;fx.crinkle(.6,.4)}
          else{pulse.value=Math.min(99,pulse.value+9);lead-=.3}
        }else{foe.speed*=.55;tale.rubbed.value=.30;scribble=.9}
      }
      if(u>2.6)dive=null
    }else if(mood==='guard'){
      // One of you is gone, so it can see which one you are. It comes down beside you, and looks.
      const k=smooth(0,1.4,age),off=smooth(4.6,7,age),s=-side0;a=mix(25,3.5,k)+20*off;x=mix(0,side0*6.4,k);h=mix(12.4,3.9,k)+50*off*off;fast=3;gape=.04;nod=.02;lookAt=0;fold=.5;pose.sway=-s*.0
      if(age>8){mood='off';beast.forget();return}
    }
    const e=1-Math.exp(-world*fast);nose.x+=(a-nose.x)*e;nose.y+=(x-nose.y)*e;nose.z+=(h-nose.z)*e
    at(clamp(me.s+nose.x,1,3898),nose.y,nose.z,want);pose.back.set(-Math.sin(r.a),.03,Math.cos(r.a))
    Object.assign(pose,{stir:dive||shot?.name==='that'?.35:.8,beat:1,fold,gape,look:lookAt,nod,open:1})
    beast.chase(want,t,pose)
    if(shot?.name==='that')beast.head.rotateY(-.42*(pose.sway||0))
    if(mood==='guard')beast.head.rotateY(side0*.95*smooth(.5,1.6,age)*(1-smooth(4.2,5.4,age)))
    const flap=Math.floor((t*6.2+1.6)/6.2832);if(flap!==lastBeat&&world>0){lastBeat=flap;fx.flap(.16+.12*smooth(14,5,nose.z),clamp(nose.y/7,-1,1))}
  }

  function flatline(){
    if(state!=='drive')return
    state='flat';clock=0;flats++;silence();shot=null;ui.ask();prompt=null;ui.mode('flat');sound.flat(2.4);say('tonight')
  }
  function finish(){
    state='end';api.rate=0;silence();ui.ask()
    const now=+(lead).toFixed(1),beat=Math.round(46+pulse.mean*1.12)
    try{localStorage.setItem(key,JSON.stringify({chapter:4,lead:now,won:true,pulse:Math.round(pulse.mean),car:new URLSearchParams(location.search).get('vehicle')||undefined}))}catch{}
    ui.cover(1,'#f3ece0');ui.mode('pale')
    ui.end((now<=0?'You are '+(-now).toFixed(1)+' seconds ahead of Vijay.':'Vijay is '+now.toFixed(1)+' seconds ahead of you.')+' Your heart averaged '+beat+' beats a minute.',to=>{
      const car=new URL(location.href).searchParams.get('vehicle')||'porsche'
      if(to==='next'){location.assign(storyAddress(5,car,import.meta.env,now));return}
      if(to==='home'){const url=new URL(import.meta.env.VITE_GARAGE_URL||'http://127.0.0.1:5271/',location.href);url.searchParams.set('chapter','4');url.searchParams.set('vehicle',car);location.assign(url);return}
      const url=new URL(location.href)
      if(to==='free'){url.searchParams.delete('story');url.searchParams.delete('lead')}
      if(to==='again'){ui.root.querySelector('.end').classList.remove('on');lead=carried();opening();return}
      location.assign(url)
    })
  }

  const api={rate:0,get begun(){return begun},get over(){return state==='end'},get state(){return state},get page(){return page},get pulse(){return pulse},get shot(){return shot?.name},get mood(){return mood},get dive(){return dive},get ends(){return ends},get lead(){return lead},tip:()=>tip,foe,beast,
    get at(){return {...me}},
    /** The camera is in the driver's seat for this one. */
    get seat(){return !!shot?.seat},get wide(){return !!api.still||state==='away'||!!shot&&!shot.seat},get outside(){return !!shot&&!shot.seat||state==='away'},
    /** How much of your car there is to throw a shadow. */
    get body(){return state==='sketch'?smooth(.3,1,tale.sketch.value.y):state==='edge'?1-smooth(EDGE-1,EDGE+2,me.s):1},
    open(){opening()},
    jump(s){opening(s)},
    /** live is this world's own input: gas forwards, turn to the left. */
    input(live,dt){
      if(state==='card'||state==='end'||state==='away')return {...live,gas:.4,turn:hold(0),slide:false}
      app.look()
      const v=me.speed,most=limit(me.s),out={...live}
      if(state==='flat')return {...live,gas:-.3,turn:hold(0),slide:false}
      const auto=state==='sketch'||state==='edge'||!!shot
      const pick=auto?0:clamp(-live.turn,-1,1)
      if(auto&&shot?.name!=='rub')aimX=mix(aimX,state==='sketch'?0:foe.here?clamp(me.offset,-3,3)||2:0,1-Math.exp(-dt*2))
      // The keys move the line you are holding across the road; the hands on the wheel do the rest.
      aimX=clamp(aimX+pick*dt*(6.4+.05*v),-3.95,3.95);if(!auto&&Math.abs(me.offset-aimX)>2.6)aimX=me.offset+Math.sign(aimX-me.offset)*2.6
      if(live.slide&&!auto)out.slide=true;else out.turn=hold(aimX)
      const over=v-most
      if(state==='drive')steady(auto?null:live)
      if(auto)out.gas=clamp(-over*.35+.12,-.5,1),out.slide=false
      else if(live.gas>0)out.gas=over>1.5?clamp(-(over-1.5)*.10,-.7,0):live.gas*clamp(-over*.4+.25,0,1)
      return out
    },
    update(moved,dt){
      if(app.bus.fx)app.bus.fx.gain.value=app.muted?0:1
      world=moved;clock+=dt;t+=world
      if(api.still){api.rate=0;return}
      if(state==='card'||state==='end')return
      app.look();speak(dt)
      if(shot){shot.age+=dt;if(shot.age>=shot.time&&state!=='sketch'&&(state!=='edge'||shot.then))uncut()}
      if(prompt&&(prompt.left-=dt)<=0){prompt=null;ui.ask()}
      quake=Math.max(0,quake-dt*1.6);slow=Math.max(0,slow-world);if(hush)hush+=dt
      if(state==='sketch'){sketch(dt);sound.beat(pulse.bpm,0,smooth(4,8,clock))}
      if(state==='away'){room(dt);sound.beat(pulse.bpm,0,1-smooth(0,.6,clock));ui.pulse(dt,pulse.bpm,pulse.value);bits.update(world);return}
      if(state==='drive'){
        api.rate=1
        while(beats.length&&me.s>=beats[0].at){const b=beats.shift();if(b.do)acts[b.do]();if(b.say)say(b.say);if(state!=='drive')break}
        if(state==='drive'){
          DIVES.forEach((d,i)=>{if(!done[i]&&mood==='hunt'&&!shot&&!dive&&me.s>=d.at){done[i]=true;dive={who:d.who,t:0,lane:d.who==='you'?me.offset:foe.offset}}})
          pulse.step(world,{speed:me.speed,limit:limit(me.s),sliding:false});if(racing&&foe.here&&me.speed>25)pulse.value=Math.min(99,pulse.value+world*1.5)
          sound.beat(pulse.bpm,hush?0:clamp(page==='run'?.20:racing?(mood==='guard'?.20:.74):page==='stub'?.05:.36,0,.86),1)
          sound.chase(foe.here&&!erased&&!rubbing?{id:document.body.dataset.vehicle,gap:foe.s-me.s,across:foe.offset-me.offset,speed:foe.speed,closing:(foe.speed-me.speed)*Math.sign(me.s-foe.s),load:clamp(.5+(foe.speed-me.speed)*.1,.25,1)}:null)
          if(pulse.flat)flatline()
        }
        // When she has gone there is only the car, and then less of that.
        if(hush)sound.outside(mix(1,.34,smooth(0,1.2,hush)),.3)
      }
      run();rivals();dragon();bits.update(world);stains()
      if(state==='sketch'||state==='drive'||state==='edge')ui.pulse(dt,pulse.bpm,pulse.value)
      if(state==='edge'){
        api.rate=shot?.name==='edge'?mix(1,.55,smooth(0,.35,clock)):1
        sound.beat(pulse.bpm,0,1);sound.outside(mix(.34,.10,smooth(0,3,clock)),.4)
        const k=smooth(5.0,6.4,clock);ui.cover(k,'#f3ece0');if(k>.5)ui.mode('pale')
        if(clock>6.5&&!line&&!queue.length)finish()
      }else if(state==='flat'){
        api.rate=Math.max(0,1-clock*.9);ui.pulse(dt,0,0,false);sound.chase(null)
        if(clock>2.5)ui.cover(smooth(2.5,2.9,clock),'#f4f1ea')
        if(clock>3.1){const back=checkpoint(me.s);pulse.value=60;opening(back);if(flats===1)say('again')}
      }
    },
    /** Every picture, once the world's own camera is in place. True when the story has the camera. */
    view(cam,seated){
      if(api.still){const {s,high,fov,up=9}=api.still,r=app.at(s);at(s,0,high,eye);tmp.set(Math.sin(r.a),0,-Math.cos(r.a));m.lookAt(eye,at(s,0,0,aim),tmp);cam.position.copy(eye);cam.quaternion.setFromRotationMatrix(m);cam.fov=fov;tale.whole.value=1;big.hide();plane(tale.front.value,s+up,1);sky.set(false);return true}
      const car=app.car
      if(car!==measured){measured=car;mine=outline(car.body);hubs()}
      const running=state==='sketch'||page==='run'||page==='stub'
      plane(tale.front.value,running?tip.s:3800,running?1:0)
      if(page==='stub'||state==='edge'||state==='end')plane(tale.brink.value,EDGE,1)
      drawn.visible=me.s<620;drawn.geometry.setDrawRange(0,shot?.name==='line'?drawn.userData.first:Infinity)
      for(const o of wool)o.visible=seated
      if(foe.here){foe.pose(world);tale.other.value.copy(foe.root.matrixWorld).invert()}
      if(state==='away'){if(clock<PULL||!track)top(clamp(clock/PULL,0,1));return true}
      if(shot?.seat){cam.rotateX(-.17*smooth(0,.5,shot.age)*smooth(shot.time,shot.time-.6,shot.age));cam.fov-=9*smooth(0,.5,shot.age)*smooth(shot.time,shot.time-.6,shot.age)}
      if(!shot?.put){
        if(quake>0&&!calm.matches){const k=quake*quake;cam.position.y+=Math.sin(clock*71)*k*.09;cam.rotateZ(Math.sin(clock*47)*k*.012)}
        // Someone just behind you would drive through the camera: it climbs over them.
        if(foe.here&&!shot&&app.view<=1&&state==='drive'){const back=me.s-foe.s,by=smooth(4.5,2.4,Math.abs(foe.offset-me.offset)),lift=by*smooth(.8,3.4,back)*smooth(16,11,back);if(lift>0){cam.position.y+=lift*2.3;cam.rotateX(-lift*.115)}}
        // A little higher while there is something above you worth seeing.
        if(mood==='hunt'&&!shot&&app.view<=1){cam.position.y+=.35;cam.rotateX(.075);cam.fov+=7}
        return false
      }
      cam.fov=shot.put(clamp(shot.age/shot.time,0,1))+(cam.aspect<1?14:0);cam.position.copy(eye);cam.up.copy(DOWN);cam.lookAt(aim);cam.near=.12
      if(quake>0&&!calm.matches){const k=quake*quake;cam.position.y+=Math.sin(clock*71)*k*.06}
      return true
    },
    /** While the loading screen is up everything that turns up later is drawn once, so nothing stalls when it does. */
    warm(show){
      if(show){
        me.s=1430;foe.show(1436,2.6,0);foe.pose(0);big.grip(at(1440,-2,.1),.5,0,-.4);small.grip(at(1432,-3,.5),.5,0,-.4);sky.set(true,at(1440,0,0),20,20);dark.set(app,1438,0,2,4,.5);bits.throw(at(1437,0,1),9);bits.update(.01)
        beast.chase(at(1455,0,9),1,{back:new T.Vector3(-Math.sin(app.at(1455).a),0,Math.cos(app.at(1455).a))});for(const h of [...halves,...rubs])h.mesh.visible=true;tale.shadow.value=1
      }else{foe.hide();big.hide();small.hide();sky.set(false);dark.set(app,1438,0,1,1,0);beast.forget();for(const h of [...halves,...rubs])h.mesh.visible=false;tale.shadow.value=0;bits.mesh.visible=false}
    }
  }
  /** The turn of the wheel that brings the car to x metres right of the middle. */
  function hold(x){
    const car=app.drive.car,v=Math.max(0,car.speed),ahead=clamp(4+v*.34,5,34),p=app.road(clamp(me.s+ahead,1,3898),x),dx=p.x-car.pose.p.x,dz=p.z-car.pose.p.z
    let err=Math.atan2(dx,dz)-car.yaw;err=Math.atan2(Math.sin(err),Math.cos(err))
    const angle=clamp(Math.atan2(5.32*Math.sin(err),Math.max(1,Math.hypot(dx,dz)))*1.13,-.5,.5),full=clamp(.54/(1+.0025*v*v),.004,.54)
    return clamp(angle/full,-4,4)||1e-6
  }
  /** Where your wheels are, so that they can be drawn first; and the mittens on the rim. */
  function hubs(){
    const car=app.car,found=[];car.root.updateWorldMatrix(true,true)
    for(const id of ['FL','FR','RL','RR']){const w=car.root.getObjectByName('Wheel'+id);if(w){w.getWorldPosition(tmp);found.push(car.root.worldToLocal(tmp.clone()))}}
    const h=found.length===4?found:[[.8,-.40,1.33],[-.8,-.40,1.33],[.8,-.40,-1.33],[-.8,-.40,-1.33]].map(p=>new T.Vector3(...p))
    h.sort((a,b)=>(b.z-a.z)*4+(b.x-a.x));h.forEach((p,i)=>tale.hub.value[i].copy(p))
    const rim=car.root.getObjectByName('DriverCabin')?.children[1]?.children[0]
    if(rim)for(const o of wool){rim.add(o);o.position.set(o.userData.side*.176,.022,.014);o.rotation.set(0,0,-o.userData.side*.10)}
  }
  // No key to ask for: this world's own first screen has already had one.
  void [side0,hurry]
  if(new URLSearchParams(location.search).has('probe')){
    globalThis.__story=api
    // How deep the two bodies are inside each other, in metres. Always 0 if the solid check does its work.
    api.touching=()=>foe.here&&foe.root.visible?overlap(lay(mine.shape,{d:me.s,l:me.offset,yaw:me.yaw}),lay(foe.shape,{d:foe.s,l:foe.offset,yaw:foe.yaw}))?.depth??0:0
    api.mine=()=>mine
  }
  return api
}
