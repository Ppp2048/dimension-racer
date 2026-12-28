import * as T from 'three'
import {TICK} from '../drive.js'
import {clamp,curve,grade,heading,roadPoint,smooth} from '../route.js'
import {ids,profile} from '../../series/dynamics.js'
import {burst} from '../../series/tour.js'
import {phoneLink} from '../../series/phone.js'
import {storyAddress} from '../../series/worlds.js'
import {DAY,NIGHT,checkpoint,day,lines,names,night} from './lines.js'
import {Pulse,gain} from '../../series/story/pulse.js'
import {radio,takes} from '../../series/story/radio.js'
import {screen} from '../../series/story/screen.js'
import {foldable} from './bend.js'
import {calmly} from './calm.js'
import {doorway,glare,litter,lorry,pencils,shadowCar,sparks,crumbs,mist} from './cast.js'
import {lay,overlap} from '../../series/story/solid.js'
import {Body,Hit,plain,plan,SLAM} from './collision.js'

// voices/ holds the acted takes; voices/read plainer ones, for any line voices/ does not have.
const clips=takes(import.meta.glob('./voices/read/*.mp3',{query:'?url',import:'default',eager:true}),
  import.meta.glob('./voices/*.{mp3,m4a,wav,ogg}',{query:'?url',import:'default',eager:true}))
