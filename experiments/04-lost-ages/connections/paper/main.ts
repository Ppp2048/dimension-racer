import {onePedal} from './series/pedals.js'
import {telemetry} from './series/tour.js'
import {steady} from './series/steady.js'
import {retire} from './series/swap.js'
import {tourPanel} from './series/pause.js'
import {lay,straights} from './series/strips.js'
import {bends,driftZones,hide,hideaways} from './series/trials.js'
import {flock} from './series/flocks.js'
import {cinema} from './series/cinema.js'
import {dragon} from './dragon'
import {shots} from './series/shots.js'
import {patient,rehearse,rest,settleScene} from './series/patient.js'
import {receiver,clockGate} from './passage'
import {open} from './series/gate.js'
import * as T from 'three'
import { Session,type Sample } from '../strada-adoption/playable/session'
import { Cameras,views } from '../strada-adoption/playable/pass/camera'
import { smooth } from '../strada-adoption/playable/pass/route'
import { Controls } from '../strada-adoption/input'
import { FramePacer } from '../strada-adoption/pacing'
import { Sound } from '../strada-adoption/playable/audio/audio'
import { dt } from '../jolt-vehicle-integration/vehicle'
import {activate,paperCar,model,index,names} from './garage'
import {instruments} from './instruments.js'
import {enterRift,arrival as settle,clockMotion} from './continuity'
import './cockpit.css'
import { city } from './city'
import { ink,lens } from './lens'
import {STORY} from './story/on.js'
import { pencils } from './pencil'
import {assembly} from './assembly'
import { bindBook, gate, plates } from './journey'

