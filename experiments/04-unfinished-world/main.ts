import {receiver,clockGate} from './passage'
import * as T from 'three'
import { Session,type Sample } from '../strada-adoption/playable/session'
import { Cameras,views } from '../strada-adoption/playable/pass/camera'
import { smooth } from '../strada-adoption/playable/pass/route'
import { Controls } from '../strada-adoption/input'
import { FramePacer } from '../strada-adoption/pacing'
import { Sound } from '../strada-adoption/playable/audio/audio'
import { dt } from '../jolt-vehicle-integration/vehicle'
import { porsche } from '../presentation-prototype/porsche/visual'
import { city } from './city'
import {assembly} from './assembly'
import { bindBook, gate } from './journey'

const query=new URLSearchParams(location.search),test=query.has('test'),arrival=query.get('arrival')==='rift'
const el=(id:string)=>document.getElementById(id)!
const begin=el('start') as HTMLButtonElement,dialog=document.querySelector('dialog')!
const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.15,520)
const canvas=document.querySelector('canvas')!
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unknown'
let limited=query.get('limited')==='1',muted=query.get('muted')==='1'
const link=receiver(query)
const tour=!!link||query.get('tour')==='1'
let next:ReturnType<typeof clockGate>
const held=new Set<string>()
let inherited=false
const fingers=new Set<number>()
function release(){
  inherited=false
  if(!fingers.size)next?.release()
}
function clearInput(){
  fingers.clear();held.clear();controls.clear();release()
}
const motion=/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Space)$/
let metric=query.get('metric')!=='0'
const sound=new Sound(),cams=new Cameras(),controls=new Controls(),pacer=new FramePacer()
function preferences(){
  el('quality').textContent=limited?'720p cap':'Native'
  el('audio').textContent=muted?'Sound off':'Sound on'
  sound.muted=muted;sound.apply()
}
function resize(){
  renderer.setPixelRatio(limited?Math.min(1,Math.sqrt(1280*720/(innerWidth*innerHeight))):1)
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
el('quality').onclick=()=>{limited=!limited;preferences();resize()}
el('audio').onclick=()=>{muted=!muted;preferences()}
preferences();window.addEventListener('resize',resize);resize()
const session=new Session('B','pass')
const pass=session.alpine!,journey=bindBook(pass)
const [stage,car]=await Promise.all([city(scene,pass,renderer.extensions.has('WEBGL_multi_draw')&&!(test&&query.has('instanced'))),porsche(),session.init()]).catch(error=>{link?.fail();throw error})
const drive=session.d,glass:T.Mesh[]=[]
scene.add(car.root)
car.root.traverse(o=>{
 if(o instanceof T.Mesh){
   if(o.material.name==='Thermal glazing')glass.push(o)
   o.castShadow=false
   // Keep the original paint and textures. Grade the reflected light and LEDs for this chapter.
   o.material.onBeforeCompile=(shader:T.WebGLProgramParametersWithUniforms)=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       float l=dot(outgoingLight,vec3(.26,.62,.12));
       outgoingLight=mix(vec3(1.04,1.,.95)*l,outgoingLight,.28);
       #include <opaque_fragment>`)
   }
 }
 if(o instanceof T.SpotLight)o.color.setHex(0xfff4e2)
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
    o.material.envMap=reflection;o.material.envMapIntensity=.42
  }
})
const construct=assembly(car.root)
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
let state:'cover'|'driving'|'paused'|'finished'|'crossing'='cover',assist=true,recover=false
let clock=0,last=0,acc=0,snap=true,auto=arrival,disposed=false,encounter:ReturnType<typeof stage.update>=null
let locks=0,maxLateral=0
function render(seconds:number){
  const d=read(),s=d.station,time=drive.tick*dt,a=drive.car
  const view=cams.position(camera,drive,seconds,snap)
  snap=false;car.update(a,seconds);car.root.visible=view.visible
  for(const o of glass)o.visible=!view.interior
  const r=pass.rows[Math.round(s)]
  build=construct(s)
  silhouette.castShadow=build.shell>.67
  const offset=(a.pose.p.x-r.p.x)*Math.cos(r.a)+(a.pose.p.z-r.p.z)*Math.sin(r.a)
  shade.position.copy(a.pose.p)
  shade.position.y=r.p.y+r.g*(s-Math.round(s))+offset*r.b+.039
  shade.material.uniforms.weight.value=(.16+.41*build.wheels+.43*build.shell)*(1-smooth(.76,1.78,a.pose.p.y-shade.position.y))
  shade.rotation.set(-Math.PI/2+r.g,-r.a,r.b,'YXZ')
  encounter=stage.update(s,time,a.pose.p,arrival,cams.look.enabled)
  if(encounter&&cams.index<=1&&!cams.look.enabled){
    const k=encounter.blend
    const sweep=smooth(1930,1961,s)*(1-smooth(1965,2012,s))
    const arm=1.41+5.79*sweep
    camera.position.x+=k*(2.34*Math.cos(r.a)-arm*Math.sin(r.a))
    camera.position.z+=k*(2.34*Math.sin(r.a)+arm*Math.cos(r.a))
    camera.position.y-=.66*k
    camera.rotateY((.181-.075*sweep)*k);camera.rotateX((.198+.149*sweep)*k)
    camera.fov+=12*k;camera.updateProjectionMatrix()
  }
  const flash=arrival?1-smooth(90,117,s):smooth(81,90,s)*(1-smooth(90,112,s))
  el('flash').style.opacity=String(Math.max(flash,smooth(gate-9,gate+13,s)))
  renderer.render(scene,camera)
  el('hud').classList.toggle('night',s<90)
 el('title').textContent=d.dimension==='lost-ages'?'05 / Lost Ages boundary':d.dimension==='unfinished-world'?'04 / Unfinished World':'03 / Event horizon'
  el('speed').textContent=String(Math.round(Math.abs(a.speed)*(metric?3.6:2.23694)))
  el('unit').textContent=metric?'km/h':'mph'
  el('gear').textContent=String(session.run.motor.gear<0?'R':session.run.motor.gear||'N')
  el('data').textContent=(assist?'Assist':'Manual')+'  /  '+time.toFixed(1)+' s'+(muted?'  /  Mute':'')
  el('cycle').textContent=views[cams.index]+' · C'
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
  renderer.render(scene,camera)
}
function reset(){
  controls.clear();cams.clear();pacer.reset();last=acc=0;snap=true;recover=false
}
let activeAudio=false
function enableSound(){
 if(!activeAudio&&!muted){activeAudio=true;void sound.start('worklet')}
}
function start(){
  if(state!=='cover')return
  if(!arrival)enableSound()
  else {
    // Prepare the paper world's own suspension and tyre contacts.
    // Run the short capture under the whiteout before exposing the exit.
    while(read().station<93&&drive.tick<1200)step(session.preset())
    session.run.motor.clearEvents()
  }
  el('cover').hidden=true;el('hud').hidden=false
  state='driving';reset()
}
function pause(kind='Paused'){
 if(dialog.open)return
 if(state==='driving'){state=session.finished?'finished':'paused';clearInput();sound.pause();reset()}
 dialog.querySelector('h2')!.textContent=kind
 el('resume').textContent=state==='cover'?'Back':'Resume'
 el('resume').hidden=state==='finished'
 el('again').hidden=state==='cover'
 el('keys').hidden=kind==='Route'||state==='finished'
 el('map').textContent=kind==='Route'?'03 · Rift → 04 · Unfinished World → 05 · Lost Ages   /   '+Math.round(read().station)+' m':state==='finished'? (drive.tick*dt).toFixed(2)+' s   /   3.88 km':''
 dialog.showModal()
}
dialog.onclose=()=>{
 if(state==='paused'){reset();state='driving';sound.resume()}
 if(state==='finished')location.reload()
}
function command(code:string){
 if(code==='KeyC'){cams.index=(cams.index+1)%views.length;snap=true;pacer.reset()}
 if(['KeyQ','KeyE','KeyB'].includes(code))cams.held.add(code)
 if(code==='KeyL')car.toggle()
 if(code==='KeyV'){muted=!muted;preferences();enableSound()}
 if(code==='KeyF')assist=!assist
 if(code==='KeyR')recover=true
}
controls.bind(el('touch'))
el('touch').addEventListener('pointerdown',e=>{
  if((e.target as Element).closest('[data-key="KeyW"]'))fingers.add(e.pointerId)
})
for(const name of ['pointerup','pointercancel','lostpointercapture'] as const){
  window.addEventListener(name,e=>{
    if(fingers.delete(e.pointerId)&&!fingers.size&&!inherited)next?.release()
  },true)
}
link?.onRelease(release)
begin.onclick=start
el('how').onclick=()=>pause('Controls')
el('pause').onclick=()=>pause()
el('resume').onclick=()=>dialog.close()
el('again').onclick=()=>location.reload()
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
 sound.pause()
 el('flash').style.opacity='1'
 el('hud').hidden=true
 const ok=await next!.cross(()=>({
   speed:drive.car.speed,held:[...held],throttle:inherited||fingers.size>0,
   muted,metric,view:cams.index===1?1:0
 }))
 if(!ok){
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
 if(tour&&url&&!sent){
   const d=read()
   if(d.station>=2350&&!next)next=clockGate(url,limited)
   if(next&&d.dimension==='lost-ages')void leave()
   return
 }
 if(!url||sent||read().dimension!=='lost-ages')return
 if(!URL.canParse(url,location.href))return
 const target=new URL(url,location.href)
 if(!['https:','http:'].includes(target.protocol)||target.origin===location.origin&&target.pathname===location.pathname)return
 for(const [key,value] of Object.entries({arrival:'paper',car:'0',muted:+muted,metric:+metric,limited:+limited}))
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
 acc+=elapsed
 const live=controls.read(command)
 if(inherited)live.gas=1
 if(auto&&(read().station>102||live.gas||live.turn))auto=false
 while(acc>=dt&&!session.finished){
   step(auto?session.preset():{...live,assist,recover,choice:-1});acc-=dt
 }
 if(pacer.present(now,0))render(elapsed)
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
   renderer.render(scene,camera)
 },
 replayScenery(){
   const p=drive.car.pose.p,counts=[]
   for(let lap=0;lap<4;lap++){
     for(const s of [45,195,493,720,1270,1385,1660,1930,2170,2630,3060,3250,3810]){
       const r=pass.rows[s]
       camera.position.copy(r.p);camera.position.y+=2
       camera.lookAt(pass.rows[s+18].p)
       stage.update(s,drive.tick*dt,p)
       renderer.render(scene,camera)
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
// Warm the first frame before starting the simulation on a cross-page transfer.
// Compile distinct shader families off the visible page without a second target.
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
  renderer.render(scene,camera)
}
construct(1000)
renderer.setScissorTest(false)
if(arrival){
  el('cover').hidden=true
  render(0)
  await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
}else cover()
begin.disabled=false;begin.textContent='Begin drive    →'
if(link){
  const data=await link.enter()
  muted=data.muted;metric=data.metric;preferences()
  cams.index=data.view===1?1:0
  // A restart inside an already active frame must not await a second parent message.
  const retry=new URL(location.href)
  retry.searchParams.delete('journey')
  for(const [key,val] of Object.entries({tour:1,muted:+muted,metric:+metric}))retry.searchParams.set(key,String(val))
  history.replaceState(null,'',retry)
  for(const code of data.held)if(motion.test(code)){
    held.add(code)
  }
  inherited=!!data.throttle
  enableSound()
}
if(arrival){
  start()
  // start resets the input buffer. Restore the parent's keys only after that reset.
  for(const code of held)controls.down(new KeyboardEvent('keydown',{code}))
  render(0)
}
requestAnimationFrame(frame)