// Chapter one. It rides on top of the ordinary Alpine drive: the same road, car
// and physics, with its own weather, camera cuts, voices and rival.
const home=()=>new URL(import.meta.env.VITE_GARAGE_URL||'http://127.0.0.1:5271/',location.href)
export async function chapter(app){
  const game=app.game,s=app.state,p=app.prefs,u=game.u
  const ui=screen({names,chapter:1,title:'You’re late',next:'Someone is waiting on the next road. She has never lost.',buttons:[['next','Chapter two'],['again','Drive it again'],['free','Free drive'],['home','Garage']]}),sound=radio(app,{lines,clips,storm:true})
  ui.cover(1);ui.mode('dark');document.body.classList.add('sp-story')
  const rival=await shadowCar(game,document.body.dataset.vehicle),truck=lorry(game),tin=pencils(game),grind=sparks(game),glass=crumbs(game),fog=mist(game),lamps=glare(game),land=foldable(game),reflections=calmly(game),door=doorway(game,DAY.exit),leaves=litter(game)

  // Weather, music and the like belong to the scene. The player's own choices are what gets saved.
  const own={sky:p.sky,weather:p.weather,traffic:p.traffic,cinematic:p.cinematic,fps:p.fps},save=app.save
  app.save=()=>{const now={};for(const k in own){now[k]=p[k];p[k]=own[k]}save.call(app);Object.assign(p,now)}
  app.audio.musicPlay=function(){for(const {el} of this.decks||[])if(!el.paused)el.pause()}

  // Nothing driven here counts as free-drive progress.
  if(app.journey)app.journey.staging=true

  // A heavy old car cannot take a wet bend like a race car; the night asks less of it.
  const key=document.body.dataset.vehicle,body=ids.includes(key)?profile(key):null,hold=body?Math.min(1,body.grip*body.steer/1.17):1
  let state='card',pulse=new Pulse(),beats=[],clock=0,shot=null,line=null,queue=[],gap=0,lead=3,flats=0,dark=0,flash=0
  let edge=-1,closing=false,ahead1=false,won=false,prompt=null,after=null,began=false,view=p.camera,nullAt=0,side=-1,stuck=0,step=0,wreck=[0,0,0],shove=0,swerve=0,racing=false,warm=0,spin=-1,block=NIGHT.lorry,hit=null,spun=null,puff=0
  const bolt={at:0,seed:1,left:0},shock=new T.Vector4(0,0,0,0),jolt=new T.Vector3(),calm=matchMedia('(prefers-reduced-motion: reduce)')
  const api={rate:0,get state(){return state},get pulse(){return pulse},rival,jump,get edge(){return edge}}

  // ---- the sky over the story
  const light=game.rig.update.bind(game.rig),deep=new T.Vector3(),strike=new T.Vector3(.86,.93,1.12)
  game.rig.update=(d,t)=>{
    light(d,t)
    if(dark>0){
      u.rainCloud.value=T.MathUtils.lerp(u.rainCloud.value,1,dark)
      u.keyLight.value.multiplyScalar(1-dark).addScaledVector(strike,flash*.55)
      u.bounce.value.lerp(deep.set(.160,.192,.262),dark).addScaledVector(strike,flash*.40)
      u.mist.value.lerp(deep.set(.070,.086,.122),dark).addScaledVector(strike,flash*.30)
    }
    lamps.show(dark>0&&!!shot?.put)
    lanterns(s.d+(shot?.back?-26:26))
    const lens=shot?.put?1:shot?.seat?0:.55
    u.night.value.set(dark,flash,truck.root.visible?truck.moving?.3:truck.lit:0,dark*lens)
    u.dawn.value=1-dark;u.ground.value=game.car.position.y;leaves.show(edge>0&&!dark)
    u.shock.value.copy(shock)
    u.bolt.value.set(bolt.at,bolt.seed,bolt.left>0?(bolt.left>.10?1:.45):0,0)
    u.hazardPos.value.copy(truck.root.position).y+=1.5
    u.beamTilt.value=grade(s.d)-.012-(s.pitch||0)*.6
    // A cold rim, so a black car can still be read against a black night.
    rival.cold.set(.10+.16*dark+flash*.28,.12+.20*dark+flash*.31,.17+.30*dark+flash*.38)
    const e=u.offEdge.value
    if(edge<0)e.set(0,0,0,0)
    else{
      const at=roadPoint(edge,0),a=heading(edge)*.35
      e.set(Math.sin(a),-Math.cos(a),0,land.up?2:1);e.z=at.x*e.x+at.z*e.y
    }
  }

  // The lake bridge has a lantern every thirty-six metres on each side, staggered. The six nearest the
  // middle of the picture light the road and both cars; the farthest of them fades before it is dropped.
  const spot=new T.Vector3()
  function lanterns(mid){
    const list=u.posts.value
    if(!dark||mid<14040||mid>14540){for(const p of list)p.w=0;return}
    const near=[]
    for(let i=0;i<20;i++){const d=14120+i*18;if(d<14452)near.push([Math.abs(d-mid),d,i%2?1:-1])}
    near.sort((a,b)=>a[0]-b[0])
    const edge=near[6]?.[0]??999
    for(let i=0;i<6;i++){
      const [far,d,s_]=near[i];roadPoint(d,s_*5.45,4.35,spot)
      list[i].set(spot.x,spot.y,spot.z,dark*Math.max(.001,smooth(edge,edge-9,far)*smooth(120,80,far)))
    }
  }

  // ---- cameras. A shot is a hard cut that lasts for its own time, never the road's.
  const eye=new T.Vector3(),aim=new T.Vector3(),ahead=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(0,1,0),frame=new T.Matrix4()
  const from=(car,r,h,f)=>eye.copy(car).addScaledVector(right,r).addScaledVector(up,h).addScaledVector(ahead,f)
  const look=(cam,x,y,z,fov)=>{frame.lookAt(eye,aim.set(x,y,z),up);cam.position.copy(eye);cam.quaternion.setFromRotationMatrix(frame);cam.fov=fov}
  const shots={
    // A long lens down the road behind you. Lightning, and something is standing in it that was not there before.
    reveal:{time:2.6,back:true,sharp:cam=>[cam.position.distanceTo(rival.root.position),.034],put(cam,car,k){
      const o=s.l>0?-1:1,q=rival.point(.62);from(car,o*(1.75+.25*k),.72+.05*k,.9)
      look(cam,q.x*.86+car.x*.14,q.y-.02,q.z*.86+car.z*.14,31-5*k)}},
    // Close along the wet flank, nose to empty seat, the whole car at last. From the verge: your own car is on the other side.
    hero:{time:3.2,back:true,sharp:cam=>[Math.max(1.6,cam.position.distanceTo(rival.root.position)-1.3),.026],put(cam,car,k){
      const q=rival.root.position,a=heading(rival.d),fx=Math.sin(a),fz=-Math.cos(a),o=rival.l>0?1:-1,e=k*k*(3-2*k),f=5.2-4.2*e,r=clamp(rival.l+o*(2.35+.5*e),-4.3,4.3)-rival.l,t=1.7-1.5*e
      eye.set(q.x+fx*f-fz*r,q.y+.62+.42*e,q.z+fz*f+fx*r)
      look(cam,q.x+fx*t,q.y+.56+.12*e,q.z+fz*t,43)}},
    // Two noses, side by side, coming straight at you.
    noses:{time:2.1,back:true,sharp:cam=>[Math.max(2,cam.position.distanceTo(rival.root.position)-2),.034],put(cam,car,k){
      const q=rival.root.position;eye.set((car.x+q.x)/2,car.y+.42+.10*k,(car.z+q.z)/2).addScaledVector(ahead,7.2-1.3*k).addScaledVector(right,-side*(.9-1.5*k))
      look(cam,(car.x+q.x)/2,car.y+.62,(car.z+q.z)/2,42)}},
    // And from behind, both of them running down the bridge into the storm.
    tails:{time:2.2,put(cam,car,k){
      const q=rival.root.position;eye.set((car.x+q.x)/2,car.y+.80+.35*k,(car.z+q.z)/2).addScaledVector(ahead,-7.4-.8*k).addScaledVector(right,side*(1.1-1.8*k))
      look(cam,(car.x+q.x)/2+ahead.x*7,car.y+.85,(car.z+q.z)/2+ahead.z*7,48)}},
    cabin:{seat:true},
    look:{time:3.4,back:true,put(cam,car,k){from(car,-1.35-s.l+k*.5,1.5+k*1.5,7+k*2.6);look(cam,car.x-ahead.x*30,car.y+2.2+k*1.6,car.z-ahead.z*30,56)}},
    // Low beside the lorry, with the car coming sideways out of the rain.
    lorry:{time:4,back:true,sharp:()=>[8.5,.03],put(cam){
      const p=roadPoint(block-9.4,3.15),q=roadPoint(block-2.9,-.1),k=Math.exp(-Math.max(0,struckFor)*7)*(struckFor>=0?1:0)
      eye.copy(p);eye.y+=.82+Math.sin(clock*83)*.035*k;look(cam,q.x,q.y+.95+Math.sin(clock*71)*.05*k,q.z,50)}},
    // From Vijay's side, low, watching the gap between the two cars close.
    strike:{time:9,back:true,sharp:cam=>[Math.max(2,cam.position.distanceTo(rival.root.position)-1.2),.022],put(cam,car,k){const q=rival.root.position,g=hit?smooth(.05,.6,hit.t-hit.first):0,e=.62-.2*g;from(car,side*(3.5-1.25*g),.62+.16*g,3.5+2.9*g);look(cam,car.x*(1-e)+q.x*e,car.y+.5,car.z*(1-e)+q.z*e,46)}},
    level:{time:2.8,back:true,put(cam,car,k){from(car,-3.35-s.l+k*.3,.95,5.2+k*1.3);const q=rival.point(.62);look(cam,q.x*.7+car.x*.3,q.y,q.z*.7+car.z*.3,44)}},
    // Up over the road first, and only then out over the lake: pavilions and towers stand on the shore.
    fold:{time:7.4,back:true,put(cam,car,k){const e=k*k*(3-2*k),out=smooth(.40,1,k);from(car,-2.4-out*29,2.2+smooth(0,.72,k)*19,15+e*10);look(cam,car.x-ahead.x*(26+e*20),car.y+4+e*17,car.z-ahead.z*(26+e*20),58)}}
  }
  function cut(name,seconds=shots[name].time){
    shot={name,...shots[name],length:seconds,age:0}
    game.camIndex=shot.seat?4:0;game.force=true
    ui.mode('shot')
  }
  function uncut(){
    if(!shot)return
    const left=shot.name
    shot=null;game.camIndex=p.camera;game.force=true
    if(left==='look')edge=s.d-48
    land.flat();if(state==='drive'||state==='opening')ui.mode('drive')
  }
  game.director={apply(cam,{car}){
    if(u.focus)u.focus.value.y=0
    // Vijay first, then the camera that follows. The other way round it aims at where the car was a frame
    // ago, and every frame that takes a little longer throws the car across the picture.
    if(rival.here)rival.pose()
    ahead.set(Math.sin(heading(s.d)),0,-Math.cos(heading(s.d)));right.crossVectors(ahead,up)
    if(shot?.put){
      shot.put(cam,car,clamp(shot.age/shot.length,0,1))
      // Focus on whatever the shot is about: x is one over its distance, y how open the lens is, z the largest disc.
      const [far,open]=shot.sharp?shot.sharp(cam):[0,0]
      if(u.focus)u.focus.value.set(far?1/far:0,far?open:0,.011,0)
      // The road behind is only drawn for a camera that looks at it.
      if(shot.back)game.incident=true
    }
    else if(rival.here&&game.camIndex<2&&!app.menu.page){
      // Someone on your bumper would drive through a camera that sits there. It climbs over
      // them first, then drops back, so both cars are always whole in the picture.
      const gap=s.d-rival.d,near=smooth(.6,3.4,gap),lift=smooth(17,11.5,gap)*near,back=smooth(12.5,7,gap)*near
      if(lift>0){
        cam.position.addScaledVector(up,lift*2.1).addScaledVector(ahead,-back*7.2)
        cam.rotateX(-(lift*.075+back*.045))
      }
    }
    if(state==='hit'&&shot?.seat&&!calm.matches){
      // Your head keeps going when the car stops, and comes back slower.
      const t=clock-CUT,throwing=Math.exp(-t*2.6)*Math.sin(Math.min(1,t/.11)*Math.PI/2),rattle=Math.exp(-t*5)*.02
      cam.position.addScaledVector(ahead,throwing*.17).addScaledVector(up,-throwing*.05+Math.sin(t*61)*rattle).addScaledVector(right,Math.sin(t*47+1)*rattle)
      cam.rotateX(-throwing*.10-.05*smooth(.8,2.6,t));cam.rotateZ(throwing*.11+.09*smooth(.5,2.8,t)+Math.sin(t*53)*rattle*.7)
    }
    if(shove>0&&!calm.matches){
      const k=shove*shove,t=clock
      cam.position.addScaledVector(up,Math.sin(t*71)*k*.045).addScaledVector(right,Math.sin(t*53+2)*k*.06)
      cam.rotateZ(Math.sin(t*47)*k*.022);cam.rotateX(Math.sin(t*59+1)*k*.014)
    }
    tin.root.visible=(state==='skid'||state==='hit')&&!shot?.put
    glass.mesh.visible=state==='hit'&&!!shot?.seat
    glass.step(api.rate*lastDt,cam,.55+flash,truck.lit*.8)
    tin.step((state==='hit'?Math.max(.12,api.rate):api.rate)*lastDt,cam,flash)
  }}
  let lastDt=0
  // The road moves in whole steps of the game's clock and a frame falls between two of them.
  // Everything is placed and drawn at the frame's own moment, or cars shake against each other,
  // worst of all in slow motion.
  const between=()=>hit?0:clamp(app.step,0,TICK)*(s.vel*Math.cos(s.yaw)-s.sideVel*Math.sin(s.yaw))
  const draw=game.draw
  game.draw=function(...a){
    const t=clamp(app.step,0,TICK),was={d:s.d,l:s.l,yaw:s.yaw,time:s.time}
    s.d+=between();if(!hit){s.l+=s.lat*t;s.yaw+=s.rot*t}
    // The shutter reads the clock too: a frame with no step in it would lose its blur and flicker.
    if(a[0]===s){s.time+=t;a[1]=s.time}
    try{return picture(...a)}finally{Object.assign(s,was)}
  }
  let drawn=performance.now()
  function picture(...a){
    const now=performance.now()
    reflections.follow(dark<1,(now-drawn)/1000,game.force);drawn=now
    return draw.apply(game,a)
  }

  // ---- voices
  function say(id){queue.push(id)}
  function speak(dt){
    if(line){line.left-=dt;if(line.left<=0){line=null;gap=.22;ui.quiet()}}
    else if((gap-=dt)<=0&&queue.length){
      const id=queue.shift(),[who,text]=lines[id]
      line={id,left:Math.max(sound.say(id),1.1+text.length*.034)+.35};ui.say(who,text)
    }
  }
  function silence(){queue=[];line=null;ui.quiet();sound.hush()}

  // ---- the drive
  function place(d,speed,weather,sky){
    p.weather=weather;p.sky=sky;p.traffic=false;p.cinematic=false
    app.applyPrefs();s.mode='drive';s.reset(d)
    Object.assign(s,{l:1.75,started:true,vel:speed})
    s.rpm=clamp(s.setRatio(true),955,s.maxRPM)
    game.trails.reset();game.leaves.reset();game.crashes.reset();game.cockpit.repair?.()
    game.force=true;app.step=0
  }
  const bend=d=>{ // the fastest this car should be going here, for what is coming
    const grip=state==='opening'?6.8*hold:9.6
    let v=78
    for(let i=0;i<150;i+=6){const k=Math.abs(curve(d+i));if(k>.0012)v=Math.min(v,Math.sqrt(grip/k+2*7.2*Math.max(0,i-10)))}
    return v
  }
  api.input=input=>{
    if(state==='card'){if(input.throttle>.3||input.brake>.3)start();return input}
    if(state==='skid'||state==='hit')return {...input,throttle:0,brake:1,hand:0,turn:0}
    if(state==='strike')return {...input,throttle:.5,brake:0,hand:0,turn:steerTo(-side*.95)}
    if(state==='light'||state==='end'){const over=s.vel-bend(s.d);return {...input,throttle:over>-2?0:.6,brake:clamp(over*.2,0,.7),hand:0,turn:steerTo(1.2)}}
    const limit=bend(s.d),over=s.vel-limit,sliding=input.hand>.1
    const out={...input}
    // Story mode brakes for bends the driver has not seen coming, and keeps a loose hand on the wheel.
    if(over>0&&!sliding){out.throttle*=1-clamp(over*.35,0,1);out.brake=Math.max(out.brake,clamp((over-1)*.16,0,.7))}
    if(!sliding){
      const help=shot?1:Math.abs(input.turn)>.05?.22:.62
      const free=state==='opening'?1.5:2.4
      out.turn=clamp(input.turn*(shot?0:1)+steerTo(shot?(s.l<0?-1.2:1.2):clamp(s.l,-free,free))*help,-1,1)
      // At night the car is caught before it runs wide: held into the bend, and slowed if it still drifts.
      if(state==='opening'){
        const wide=Math.sign(s.l)*s.lat
        out.turn=clamp(out.turn-s.lat*.16,-1,1)
        if(wide>1.2&&Math.abs(s.l)>1.4)out.throttle*=1-Math.min(.8,(wide-1.2)*.5)
      }
    }
    // She said ten minutes. Lifting off slows the car, but it never stops before the lorry.
    if(state==='opening'&&s.vel<25){out.brake=0;out.hand=0;if(over<0)out.throttle=Math.max(out.throttle,.75)}
    // The swerve is yours to make; in the last second the car makes it for you.
    if(swerve&&truck.moving&&!sliding){
      const gap=truck.d-s.d
      if(gap<185)out.turn=clamp(input.turn*.6+clamp((swerve*2.1-s.l)*.55-s.lat*.12,-.9,.9)*(1-smooth(105,185,gap)),-1,1)
      if(gap<200){out.brake=0;out.throttle=Math.max(out.throttle,.6)}
    }
    // The barrier is not allowed to spoil the chase.
    if(state==='opening'){
      const edge=Math.sign(s.l),over=Math.abs(s.l)+Math.max(0,edge*s.lat)*.15-2
      if(over>0){out.hand=0;out.turn=clamp((edge*out.turn>0?out.turn*(1-Math.min(1,over*1.6)):out.turn)-edge*Math.min(.7,over*.6)-s.lat*.06,-1,1)}
      if(s.vel<30&&s.vel<limit-3&&s.d>14150){out.throttle=Math.max(out.throttle,.7);out.brake=0}
    }
    if(shot){out.throttle=Math.max(out.throttle,over<-1?.75:0);out.hand=0}
    if(prompt&&(prompt.key==='hold'?input.throttle>.3:prompt.key==='left'?input.turn<-.2:input.turn>.2)&&!prompt.done){prompt.done=true;prompt.left=.7;ui.answered()}
    return out
  }
  const steerTo=l=>clamp((l-s.l)*.42-s.lat*.11,-.96,.96)
  function ask(key,label,text){prompt={key,left:key==='hold'?6:3.4};ui.ask(label,text)}

  const phone=()=>phoneLink().phone
  const acts={
    hold:()=>phone()?ask('hold','Gas','Hold'):ask('hold','W','Hold'),
    left:()=>phone()?ask('left','Tilt','Left'):ask('left','A','Steer left'),
    right:()=>phone()?ask('right','Tilt','Right'):ask('right','D','Steer right'),
    follow(){rival.show(s.d-58,-1.7,s.vel+8);nullAt=-24},
    storm(){strikeNow(1,heading(s.d)+.1);sound.gust()},
    // Someone is overtaking on a blind road, in the wet, in your lane.
    oncoming(){
      const l=s.l<-.2?-1.95:1.95
      truck.come(s.d+265,l,21);swerve=-Math.sign(l);sound.horn(2.6,.2)
      phone()?ask(swerve<0?'left':'right','Tilt','Swerve!'):ask(swerve<0?'left':'right',swerve<0?'A':'D','Swerve!')
    },
    reveal(){nullAt=-11;sound.sting();cut('reveal');strikeNow(1,heading(s.d)+Math.PI+.16)},
    hero(){nullAt=-6.6;cut('hero');sound.sting(.94);strikeNow(1,heading(s.d)+Math.PI*.5);after={d:s.d+58,run:()=>strikeNow(.9,heading(s.d)+Math.PI*.8,false)}},
    // Yours to win, for as long as Vijay lets you think so.
    duel(){racing=true;nullAt=-.4;const pedal=phone()?'Gas':'W';ask('race',pedal,'Race!');prompt.done=true;prompt.left=2.4;pulse.value=Math.min(99,pulse.value+8)},
    pass(){nullAt=5.5},
    catch(){nullAt=.3},
    noses(){nullAt=.2;sound.sting(1.06);cut('noses');strikeNow(.95,heading(s.d)+Math.PI-.2)},
    tails(){nullAt=1.1;sound.sting(1.12);cut('tails');strikeNow(1,heading(s.d)-.25)},
    climb(){sound.climb(4.4);strikeNow(.95)},
    level(){nullAt=1.3;side=-1;sound.sting(1.12);cut('level');strikeNow(.9,heading(s.d)+Math.PI-.3)},
    // Vijay drops back, level with your rear wheel. Now you know.
    fall(){racing=false;nullAt=-2.7},
    strike(){
      state='strike';step=0;clock=0;swing=0;racing=false;silence();ui.ask();prompt=null
      if(!rival.here)rival.show(s.d-3,s.l+side*2.6,s.vel)
      cut('strike',9);strikeNow(1,heading(s.d)+Math.PI-side*.35,false);sound.breath()
    },
    skid(){
      // Nobody has seen the road ahead since the hit: the lorry waits exactly one slide away.
      state='skid';step=0;silence();ui.ask()
      sound.horn();sound.outside(.35,.1);cut('cabin',9);tin.throw();clock=0
    },
    close(){closing=true;edge=s.d-240},
    look(){cut('look')},
    beside(){rival.show(s.d-42,-1.75,s.vel+9);nullAt=.6;after={d:s.d+70,run:()=>cut('level')}},
    race(){racing=true;ahead1=false;nullAt=14;ask('race',phone()?'Gas':'W','Beat Vijay to the light');prompt.done=true;prompt.left=3},
    fold(){closing=false;edge=s.d-118;cut('fold');land.roll(0);sound.fold()},
    light(){state='light';clock=0;after=null;won=rival.d<s.d;racing=false;nullAt=won?-9:26;silence();ui.mode('dark');door.light(1)}
  }
  // From the touch to the lorry both cars belong to the collision, not to the road or the driver.
  const CUT=.52;let struckFor=-1,screamed=false,swing=0,seam=null
  const outline=plain(rival.shape)
  function collide(){
    const shape=outline
    const you=new Body({shape,d:s.d,l:s.l,yaw:s.yaw,vd:s.vel*Math.cos(s.yaw),vl:0,mass:s.car.weight||1450,pitch:s.pitch||0,roll:s.roll||0})
    const them=new Body({shape,d:rival.d,l:rival.l,yaw:rival.yaw,vd:rival.speed,vl:-side*swing,mass:(s.car.weight||1450)*1.25,grip:.84})
    hit=new Hit(you,them,side);seam=null
    s.tick=()=>{s.time+=TICK}
    for(let i=0;i<60&&hit.first==null;i++)hit.one(pressing)
    // Nobody has seen the road ahead since: the lorry waits exactly where the nose comes round.
    spun=plan(hit,2*Math.PI-.44,96);hit.assist=spun.assist
    const end={d:spun.d,l:spun.l,yaw:spun.yaw};block=end.d+2
    while(block<end.d+8&&overlap(lay(rival.shape,end),lay(truck.shape,{d:block,l:.2,yaw:-1.38})))block+=.02
    truck.stand(block)
  }
  function release(){if(!hit)return;hit=null;spun=null;swing=0;struckFor=-1;screamed=false;delete s.tick;s.camYaw=0}
  // Every moment they are pressed together folds the metal a little further.
  function pressing(c){seam??=c.at;rival.crush(c.at,c.l,c.d,Math.min(.34,.05+hit.total/rival_mass()*.11))}
  const rival_mass=()=>s.car.weight||1450
  /** Put the game's car and Vijay's where the collision says they are. */
  function carry(dt){
    const {you,them}=hit
    Object.assign(s,{d:you.d,l:you.l,yaw:you.yaw,vel:you.ahead,sideVel:you.across,lat:0,rot:0,pitch:you.pitch,roll:you.roll,heave:clamp(you.lift,-.05,.09),steer:you.steer,throttle:0,brake:you.lock,brakeLight:you.lock})
    // Your eyes stay with the car; your head lags a little behind it.
    s.camYaw=(you.yaw-clamp(you.w*.05,-.16,.16))/.87
    const roll=(1-you.lock)*you.ahead*dt/.34;s.rearWheel=(s.rearWheel||0)+roll;s.frontWheel=(s.frontWheel||0)+roll
    s.rpm=Math.max(950,s.rpm*Math.exp(-dt*you.lock*2.4))
    Object.assign(rival,{d:them.d,l:them.l,yaw:them.yaw,speed:them.speed,pitch:them.pitch,roll:them.roll,steer:them.steer,travel:rival.travel+(1-them.lock)*them.ahead*dt})
    spray(dt)
  }
  // Tyres going sideways through standing water throw it up as a white sheet, and the rubber smokes in it.
  const speck=new T.Vector3(),fling=new T.Vector3()
  function spray(dt){
    const {you}=hit,sliding=Math.abs(you.across)+you.lock*Math.abs(you.ahead)
    if(sliding<3)return
    puff+=dt*Math.min(1,sliding/18)*210
    const a=heading(s.d)
    while(puff>1){
      puff--
      const x=Math.random()<.5?-.8:.8,z=Math.random()<.5?-1.32:1.3
      game.car.localToWorld(speck.set(x,.06,z))
      fling.set(Math.sin(a),0,-Math.cos(a)).multiplyScalar(you.vd*(.25+Math.random()*.3))
      fling.x+=(Math.random()-.5)*3.4;fling.z+=(Math.random()-.5)*3.4;fling.y=.7+Math.random()*2.1
      fog.puff(speck,fling,{size:.1+Math.random()*.14,grow:.7+Math.random()*1.1,life:.45+Math.random()*.75,thick:.16+Math.random()*.2})
    }
  }
  // On a wet road every wheel drags a plume behind it. It is how you see speed at night.
  let trail=0
  function wake(dt){
    if(!dark||hit||state!=='opening'&&state!=='strike'||s.d<NIGHT.mouth+25||!rival.here)return
    trail+=dt*130
    while(trail>1){
      trail--
      const his=Math.random()<.68,d=his?rival.d:s.d,l=his?rival.l:s.l,v=his?rival.speed:s.vel
      if(v<14)continue
      const a=heading(d),x=Math.random()<.5?-.78:.78,front=his&&Math.random()<.3
      roadPoint(d+(front?.9:-1.75),l+x,.07,speck)
      fling.set(Math.sin(a),0,-Math.cos(a)).multiplyScalar(v*(.38+Math.random()*.3))
      fling.x+=(Math.random()-.5)*2.2+Math.cos(a)*x*1.6;fling.z+=(Math.random()-.5)*2.2+Math.sin(a)*x*1.6;fling.y=.7+Math.random()*1.9
      fog.puff(speck,fling,{size:.09+Math.random()*.12,grow:.7+Math.random()*1.3,life:.35+Math.random()*.55,thick:(his?.15:.07)+Math.random()*.08})
    }
  }
  // Blows in this story are recorded for it. The car still bends, sparks and shakes by the game's own rules.
  function blow(data){app.audio.cue=()=>{};s.notifyContact(data);delete app.audio.cue}
  // The one touch: Vijay's nose into your rear corner. It turns the car; the lorry does the rest.
  function touch(point,normal,dv){
    blow({force:.5,side:Math.sign(point[0])||1,traffic:false,point,normal,energyJ:.5*s.car.weight*dv*dv,normalImpulse:s.car.weight*dv,tangentImpulse:0,slipSpeed:5,
      speed:s.vel,deltaV:dv,other:null,otherPoint:null,otherNormal:null,otherDeltaV:0,scrape:false,closing:dv,critical:false})
    shove=1.4;flash=Math.max(flash,.5);pulse.value=99;sound.slam()
    game.car.updateMatrixWorld();const a=heading(s.d),p=seam||{d:s.d-1.4,l:s.l+side},at=roadPoint(p.d+.25,p.l,.74).clone()
    grind.burst(at,new T.Vector3(Math.sin(a),0,-Math.cos(a)),new T.Vector3(Math.cos(a)*side,0,Math.sin(a)*side),s.vel,roadPoint(s.d,s.l).y,0)
  }
  // The blow. The game's own physics bends the panels, breaks the glass and throws the sparks.
  function crash(){
    state='hit';clock=0;struckFor=0;api.rate=.42;const {you}=hit
    wreck={d:you.d,l:you.l,yaw:you.yaw,w:you.w,v:Math.max(18,you.vd)}
    blow({force:1,side:1,traffic:false,point:[-side*.3,.58,-2.05],normal:[0,0,-1],energyJ:.5*s.car.weight*wreck.v**2,normalImpulse:s.car.weight*21,tangentImpulse:0,slipSpeed:3,
      speed:wreck.v,deltaV:21,other:null,otherPoint:null,otherNormal:null,otherDeltaV:0,scrape:false,closing:wreck.v,critical:false})
    game.car.updateMatrixWorld();const a=heading(s.d)
    grind.burst(game.car.localToWorld(new T.Vector3(-side*.2,.7,-2.1)),new T.Vector3(Math.sin(a),0,-Math.cos(a)),new T.Vector3(Math.cos(a)*side,0,Math.sin(a)*side),1.5,roadPoint(s.d,s.l).y)
    sound.crash();sound.outside(0,.03);ui.pulse(0,150,95)
  }
  // Seventeen tonnes of blow in a tenth of a second: the nose stops, the rest arrives behind it.
  function stopping(dt){
    const t=struckFor+=dt,{you}=hit,T0=2.3/wreck.v,k=Math.min(1,t/T0)
    // Speed falls to nothing over the crush, then the springs of it all push back.
    you.d=wreck.d+wreck.v*T0*(k-k*k/2)-.22*(1-Math.exp(-Math.max(0,t-T0)*5));you.l=wreck.l
    you.yaw=wreck.yaw+wreck.w*(1-Math.exp(-t*7))/7*1.25
    you.vd=wreck.v*(1-k);you.vl=0;you.w=wreck.w*Math.exp(-t*7);you.lock=1
    // The tail comes up off the road and drops.
    const hop=Math.max(0,Math.sin(Math.min(1,t/.62)*Math.PI));tilt=.085*hop;you.pitch=-.05*Math.exp(-t*2.5)*Math.min(1,t/.05);you.roll=side*.05*Math.sin(t*11)*Math.exp(-t*3.2);you.lift=0
    truck.knock(t)
    if(t<.5&&steam<t*46){
      const a=heading(s.d);steam++
      game.car.localToWorld(speck.set((Math.random()-.5)*1.3,.72,-1.55-Math.random()*.5));fling.set((Math.random()-.5)*5,.8+Math.random()*3,(Math.random()-.5)*5)
      fog.puff(speck,fling,{size:.14,grow:.9+Math.random()*1.2,life:.8+Math.random()*1.2,thick:.2+Math.random()*.22,fall:-.5,drag:3})
    }
  }
  // The body on its springs is not enough when the whole car leaves the road.
  let tilt=0,steam=0
  const seat=game.updateCar
  game.updateCar=function(...a){
    seat.apply(this,a)
    if(!hit||!tilt)return
    for(const car of [this.car,this.reflector]){car.rotateX(-tilt);car.position.y+=tilt*1.5;car.updateMatrixWorld()}
  }
  function strikeNow(size,at=heading(s.d)+(Math.random()-.5)*1.1,heard=true){flash=calm.matches?size*.35:size;Object.assign(bolt,{at,seed:Math.floor(Math.random()*997)+1,left:.24});if(heard)sound.thunder(size)}
  function start(){
    if(began)return
    began=true;warm=9;rival.hide();truck.hide();fog.clear();grind.hide()
    app.audio.start();ui.card();state='opening';dark=1;clock=0
    beats=night.map(b=>({...b}));pulse=new Pulse(66);api.rate=1
    sound.outside(1,.6);ui.mode('drive')
  }
  function opening(){
    began=false;state='card';api.rate=0;dark=1;edge=-1;closing=false;lead=3;flats=0
    shock.set(0,0,0,0);shove=swerve=0;racing=false;truck.hide();rival.hide();tin.hide();grind.hide();glass.hide();fog.clear();release();tilt=steam=0;land.flat();door.light(0);uncut();silence()
    place(NIGHT.from,NIGHT.speed,2,2);ui.cover(1);ui.mode('dark');ui.card('open')
  }
  function morning(from=DAY.from){
    state='drive';dark=0;flash=0;api.rate=1;edge=-1;closing=false;clock=0;prompt=null;after=null
    shock.set(0,0,0,0);shove=swerve=0;truck.hide();tin.hide();rival.hide();door.light(0);uncut();silence();ui.card();ui.ask()
    place(from,from===DAY.from?DAY.speed:Math.min(31,bend(from)*.85),3,2)
    beats=day.filter(b=>b.at>=from).map(b=>({...b}))
    if(from>19850&&from<DAY.bridge){closing=true;edge=from-230}
    racing=from>21290;ahead1=won=false
    if(from>21000){rival.show(from+14,-1.6,30);nullAt=14}
    pulse=Object.assign(pulse,{value:from===DAY.from?40:Math.max(pulse.value,52)})
    ui.cover(1);sound.outside(1,1.2);ui.mode('drive')
  }
  function flatline(){
    if(state!=='drive')return
    state='flat';clock=0;api.rate=.25;flats++;lead+=2.5
    uncut();silence();ui.ask();ui.mode('flat');sound.outside(0,.3);sound.flat(2.3);say('tonight')
  }
  function jump(where){ // for tests and the menu
    began=true;warm=9;rival.hide();truck.hide();fog.clear();grind.hide();app.audio.start();ui.card()
    if(where<DAY.from){state='opening';dark=1;place(where,44,2,2);beats=night.filter(b=>b.at>=where).map(b=>({...b}));api.rate=1;ui.cover(0);ui.mode('drive');racing=where>13690&&where<=14385;if(where>13325){rival.show(where-(where>13690?1:15),s.l>0?-1.7:1.7,44);nullAt=where>13690?.3:-15}}
    else morning(where)
  }
  function finish(){
    state='end';api.rate=0;if(won)lead-=3.5;ui.cover(1,'#f3efe4');uncut();rival.hide()
    try{localStorage.setItem('drift-delirium/story',JSON.stringify({chapter:1,lead:+lead.toFixed(1),won,pulse:Math.round(pulse.mean)}))}catch{}
    ui.end((lead<0?'You are '+(-lead).toFixed(1)+' seconds ahead of Vijay.':won?'You reached the light first, but Vijay still leads by '+lead.toFixed(1)+' seconds.':'Vijay is '+lead.toFixed(1)+' seconds ahead of you.')+' Your heart averaged '+Math.round(46+pulse.mean*1.12)+' beats a minute.',to=>{
      if(to==='again'){began=true;ui.root.querySelector('.end').classList.remove('on');opening();return}
      if(to==='next'){
        // The gap to Vijay goes with you, also where every world has an address of its own.
        location.assign(storyAddress(2,document.body.dataset.vehicle,import.meta.env,lead));return
      }
      if(to==='home'){const url=home();url.searchParams.set('chapter','1');url.searchParams.set('vehicle',document.body.dataset.vehicle);location.assign(url);return}
      const url=new URL(location.href);url.searchParams.delete('story');location.assign(url)
    })
  }

  api.update=dt=>{const part=between();s.d+=part;try{advance(dt)}finally{if(!hit)s.d-=part}}
  function advance(dt){
    lastDt=dt
    const world=dt*api.rate
    clock+=dt
    flash=Math.max(0,flash-dt*(flash>.5?3.6:1.3));bolt.left-=dt
    if(state==='card'){
      // Behind the black cover: everything that turns up later is drawn once now, so nothing stalls the chase when it does.
      if(warm<6){
        if(!warm++){rival.show(s.d+9,-1.7,0);truck.stand(s.d+34);const q=roadPoint(s.d+7,0,.8);fog.puff(q,new T.Vector3(),{life:9});grind.burst(q,new T.Vector3(0,0,-1),new T.Vector3(1,0,0),0,q.y)}
        fog.step(.016,0,0);grind.step(.001)
      }else if(warm===6){warm++;rival.hide();truck.hide();fog.clear();grind.hide()}
      return
    }
    speak(dt)
    if(shot){shot.age+=dt;if(shot.age>=shot.length)uncut()}
    if(prompt&&(prompt.left-=dt)<=0){prompt=null;ui.ask()}
    if(after&&s.d>after.d){after.run();after=null}
    const limit=bend(s.d)
    wake(world)
    sound.chase(rival.here&&(state==='opening'||state==='drive')?{id:key,gap:rival.d-s.d,across:rival.l-s.l,speed:rival.speed,closing:(rival.speed-s.vel)*Math.sign(s.d-rival.d),load:clamp(.5+(rival.speed-s.vel)*.12,.25,1)}:null)
    shove=Math.max(0,shove-dt*1.5);grind.step(world);fog.step(world,flash,truck.root.visible&&!truck.moving?truck.lit:0)
    // Whenever the picture is about Vijay, the storm keeps enough light in the sky to see by.
    if(dark&&rival.here)flash=Math.max(flash,shot?.name==='hero'||shot?.name==='reveal'?.42+.22*smooth(.3,.9,shot.age/shot.length):shot?.put?.3:racing?.15:0)
    if(truck.moving){
      const was=truck.d-s.d;truck.roll(world)
      const gap=truck.d-s.d
      if(was>6&&gap<=6){shove=.8;swerve=0;if(prompt)prompt.left=0;sound.rush();pulse.value=Math.min(99,pulse.value+14)}
      if(gap<-70||s.d>13480)truck.hide()
    }
    if(state==='opening'||state==='drive'){
      const fade=state==='opening'?.9:1.5
      if(clock<fade+.1)ui.cover(1-smooth(0,fade,clock))
      while(beats.length&&s.d>=beats[0].at){const b=beats.shift();if(b.say)say(b.say);if(b.do)acts[b.do]()}
    }
    if(rival.here){
      // Vijay keeps whatever distance Vijay likes, and never quite lets you have it.
      const eager=nullAt>10&&!racing?clamp((s.vel/Math.max(10,limit)-.7)*26,-14,9):0
      let want=nullAt>10?clamp(nullAt-eager,7,40):nullAt
      // In the race your right foot counts: flat out you edge ahead, lift and Vijay is gone.
      if(racing&&state==='opening')want+=clamp((Math.min(limit,46)*.6-s.vel)*.5,shot?-1.6:-9,shot?1:2.5)
      const apart=Math.abs(rival.d-s.d),far=rival.wide*2+.35
      if(state==='strike'){
        // Nose level with your rear wheel, then in. The outlines decide when it lands.
        if(step===0){
          // First it swings wide, away from you. Then it throws the whole car across.
          const in_=clock>.62?1:0,was=rival.l
          if(in_)swing=Math.min(SLAM,swing+SLAM*world*11)
          rival.speed=s.vel+clamp((s.d-3.62-rival.d)*3,-9,9)*(1-in_)+3*in_;rival.d+=rival.speed*world
          rival.l=in_?rival.l-side*swing*world:rival.l+(clamp(s.l+side*(far+1.2),-3.5,3.5)-rival.l)*(1-Math.exp(-dt*6.5))
          const turn=in_?-side*.17:clamp((rival.l-was)/Math.max(.001,world)/40,-.09,.09)
          rival.yaw+=(turn-rival.yaw)*(1-Math.exp(-dt*(in_?16:8)));rival.roll+=((in_?side*.055:-side*.03)-rival.roll)*(1-Math.exp(-dt*9));rival.steer+=((in_?-side*.3:side*.12)-rival.steer)*(1-Math.exp(-dt*14))
          rival.travel+=rival.speed*world
          if(overlap(lay(outline,s),lay(outline,rival))||clock>2.4){step=1;clock=0;spin=side;collide();touch([side*rival.wide*.93,.52,2],[side,0,.25],9)}
        }
      }else if(hit){}
      else{
        // No room on Vijay's side of the road: fall back, then come up the other side.
        const posing=shot?.name==='hero'||shot?.name==='reveal'
        if(!posing&&Math.abs(s.l+side*far)>3.45){if(apart>5.6)side=-side;else want=rival.d<s.d+1?-9:11}
        // Never through you: whichever of you is in front, the other needs the next lane first.
        const beside=Math.abs(rival.l-s.l)>far-.25
        if(racing&&!beside){if(rival.d>s.d+4.7)want=Math.max(want,6);else if(rival.d<s.d-4.7)want=Math.min(want,-5.9)}
        const lane=posing?(rival.l>0?1.75:-1.75):racing&&nullAt>7&&rival.d>s.d+5.8?clamp(s.l,-2.4,2.4):apart<9&&Math.abs(want)<7&&want>-5||racing?clamp(s.l+side*far,-3.4,3.4):want<-4&&want>-6?s.l:nullAt>10?-1.1:-1.75
        rival.move(world,Math.max(0,s.vel+clamp((s.d+want-rival.d)*.9,-16,20)),lane,racing?2:1.1)
      }
      // Solid: whoever leans in, the outlines never cross. Vijay gives way first, then you do.
      // Except in the slam itself: that one is meant to land.
      for(let i=0;i<3&&!hit&&!swing;i++){
        const over=overlap(lay(rival.shape,s),lay(rival.shape,rival),.03)
        if(!over)break
        rival.d+=over.d;const to=rival.l+over.l,room=clamp(to,-3.6,3.6);rival.l=room
        if(room!==to){s.l-=to-room;s.lat=s.sideVel=0}
      }
    }
    if(state==='opening'){
      pulse.step(world,{speed:s.vel,limit})
      const rise=smooth(NIGHT.mouth,NIGHT.skid,s.d)
      pulse.value=Math.max(pulse.value,52+44*rise)
      // Whatever the driver does, this drive ends at the lorry. Nobody waits in a ditch for it.
      stuck=s.vel<9?stuck+world:0
      if(s.d>NIGHT.sight&&!truck.moving&&!truck.root.visible)truck.stand(NIGHT.lorry)
      if(truck.root.visible)truck.blink(clock)
      if(stuck>3.5||clock>90){
        stuck=0;beats=[];uncut();place(NIGHT.strike,43,2,2);side=-1;acts.strike();return
      }
      sound.beat(pulse.bpm,s.d<NIGHT.mouth?.12:.42+.58*rise);ui.pulse(dt,pulse.bpm,pulse.value)
      // Sheet lightning in the hills. It lights the road; it is too far off to be mistaken for a blow.
      if(s.d>NIGHT.mouth+90&&Math.random()<dt*(.2+.3*rise)&&flash<.05)strikeNow(.45+Math.random()*.3,undefined,Math.random()<.35)
    }else if(state==='strike'){
      // The world holds its breath while the gap closes. Then metal.
      truck.blink(clock);ui.pulse(dt,150,95)
      if(!truck.root.visible)truck.stand(NIGHT.lorry)
      if(step===0){s.vel=Math.max(36,s.vel);api.rate=1-.58*smooth(0,.55,clock);flash=Math.max(flash,.3)}
      else{
        // The instant of contact holds for a breath; then it runs on, faster and faster, as it would.
        api.rate=clock<.07?.06:.06+.44*smooth(.07,.22,clock)+.24*smooth(.6,1.1,clock)
        hit.step(world,pressing);carry(world)
        // The tyres are heard from the moment they let go; the crash is what silences them.
        if(!screamed&&hit.t-hit.first>.4){screamed=true;sound.skid(5)}
        if(hit.t-hit.first>.74)acts.skid()
      }
    }else if(state==='skid'){
      truck.blink(clock);ui.pulse(dt,150,95)
      hit.step(world,pressing);carry(world)
      // Inside, the spin runs at nearly its real speed. That is what makes it frightening.
      const left=block-3.3-hit.you.d,time=left/Math.max(12,hit.you.vd)
      api.rate=shot?.name==='lorry'?.36:.72-.2*smooth(.9,.45,time)
      if(step===0&&time<.36){step=1;rival.hide();cut('lorry',9)}
      if(overlap(lay(rival.shape,hit.you),lay(truck.shape,{d:block,l:.2,yaw:-1.38}))||left<-1.2)crash()
    }else if(state==='hit'){
      truck.blink(3.3+clock*.5)
      stopping(world);carry(world)
      const soft=calm.matches?.3:1,k=clock-CUT
      if(k<0)api.rate=.42-.2*smooth(.2,CUT,clock)
      // Then the same moment again from the seat, almost stopped.
      else{
        if(step<2){step=2;cut('cabin',9);tin.burst();glass.burst();api.rate=.085}
        api.rate=.30*Math.exp(-k*9)+.075-.03*smooth(.6,2,k)
        shock.x=soft*.8*Math.exp(-k*2.3);shock.z=smooth(.8,2.4,k);shock.y=smooth(1.2,3.2,k)
        if(k>1.5&&step<3){step=3;sound.flat(4.3)}
        if(k>2.6)ui.cover(smooth(2.6,3.4,k))
      }
      ui.pulse(dt,clock<1.5+CUT?150-clock*50:0,95,clock<1.5+CUT)
      if(k>3.5){
        state='title';clock=0;api.rate=0;release();tilt=steam=0;glass.hide();fog.clear();shock.set(0,0,0,0);tin.hide();ui.cover(1);sound.outside(0,.03);uncut();rival.hide();truck.hide();ui.mode('dark')
      }
    }else if(state==='title'){
      ui.pulse(dt,52,60,clock>2.6)
      if(clock>.7&&clock<4.8)ui.card('title')
      if(clock>2.6)sound.beat(52+(clock-2.6)*9,0,1.2)
      if(clock>4.8&&clock<9)ui.card()
      if(clock>5.8)morning()
    }else if(state==='drive'){
      const boost=burst()>0
      if(racing){
        // By day it is a real race, and yours to win: keep a steady pace and the gap closes, then opens the other way.
        nullAt=clamp(nullAt+gain(s.vel,limit,boost)*world,-15,16)
        if(!ahead1&&rival.d<s.d-3.2){ahead1=true;ask('race','1st','You’re ahead');prompt.done=true;prompt.left=2.4;pulse.value=Math.min(99,pulse.value+10)}
        else if(ahead1&&rival.d>s.d+5)ahead1=false
      }
      pulse.step(world,{speed:s.vel,limit,sliding:Math.abs(s.yaw)>.19,boost})
      if(closing){
        // The world behind closes at a steady walk, and faster when you dawdle.
        const behind=s.d-edge
        if(shot?.name==='look')edge=s.d-86+62*clamp(shot.age/3,0,1) // it takes the trees right behind you
        else edge+=world*clamp(18+(behind-90)*.13,14,52)
      }
      const near=edge<0||shot?1:clamp((s.d-edge-6)/70,0,1)
      if(near<1)pulse.value=Math.max(0,pulse.value-world*(1-near)*16)
      ui.root.style.setProperty('--near',1-near)
      sound.beat(pulse.bpm,clamp((s.d-19100)/2600,.1,1)*(.35+pulse.value/150));ui.pulse(dt,pulse.bpm,pulse.value)
      if(shot?.name==='fold'){land.roll(clamp((shot.age-.5)/5.4,0,1));edge=s.d-118+48*smooth(1,6,shot.age)} // the wave keeps up with the car
      if(pulse.flat||edge>0&&!shot&&s.d<edge+1)flatline()
    }else if(state==='flat'){
      ui.pulse(dt,0,0,false)
      if(clock>.7)api.rate=0
      if(clock>2.5)ui.cover(smooth(2.5,2.9,clock))
      if(clock>3.1){pulse.value=60;morning(checkpoint(s.d));if(flats===1)say('again')}
    }else if(state==='light'){
      const k=smooth(DAY.light+20,DAY.exit-14,s.d)
      ui.cover(k*k,'#f3efe4');sound.outside(1-k,.2);sound.beat(pulse.bpm*(1-.4*k),.3*(1-k))
      if(s.d>DAY.exit-14||clock>14){if(!after?.said){after={d:Infinity,said:true};clock=0;api.rate=0;ui.cover(1,'#f3efe4');ui.mode('pale');rival.hide();say(won?'beaten':'easy')}}
      if(after?.said&&clock>4)finish()
    }
  }
  api.event=(type,data)=>{
    // Until the last blow, nothing you brush against is part of this story.
    if(type==='impact'&&(state==='skid'||state==='opening'))return true
    if(type==='impact'&&state==='drive'){pulse.hit(data.deltaV);if(data.critical||pulse.flat)setTimeout(flatline,420)}
    // Splits, finish cards and repair notes belong to free drive.
    return type==='split'||type==='finish'||type==='recover'||type==='pilot'
  }
  app.restart=()=>{app.menu.close();opening()}
  const any=e=>{if(state!=='card'||app.menu.open||e.repeat||e.target.closest?.('button,a,input,select'))return;if(e.key==='Escape'||e.key==='F11'||e.metaKey||e.ctrlKey||e.altKey)return;start()}
  addEventListener('keydown',any);addEventListener('pointerdown',any)
  api.begin=()=>opening()
  return api
}