const query=new URLSearchParams(location.search),test=query.has('test'),arrival=query.get('arrival')==='rift'
const el=(id:string)=>document.getElementById(id)!
const begin=el('start') as HTMLButtonElement,dialog=document.querySelector('dialog')!
const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.15,520)
const canvas=document.querySelector('canvas')!
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const tale=STORY?ink():undefined
const shoot=lens(renderer,tale)
const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unknown'
let limited=query.get('limited')==='1',muted=query.get('muted')==='1'
const link=receiver(query)
const tour=!STORY&&(!!link||query.get('tour')==='1')
let next:ReturnType<typeof clockGate>
const held=new Set<string>()
let motor:MessagePort|undefined
let entryBlend:ReturnType<typeof settle>|undefined
const inherited=new Set<string>()
const fingers=new Map<number,string>()
const touches=()=>[...new Set([...fingers.values(),...inherited])]
function release(key:string){
  if(!touches().includes(key))next?.release(key)
}
function clearInput(){
  fingers.clear();held.clear();controls.clear();inherited.clear()
}
const motion=/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Space)$/
let metric=query.get('metric')!=='0'
const sound=new Sound(),cams=new Cameras(),controls=new Controls(),pacer=new FramePacer()
function preferences(){
  el('quality').textContent=limited?'720p cap':'Native'
  el('audio').textContent=muted?'Sound off':'Sound on'
  sound.muted=muted;sound.apply();motor?.postMessage({muted})
}
let scale=()=>1
function resize(){
  renderer.setPixelRatio(scale()*(limited?Math.min(1,Math.sqrt(1280*720/(innerWidth*innerHeight))):Math.min(devicePixelRatio,Math.max(1,Math.sqrt(3200000/(innerWidth*innerHeight))))))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
el('quality').onclick=()=>{limited=!limited;preferences();resize()}
el('audio').onclick=()=>{muted=!muted;preferences()}
preferences();window.addEventListener('resize',resize);resize()
const session=new Session('B','pass')
const pass=session.alpine!,journey=bindBook(pass,tour)
let [stage,car]=await Promise.all([city(scene,pass,renderer.extensions.has('WEBGL_multi_draw')&&!(test&&query.has('instanced'))),paperCar(),session.init()]).catch(error=>{link?.fail();throw error})
const drive=session.d,glass:T.Mesh[]=[]
scene.add(car.root)
// Follow the folded road, including its camber. Skip the arrival and the clock.
const onRoad=(s:number,x:number)=>{
  const i=Math.max(0,Math.min(pass.rows.length-2,Math.floor(s))),r=pass.rows[i],n=pass.rows[i+1],t=s-i
  return {x:r.p.x+(n.p.x-r.p.x)*t+Math.cos(r.a)*x,y:r.p.y+(n.p.y-r.p.y)*t+x*r.b,z:r.p.z+(n.p.z-r.p.z)*t+Math.sin(r.a)*x}
}
// Boosts, drift zones, hidden boards and birds belong to free drive.
if(!STORY){
lay(scene,onRoad,straights(170,3560,(s:number)=>pass.rows[Math.round(s)].k,{height:(s:number)=>onRoad(s,0).y}),{tint:0xff5a36})
const bend=(s:number)=>pass.rows[Math.round(s)].k
driftZones(scene,onRoad,bends(420,2620,bend),{half:3.9,tint:0x1f54d6})
hide(scene,onRoad,hideaways(300,3560,bend,()=>3.35),'paper')
// Folded cranes. The first flocks bring some life to the blank opening pages.
flock(scene,onRoad,[[260,-13,3],[430,14,4],[790,-14,5],[1290,15,5],[1830,-15,6],[2460,12,9],[3080,-12,9]],{count:20,size:1.9,body:0xd23a22,tip:0x2b1a16,flap:7})
}
const hand=pencils(scene,onRoad)
document.body.dataset.vehicle=model
canvas.setAttribute('aria-label',names[model]+' through Unfinished World')
await document.fonts.load('600 28px Barlow')
const dashboard=instruments(pass.rows,stage.sites,plates,gate)
let received=false
car.root.traverse(o=>{
 if(o instanceof T.Mesh){
   if(/Glass|glass|Lens/.test(o.material.name))glass.push(o)
   o.castShadow=false
 }
})
const env=document.createElement('canvas')
env.width=512;env.height=256
const ctx=env.getContext('2d')!,gradient=ctx.createLinearGradient(0,0,0,256)
for(const [y,c] of [[0,'#fffdf4'],[.42,'#e8ddca'],[.51,'#493b32'],[.72,'#afa18f'],[1,'#5a514a']] as const)gradient.addColorStop(y,c)
ctx.fillStyle=gradient;ctx.fillRect(0,0,512,256);ctx.fillStyle='#fff'
for(const x of [29,170,374])ctx.fillRect(x,87,34,30)
// Limit the filtered reflection lookup to the lacquered vehicle.
const reflection=new T.CanvasTexture(env)
reflection.mapping=T.EquirectangularReflectionMapping
reflection.colorSpace=T.SRGBColorSpace
car.root.traverse(o=>{
  if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial){
    o.material.envMap=reflection;o.material.envMapIntensity=o.material.name==='Pearl'?1.5:.64
  }
})
let construct=assembly(car.body)
let build=construct(1000)
const shade=new T.Mesh(new T.PlaneGeometry(3.8,6.5),new T.ShaderMaterial({
 uniforms:{weight:{value:1}},transparent:true,depthWrite:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float weight; varying vec2 u;void main(){vec2 p=abs(u-.5)*vec2(3.27,2.8);gl_FragColor=vec4(.09,.072,.06,weight*.79*(1.-smoothstep(.54,1.24,length(p*p))));}'
}))
scene.add(shade)
// Submit one lower shell instead of the interior and detailed tyres to the shadow map.
const silhouette=new T.Mesh(new T.BoxGeometry(1.87,.91,4.44),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
silhouette.position.set(0,-.12,0)
silhouette.castShadow=true
car.root.add(silhouette)
const read=()=>journey.cursor(drive)
// The story shares this world's own car, road and light. See story/chapter.js.
let story:any
const bus:{ctx?:AudioContext,world?:GainNode,fx?:GainNode}={}
function tellSound(){
  const ctx=sound.context,out=(sound as any).output as GainNode|undefined
  if(!ctx||!out||bus.ctx===ctx)return
  // The car goes through a gain of its own, so that voices can be heard over it.
  bus.ctx=ctx;bus.world=ctx.createGain();bus.fx=ctx.createGain()
  // Engine, dragon and voices can land together; this keeps the sum clean.
  const top=ctx.createDynamicsCompressor(),even=ctx.createGain();top.threshold.value=-3;top.knee.value=0;top.ratio.value=20;top.attack.value=.002;top.release.value=.12;even.gain.value=.82
  top.connect(even).connect(ctx.destination)
  out.disconnect();out.connect(bus.world).connect(top);bus.fx.connect(top)
}
const me={s:0,offset:0,yaw:0,speed:0,lateral:0,steer:0,upright:1}
function telling(){
  const row=(s:number)=>pass.rows[Math.max(0,Math.min(pass.rows.length-1,Math.round(s)))]
  return {scene,camera,pass,tale,drive,session,bus,me,road:onRoad,at:row,stage,
    get car(){return car},get muted(){return muted},get view(){return cams.index},get dragon(){return beast??=dragon(scene,pass)},
    look(){const s=read().station,m=clockMotion(drive.car,row(s));Object.assign(me,{s,offset:m.offset,yaw:m.heading,speed:drive.car.speed,lateral:m.lateral,steer:m.steer,upright:new T.Vector3(0,1,0).applyQuaternion(drive.car.pose.q).y});return me},
    /** Put your car on the road, already moving. */
    launch(s:number,offset:number,speed:number){
      const i=plates.filter(p=>p[0]<=s).length-1,d=drive as any,r=row(s),yaw=Math.PI-r.a
      d.enter(d.course.lanes[i]);d.place(s-plates[i][0])
      const p=onRoad(s,offset);drive.car.reset(new T.Vector3(p.x,p.y,p.z),yaw)
      enterRift(drive.car,session.run.motor,{speed,held:[],gear:speed>34?4:speed>20?3:2,rpm:4200} as any)
      snap=true;acc=0;this.look()
    },
    /** A push, in metres a second along and across the road. */
    kick(along:number,across:number,lift=0){
      const r=row(read().station),a=drive.car
      a.engine.push(new T.Vector3(Math.sin(r.a)*along+Math.cos(r.a)*across,lift,-Math.cos(r.a)*along+Math.sin(r.a)*across).multiplyScalar(1200),a.pose.p);a.pose=a.engine.read()
    },
    /** Hands on the wheel: turns the car towards a rate of turn, to the right, in radians a second. */
    steady(rate:number,k:number){
      const a=drive.car,{p,q,spin}=a.pose,need=(rate+spin.y)*k*1200*.8
      const nose=new T.Vector3(0,0,1).applyQuaternion(q),right=new T.Vector3(-1,0,0).applyQuaternion(q).multiplyScalar(need)
      a.engine.push(right,p.clone().add(nose));a.engine.push(right.clone().negate(),p.clone().sub(nose));a.pose=a.engine.read()
    },
    recut(){snap=true},
    async copy(){
      const twin=await paperCar(model)
      twin.root.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=false;if(o.material instanceof T.MeshStandardMaterial)o.material.envMap=reflection}})
      const box=silhouette.clone();box.castShadow=true;twin.root.add(box);scene.add(twin.root);return twin
    },
    shade(){const o=shade.clone();o.material=shade.material.clone();o.material.uniforms.weight.value=.85;scene.add(o);return o}}
}
let state:'cover'|'driving'|'paused'|'finished'|'crossing'='cover',assist=true,recover=false
scale=steady(resize,()=>state==='driving')
let clock=0,last=0,acc=0,snap=true,auto=arrival,disposed=false,encounter:ReturnType<typeof stage.update>=null
let locks=0,maxLateral=0
function engineRPM(){
  const rpm=session.run.motor.rpm
  return entryBlend?.rpm(drive.tick,rpm)??rpm
}
let small:T.Object3D|undefined
let beast:ReturnType<typeof dragon>|undefined
shots.paper.forEach((q:any)=>{if(q.subject==='dragon')q.subject=(out:T.Vector3)=>out.copy(beast!.focus)})
const director=cinema(shots.paper),toward=new T.Vector3()
function render(seconds:number){
  const d=read(),s=d.station,time=drive.tick*dt,a=drive.car
  const seat=cams.index;if(story?.seat)cams.index=4
  const view=cams.position(camera,drive,seconds,snap)
  snap=false;telemetry.metric=metric;car.update(a,seconds);car.root.visible=view.visible
  const r=pass.rows[Math.round(s)]
  car.frame(camera,cams.index)
  entryBlend?.match(camera,car.body,drive.tick,cams.index,cams.look.enabled)
  for(const o of glass)o.visible=!view.interior
  build=construct(s)
  silhouette.castShadow=build.shell>.67
  const offset=(a.pose.p.x-r.p.x)*Math.cos(r.a)+(a.pose.p.z-r.p.z)*Math.sin(r.a)
  shade.position.copy(a.pose.p)
  shade.position.y=r.p.y+r.g*(s-Math.round(s))+offset*r.b+.039
  shade.material.uniforms.weight.value=(.65+.35*build.shell)*(1-smooth(.76,1.78,a.pose.p.y-shade.position.y))
  shade.rotation.set(-Math.PI/2+r.g,-r.a,r.b,'YXZ')
  encounter=stage.update(s,time,a.pose.p,arrival,cams.look.enabled||!!story?.wide)
  if(story?.wide&&scene.fog instanceof T.Fog){scene.fog.near=500;scene.fog.far=1200}
  // The big cardboard dragon takes over from the small folded one.
  small??=scene.children.find(o=>o.children.some(c=>c instanceof T.InstancedMesh&&c.instanceMatrix.count===15))
  if(small)small.visible=false
  if(!beast&&encounter&&cams.index<=1&&!cams.look.enabled){
    const k=encounter.blend
    const sweep=smooth(1930,1961,s)*(1-smooth(1965,2012,s))
    const arm=1.41+5.79*sweep
    camera.position.x+=k*(2.34*Math.cos(r.a)-arm*Math.sin(r.a))
    camera.position.z+=k*(2.34*Math.sin(r.a)+arm*Math.cos(r.a))
    camera.position.y-=.66*k
    camera.rotateY((.181-.075*sweep)*k);camera.rotateX((.198+.149*sweep)*k)
    camera.fov+=12*k;camera.updateProjectionMatrix()
  }
  beast??=dragon(scene,pass)
  if(story)shade.material.uniforms.weight.value*=story.body
  else beast.update(s,time)
  if(!story&&cams.index<=1&&director.apply(camera,{s,car:a.pose.p,forward:toward.set(Math.sin(r.a),0,-Math.cos(r.a)),dt:seconds,ready:!cams.look.enabled}))camera.updateProjectionMatrix()
  const flash=arrival?1-smooth(90,received?150:117,s):smooth(81,90,s)*(1-smooth(90,112,s))
  el('flash').style.opacity=String(Math.max(flash,smooth(gate-22,gate+1,s)))
  el('hud').style.opacity=String(1-smooth(gate-18,gate+1,s))
  // The car is drawn as it travels: its outline first, then the shading.
  car.sit(view.interior,camera,{look:-cams.look.angle,dt:seconds})
  if(story){
    cams.index=seat
    if(story.view(camera,view.interior))car.sit(false,camera,{})
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    if(story.outside)for(const o of glass)o.visible=true
  }else hand.update(s,time,car.root,view.interior)
  shoot(scene,camera,s,car.root,smooth(100,980,s),limited,story?undefined:hand.marks)
  dashboard.update(a,s,metric,engineRPM(),session.run.motor.gear,assist,muted)
  el('cycle').title=views[cams.index]+' · C'
  document.querySelector('progress')!.value=s
}
function cover(){
  const s=2267,r=pass.rows[s]
  const at=(x:number,y:number,z:number)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),-r.a).add(r.p)
  stage.update(s,clock,r.p)
  car.parked();car.root.position.copy(at(1,.004,0));car.root.rotation.set(0,Math.PI-r.a+.18,0)
  shade.position.copy(at(1,.035,0));shade.rotation.set(-Math.PI/2,-r.a+.18,0,'YXZ')
  camera.position.copy(at(-3.55,1.4,5.9+.16*Math.sin(clock*.42)))
  camera.lookAt(at(-.98,1.46,-.7))
  camera.fov=46;camera.updateProjectionMatrix()
  shoot(scene,camera,s,car.root,.8,limited)
}
function reset(){
  controls.clear();cams.clear();pacer.reset();last=acc=0;snap=true;recover=false
}
let activeAudio=false
function enableSound(){
 if(motor)return
 if(activeAudio&&!muted&&sound.context?.state==='suspended')sound.resume()
 if(!activeAudio&&!muted){activeAudio=true;void sound.start('worklet')}
}
function start(entry?:import('./passage').Entry){
  if(state!=='cover')return
  if(!arrival)enableSound()
  else {
    // Prepare the paper world's own suspension and tyre contacts.
    // Run the short capture under the whiteout before exposing the exit.
    while(read().station<93&&drive.tick<1200)step(session.preset())
    if(entry&&Number.isFinite(entry.speed)){
      enterRift(drive.car,session.run.motor,entry)
      car.setTravel(entry.travel??0)
      entryBlend=settle(entry,drive.tick,limited)
      auto=false
      received=true
    }
    session.run.motor.clearEvents()
  }
  el('cover').hidden=true;el('hud').hidden=false
  state='driving';reset()
  story?.open()
}
async function replaceCar(id:keyof typeof names){
 const replacement=await paperCar(id)
 const paint=assembly(replacement.body)
 const panes:T.Mesh[]=[]
 replacement.root.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   if(/Glass|glass|Lens/.test(o.material.name))panes.push(o)
   o.castShadow=false
   if(o.material instanceof T.MeshStandardMaterial){
     o.material.envMap=reflection
     o.material.envMapIntensity=o.material.name==='Pearl'?1.5:.64
   }
 })
 replacement.root.position.copy(car.root.position)
 replacement.root.quaternion.copy(car.root.quaternion)
 replacement.root.visible=car.root.visible
 if(!car.telemetry().lit)replacement.toggle()
 replacement.setTravel(car.lens(camera).travel??0)
 replacement.root.add(silhouette)
 scene.add(replacement.root)
 retire(car.root)
 car=replacement
 construct=paint
 glass.splice(0,glass.length,...panes)
 activate(id)
 next?.cancel()
 next=undefined
 document.body.dataset.vehicle=id
 canvas.setAttribute('aria-label',names[id]+' through Unfinished World')
 tourPanel(dialog,4,true,replaceCar,own)
}
// What this world adds to the shared pause menu.
const own={
 resume:()=>el('resume').click(),
 restart:()=>location.reload(),
 map:{canvas:el('survey'),draw:()=>dashboard.overview(read().station)},
 photo:{frame:()=>render(0),view(){command('KeyC')}},
 settings:()=>[['Sound',muted?'Off':'On',()=>command('KeyV')],['Units',metric?'km/h':'mph',()=>{metric=!metric;render(0)}],
  ['Camera',views[cams.index],()=>command('KeyC')],['Steering assist',assist?'On':'Off',()=>command('KeyF')],['Lights','On / Off',()=>command('KeyL')]],
 controls:[['Accelerate','W / ↑'],['Brake','S / ↓'],['Reverse','X'],['Steer','A D / ← →'],['Handbrake','Space'],['Recover','R'],['Camera','C'],['Look around','Q E B'],['Steering assist','F'],['Lights','L'],['Sound','V'],['Route map','M'],['Pause','Esc']]
}
function pause(kind='Paused'){
 if(dialog.open)return
 if(story?.over)return
 if(state==='driving'){state=session.finished?'finished':'paused';clearInput();sound.pause();motor?.postMessage({muted:true});reset()}
 dialog.querySelector('h2')!.textContent=kind
 el('resume').textContent=state==='cover'?'Back':'Resume'
 el('resume').hidden=state==='finished'
 el('again').hidden=state==='cover'
 el('keys').hidden=kind==='Route'||state==='finished'
 el('survey').hidden=kind!=='Route'
 if(kind==='Route')dashboard.overview(read().station)
 else el('map').textContent=state==='finished'? (drive.tick*dt).toFixed(2)+' s   /   3.88 km':''
 dialog.classList.add('sp-compact')
 tourPanel(dialog,4,state==='paused'&&kind==='Paused',replaceCar,own)
 dialog.showModal()
}
function resumePause(){
 if(dialog.open)return
 if(state==='paused'){reset();state='driving';sound.resume()}
 if(state==='finished')location.reload()
}
dialog.onclose=resumePause
function command(code:string){
 if(code==='KeyC'){cams.index=(cams.index+1)%views.length;snap=true;pacer.reset()}
 if(['KeyQ','KeyE','KeyB'].includes(code))cams.held.add(code)
 if(code==='KeyL')car.toggle()
 if(code==='KeyV'){muted=!muted;preferences();enableSound()}
 if(code==='KeyF')assist=!assist
 if(code==='KeyR')recover=true
}
controls.bind(el('touch'))
// Only pointer events drive these buttons. Never synthesize a click back
// onto this page when the driver lifts a finger in the desert.
el('touch').addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
el('touch').addEventListener('pointerdown',e=>{
  const code=(e.target as HTMLElement).closest<HTMLElement>('[data-key]')?.dataset.key
  const key=({KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyS:'ArrowDown',KeyW:'ArrowUp',Space:'Space'} as Record<string,string>)[code??'']
  if(key)fingers.set(e.pointerId,key)
})
for(const name of ['pointerup','pointercancel','lostpointercapture'] as const){
  window.addEventListener(name,e=>{
    const key=fingers.get(e.pointerId)
    if(key&&fingers.delete(e.pointerId))release(key)
  },true)
}
link?.onRelease(key=>{inherited.delete(key);release(key)})
begin.onclick=()=>start()
el('how').onclick=()=>pause('Controls')
el('pause').onclick=()=>pause()
el('resume').onclick=()=>{
 dialog.close()
 if(state==='paused')resumePause()
}
el('again').onclick=()=>location.reload()
el('muteDrive').onclick=()=>command('KeyV')
el('radar').onclick=()=>pause('Route')
el('radar').onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();pause('Route')}}
el('cycle').onclick=()=>command('KeyC')
window.addEventListener('pointerdown',()=>{if(state==='driving')enableSound()})
window.onkeydown=e=>{
 if(dialog.open){if(e.code==='KeyM')dialog.close();return}
 if(state==='cover'&&e.code==='Enter'){start();return}
 if(state!=='driving')return
 e.preventDefault()
 if(!e.repeat){
   if(e.code==='Escape')return pause()
   if(e.code==='KeyM')return pause('Route')
   command(e.code)
 }
 if(motion.test(e.code))held.add(e.code)
 enableSound();controls.down(e)
}
window.onkeyup=e=>{held.delete(e.code);controls.up(e.code);cams.held.delete(e.code)}
window.onblur=()=>{if(state==='driving')pause()}
document.onvisibilitychange=()=>{if(document.hidden&&state==='driving')pause()}
window.addEventListener('pagehide',e=>{
 if(e.persisted||disposed)return
 motor?.postMessage({close:true})
 disposed=true;sound.close();drive.car.engine.dispose();stage.dispose();reflection.dispose();renderer.dispose()
})
function step(input:Sample){
 journey.step(drive,input,x=>{
   if(journey.locked)locks++
   session.tick(x)
 })
 const station=read().station
 const r=pass.rows[Math.round(station)],p=drive.car.pose.p
 maxLateral=Math.max(maxLateral,Math.abs((p.x-r.p.x)*Math.cos(r.a)+(p.z-r.p.z)*Math.sin(r.a)))
 stage.step(station,drive.tick)
 if(input.recover)snap=true
 recover=false
}
let sent=false
async function leave(){
 sent=true
 state='crossing'
 el('flash').style.opacity='1'
 el('hud').style.opacity='0'
 const ok=await next!.cross(()=>({
   ...clockMotion(drive.car,pass.rows[Math.round(read().station)]),
   held:[...held],touches:touches(),throttle:touches().includes('ArrowUp'),motor,
   muted,metric,view:cams.index===4?3:Math.min(2,cams.index),gear:session.run.motor.gear,rpm:engineRPM(),lens:car.lens(camera)
 }))
 if(!ok){
   if(await open('desert',import.meta.env))return
   motor?.postMessage({close:true})
   sound.pause()
   el('hud').hidden=true
   state='finished'
   pause('Lost Ages unavailable')
   el('map').textContent='The next chapter could not start. Restart the paper passage to try again.'
   return
 }
 disposed=true
 sound.close();drive.car.engine.dispose();stage.dispose();reflection.dispose();renderer.dispose()
 renderer.forceContextLoss()
}
function handoff(url:string|undefined=import.meta.env.VITE_LOST_AGES_URL){
 if(STORY)return
 if(tour&&url&&!sent){
   const d=read()
   if(d.station>=2350&&!next)next=clockGate(url,limited,index,model)
   if(next&&d.dimension==='lost-ages')void leave()
   return
 }
 if(!url||sent||read().dimension!=='lost-ages')return
 if(!URL.canParse(url,location.href))return
 const target=new URL(url,location.href)
 if(!['https:','http:'].includes(target.protocol)||target.origin===location.origin&&target.pathname===location.pathname)return
 for(const [key,value] of Object.entries({arrival:'paper',car:index,muted:+muted,metric:+metric,limited:+limited}))
   target.searchParams.set(key,String(value))
 sent=true
 location.assign(target.href)
}
function frame(now:number){
 if(disposed)return
 requestAnimationFrame(frame)
 if(state==='cover'){if(now-last>50){clock+=.05;last=now;cover()}return}
 if(state!=='driving'||test)return
 // Keep real blur and visibility pauses. The next chapter can stall a
 // foreground renderer during shader compilation. Never simulate the gap
 // as a burst of inputs across a ramp or treat it as a pause request.
 const gap=last?(now-last)/1000:0;last=now
 const elapsed=next&&document.hasFocus()&&!document.hidden?Math.min(gap,.1):gap
 if(elapsed>2&&drive.tick>0)return pause()
 if(elapsed>2){last=now;return}
 acc+=elapsed*(story?.rate??1)
 let live=controls.read(command)
 if(inherited.has('ArrowUp'))live.gas=1
 if(inherited.has('ArrowDown'))live.gas=-1
 live=onePedal(live,drive.car.speed)
 if(inherited.has('Space'))live.slide=true
 if(inherited.has('ArrowLeft'))live.turn=1
 if(inherited.has('ArrowRight'))live.turn=-1
 if(auto&&(read().station>102||live.gas||live.turn))auto=false
 if(story){tellSound();live=story.input(live,elapsed)}
 let steps=0
 while(acc>=dt&&!session.finished){
   step(auto?session.preset():{...live,assist:story?true:assist,recover,choice:-1});acc-=dt;steps++
 }
 // The story moves by the time the car has really been given, so nothing trembles next to it.
 story?.update(steps*dt,elapsed)
 if(pacer.present(now,0)||read().dimension==='lost-ages')render(elapsed)
 if(motor){
   const m=session.run.motor
   motor.postMessage({vehicle:model,muted,rpm:engineRPM(),speed:Math.abs(drive.car.speed)/83,
     power:m.throttle*(1-m.shiftCut),slip:m.slip,hit:m.strike>0,echo:.055})
 }
 if(sound.mode!=='off')sound.update(drive,session.run.motor,camera,cams.index===4&&!cams.look.rear)
 session.run.motor.clearEvents()
 handoff()
 if(session.finished&&!sent)pause('Passage complete')
}
function report(){
 const {memory,render}=renderer.info
 return {...read(),state,tick:drive.tick,locks,events:[...journey.fired],encounter,gpu,build,props:stage.observations(),contact:drive.car.contact,
  size:[canvas.width,canvas.height],camera:views[cams.index],memory:{...memory},calls:render.calls,triangles:render.triangles,
  audio:sound.mode,rig:car.telemetry(),speed:drive.car.speed,finished:session.finished}
}
if(test)Object.assign(window,{book:{
 diagnostics:{scene,camera,renderer,draw:()=>render(0)},
 report,handoff,graph:journey.graph,kit:stage.parts,
 // A proof camera on the same live pose, never used for play.
 proof(){
   const r=pass.rows[Math.round(read().station)],p=drive.car.pose.p
   camera.position.set(4.27,.69,2.4).applyAxisAngle(new T.Vector3(0,1,0),-r.a).add(p)
   camera.lookAt(p);camera.fov=40;camera.updateProjectionMatrix()
   shoot(scene,camera,read().station,car.root,1,limited)
 },
 replayScenery(){
   const p=drive.car.pose.p,counts=[]
   for(let lap=0;lap<4;lap++){
     for(const s of [45,195,493,720,1270,1385,1660,1930,2170,2630,3060,3250,3810]){
       const r=pass.rows[s]
       camera.position.copy(r.p);camera.position.y+=2
       camera.lookAt(pass.rows[s+18].p)
       stage.update(s,drive.tick*dt,p)
       shoot(scene,camera,s)
     }
     counts.push({...renderer.info.memory})
   }
   return counts
 },
 inspect(target:number){
   const startTick=drive.tick
   while(read().station<target&&!session.finished&&drive.tick<19000)step(session.preset())
   snap=true;render((drive.tick-startTick)*dt);return report()
 },
 advance(ticks:number){
   for(let i=0;i<ticks&&!session.finished;i++)step(session.preset())
   render(ticks*dt);return report()
 },
 summary:()=>({...session.summary(),maxOffset:maxLateral,maxLaneDistance:Math.max(...session.rows.map(a=>a[3])),maxGrade:Math.max(...pass.rows.map(r=>Math.abs(r.g))),maxBend:Math.max(...pass.rows.map(r=>Math.abs(r.k)))}),
 benchmark(frames:number){
   return new Promise(resolve=>{
     const times:number[]=[],cost:number[]=[]
     let before=0
     function sample(now:number){
       const then=performance.now()
       for(let i=0;i<2;i++)step(session.preset())
       cost.push(performance.now()-then);render(2*dt)
       if(before)times.push(now-before)
       before=now
       if(times.length<frames+12)requestAnimationFrame(sample)
       else resolve({times:times.slice(12),cost:cost.slice(12),end:report()})
     }
     requestAnimationFrame(sample)
   })
 }
}})
if(patient){
  renderer.debug.checkShaderErrors=false
  await rest(renderer)
  await settleScene(renderer,scene)
}
// Warm the first frame before starting the simulation on a cross-page transfer.
// Compile distinct shader families off the visible page without a second target.
if(STORY)story=await (await import('./story/chapter.js')).chapter(telling())
renderer.setScissorTest(true)
renderer.setScissor(0,0,1,1)
car.parked()
for(const s of [37,138,240,350,470,670,1240,1420,1640,1930,2140,3020,3780]){
  const p=pass.rows[s].p
  camera.position.copy(p);camera.position.y+=2
  camera.lookAt(pass.rows[s+20].p)
  car.root.position.copy(p)
  construct(s)
  stage.update(s,0,p)
  if(patient)await rehearse(renderer,()=>shoot(scene,camera,s))
  else shoot(scene,camera,s)
}
construct(1000)
if(story)for(let i=0;i<3;i++){story.warm(i<2);if(i<2){car.root.position.copy(pass.rows[1420].p);camera.position.copy(pass.rows[1420].p);camera.position.y+=3;camera.lookAt(pass.rows[1440].p);stage.update(1420,0,pass.rows[1420].p);shoot(scene,camera,1420,car.root,1)}}
renderer.setScissorTest(false)
if(arrival){
  el('cover').hidden=true
  render(0)
  await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
}else cover()
begin.disabled=false;begin.textContent='Begin drive    →'
const data=await link?.enter()
if(data&&link){
  motor=data.motor
  muted=data.muted;metric=data.metric;preferences()
  cams.index=[0,1,2,4][data.view]??0
  // A restart inside an already active frame must not await a second parent message.
  const retry=new URL(location.href)
  retry.searchParams.delete('journey')
  for(const [key,val] of Object.entries({tour:1,muted:+muted,metric:+metric}))retry.searchParams.set(key,String(val))
  history.replaceState(null,'',retry)
  for(const code of data.held)if(motion.test(code)){
    held.add(code)
  }
  for(const key of data.touches??(data.throttle?['ArrowUp']:[]))inherited.add(key)
  enableSound()
}
if(arrival){
  start(data)
  // start resets the input buffer. Restore the parent's keys only after that reset.
  for(const code of held)controls.down(new KeyboardEvent('keydown',{code}))
  render(0)
}
requestAnimationFrame(frame)
