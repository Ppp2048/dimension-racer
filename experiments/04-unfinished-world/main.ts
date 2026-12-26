import * as T from 'three'
import { Session,type Sample } from '../strada-adoption/playable/session'
import { Cameras,views } from '../strada-adoption/playable/pass/camera'
import { smooth } from '../strada-adoption/playable/pass/route'
import { Controls } from '../strada-adoption/input'
import { FramePacer } from '../strada-adoption/pacing'
import { Sound } from '../strada-adoption/playable/audio/audio'
import { dt } from '../jolt-vehicle-integration/vehicle'
import {seatCamera,tourCar,changeRig} from '../dimension-loop/vehicle'
import {moving,forwardMotor,motorMuted,motorState,linked,enter,leave,model,warm,protectFlyby,observe,painted} from '../dimension-loop/link'
import {pauseMenu,crossingMenu} from '../dimension-loop/pause'
import {inherit} from '../dimension-loop/jolt'
import { city } from './city'
import {prime,breathe,drain} from '../dimension-loop/prepare-view.mjs'
import {vista} from '../dimension-loop/monuments'
import {condition} from '../dimension-loop/damage'
import {instruments} from '../dimension-loop/instruments'
import {archiveLens,boreLight} from '../dimension-loop/vault.mjs'
import {assembly} from './assembly'
import {rubber} from '../dimension-loop/rubber'
import {roadFinish,roadShade} from '../dimension-loop/road-shade'
import {analogueFace,speedometer} from '../dimension-loop/speedometer'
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
let metric=query.get('metric')!=='0'
const speedDial=linked?speedometer():undefined
const gauges=instruments(),sound=new Sound(forwardMotor),cams=new Cameras(),controls=new Controls(),pacer=new FramePacer()
function preferences(){
  el('quality').textContent=limited||linked&&!query.has('native')?'720p cap':'Native'
  el('audio').textContent=muted?'Sound off':'Sound on'
  sound.muted=muted;sound.apply();motorMuted(muted)
}
function resize(){
  renderer.setPixelRatio((limited||linked&&!query.has('native'))?Math.min(1,Math.sqrt(1280*720/(innerWidth*innerHeight))):1)
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
el('quality').onclick=()=>{limited=!limited;if(!limited)query.set('native','1');preferences();resize()}
el('audio').onclick=()=>{muted=!muted;preferences()}
preferences();window.addEventListener('resize',resize);resize()
const session=new Session('B','pass')
const pass=session.alpine!,journey=bindBook(pass,linked)
const [stage,car]=await Promise.all([city(scene,pass,renderer.extensions.has('WEBGL_multi_draw')&&!(test&&query.has('instanced'))),tourCar(),session.init()])
const drive=session.d,glass:T.Mesh[]=[],colour={value:.28}
scene.add(car.root)
function bindPaint(){
  glass.length=0
  car.root.traverse(o=>{
   if(o instanceof T.Mesh){
     if(['Thermal glazing','Obsidian glass','Glass'].includes(o.material.name))glass.push(o)
     o.castShadow=false
     // Keep the original paint and textures. Grade the reflected light and LEDs for this chapter.
     o.material.onBeforeCompile=(shader:T.WebGLProgramParametersWithUniforms)=>{
       shader.uniforms.chromatic=colour
       shader.fragmentShader='uniform float chromatic;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         float l=dot(outgoingLight,vec3(.26,.62,.12));
         outgoingLight=mix(vec3(1.04,1.,.95)*l,outgoingLight,chromatic);
         #include <opaque_fragment>`)
     }
   }
   if(o instanceof T.SpotLight)o.color.setHex(0xfff4e2)
  })
  if(linked)roadFinish(car.root)
}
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
function fitPaper(){
  bindPaint()
  car.root.traverse(o=>{
    if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial){
      o.material.envMap=reflection;o.material.envMapIntensity=.42
    }
  })
  return assembly(car.root)
}
let construct=fitPaper()
let build=construct(1000)
const shade=new T.Mesh(new T.PlaneGeometry(3.8,6.5),new T.ShaderMaterial({
 uniforms:{weight:{value:1}},transparent:true,depthWrite:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float weight; varying vec2 u;void main(){vec2 p=abs(u-.5)*vec2(3.27,2.8);gl_FragColor=vec4(.09,.072,.06,weight*.79*(1.-smoothstep(.54,1.24,length(p*p))));}'
}))
if(linked)roadShade(shade)
scene.add(shade)
// Submit one lower shell instead of the interior and detailed tyres to the shadow map.
const silhouette=new T.Mesh(new T.BoxGeometry(1.87,.91,4.44),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
silhouette.position.set(0,-.12,0)
silhouette.castShadow=!linked
if(!linked)car.root.add(silhouette)
let lightCar=linked?boreLight(car.root):undefined
const read=()=>journey.cursor(drive)
const scuffs=linked?rubber(scene):undefined
let state:'cover'|'driving'|'paused'|'finished'='cover',assist=true,recover=false
let clock=0,last=0,acc=0,snap=true,auto=arrival,disposed=false,encounter:ReturnType<typeof stage.update>=null
let locks=0,maxLateral=0
let flight:Awaited<ReturnType<typeof import('../dimension-loop/space-flight').spaceFlight>>|undefined
const preview=query.get('flight')==='preview'
function render(seconds:number){
  const d=read(),s=d.station,time=drive.tick*dt,a=drive.car
  lightCar?.(s-gate)
  const view=cams.position(camera,drive,seconds,snap)
  if(linked){
    if(view.interior)seatCamera(camera,a.pose.q)
    vista(camera,cams,a.pose.p,'paper',s,limited)
    archiveLens(camera,cams,a.speed,s-gate)
    gauges(drive,car.root,sound)
    el('speed').textContent=speedDial!(car.root,a.speed,metric,session.run.motor.gear)
  }
  snap=false;car.update(a,seconds)
  if(linked)car.root.children[0].visible=view.visible
  else car.root.visible=view.visible
  for(const o of glass)o.visible=!view.interior
  const r=pass.rows[Math.round(s)]
  // A linked arrival is already inside the drawing. Keep the silhouette
  // sketched from the first revealed frame through the original build stages.
  colour.value=flight?.active?1-.72*smooth(.43,.69,flight.progress):.28
  build=construct(flight?.active?flight.assembly:linked&&arrival?Math.max(90,s):s)
  if(linked){
    const dial=analogueFace(car.root)
    if(dial)dial.visible=build.shell>.67
  }else silhouette.castShadow=build.shell>.67
  const offset=(a.pose.p.x-r.p.x)*Math.cos(r.a)+(a.pose.p.z-r.p.z)*Math.sin(r.a)
  shade.position.copy(a.pose.p)
  shade.position.y=r.p.y+r.g*(s-Math.round(s))+offset*r.b+.039
  shade.material.uniforms.weight.value=(.16+.41*build.wheels+.43*build.shell)*(1-smooth(.76,1.78,a.pose.p.y-shade.position.y))
  shade.rotation.set(-Math.PI/2+r.g,-r.a,linked?0:r.b,'YXZ')
  if(linked)shade.rotateY(-r.b)
  encounter=stage.update(s,time,a.pose.p,arrival,cams.look.enabled,limited)
  if(encounter&&cams.index<=1&&!cams.look.enabled){
    const k=encounter.blend
    const sweep=smooth(1930,1961,s)*(1-smooth(1965,2012,s))
    const arm=linked?4.28+11.1*sweep:1.41+5.79*sweep
    camera.position.x+=k*(2.34*Math.cos(r.a)-arm*Math.sin(r.a))
    camera.position.z+=k*(2.34*Math.sin(r.a)+arm*Math.cos(r.a))
    camera.position.y-=.66*k
    camera.rotateY((.181-.075*sweep)*k);camera.rotateX((linked?.243+.17*sweep:.198+.149*sweep)*k)
    camera.fov+=12*k;camera.updateProjectionMatrix()
  }
  const flash=arrival?1-smooth(90,117,s):smooth(81,90,s)*(1-smooth(90,112,s))
  el('flash').style.opacity=String(linked?0:Math.max(flash,smooth(gate-9,gate+13,s)))
  if(flight?.active){
    flight.draw(renderer,scene,camera,car.root)
    el('hud').style.opacity=String(smooth(.86,1,flight.progress))
    canvas.style.filter='saturate('+(1-smooth(.43,.70,flight.progress)*(1-smooth(.83,1,flight.progress)))+')'
  }else renderer.render(scene,camera)
  if(linked&&s>gate-80)el('hud').style.opacity=String(1-smooth(gate-80,gate-24,s))
  el('hud').classList.toggle('night',s<90||linked&&s>gate-290)
 el('title').textContent=d.dimension==='lost-ages'?'05 / Lost Ages boundary':d.dimension==='unfinished-world'?'04 / Unfinished World':'03 / Event horizon'
  if(!linked)el('speed').textContent=String(Math.round(Math.abs(a.speed)*(metric?3.6:2.23694)))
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
  else if(!linked){
    // The Tour URL carries preferences but no transferable Jolt pose.
    // Run the short capture under the whiteout before exposing the exit.
    while(read().station<93&&drive.tick<1200)step(session.preset())
    session.run.motor.clearEvents()
  }
  el('cover').hidden=true;el('hud').hidden=false
  state='driving';reset()
}
async function swap(index:number){
  await changeRig(car,index)
  construct=fitPaper()
  lightCar=boreLight(car.root)
  if(flight?.active)flight.refit()
  render(0)
  await drain(renderer)
}
function pause(kind='Paused'){
 if(dialog.open)return
 if(state==='driving'){state=session.finished?'finished':'paused';sound.pause();reset()}
 if(linked&&kind!=='Route'){
   pauseMenu({world:'paper',done:state==='finished',muted,metric,assist,
     swap:flight?.active||journey.locked?undefined:swap,
     resume(){if(state==='paused'){reset();state='driving';enableSound();sound.resume()}},
     change(key){
       if(key==='assist')assist=!assist
       if(key==='sound'){muted=!muted;preferences()}
       if(key==='units')metric=!metric
     }})
   return
 }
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
 if(state==='finished')el('again').click()
}
function command(code:string){
 if(code==='KeyC'){cams.index=(cams.index+1)%views.length;snap=true;pacer.reset()}
 if(['KeyQ','KeyE','KeyB'].includes(code))cams.held.add(code)
 if(code==='KeyL')car.toggle()
 if(code==='KeyV'){muted=!muted;preferences();enableSound()}
 if(code==='KeyF')assist=!assist
 if(code==='KeyR'){if(linked)condition(drive).repair();if(!flight?.active)recover=true}
}
controls.bind(el('touch'))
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
 enableSound();controls.down(e)
}
window.onkeyup=e=>{controls.up(e.code);cams.held.delete(e.code)}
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
 scuffs?.step(drive,!flight?.active&&!journey.locked&&drive.course.dimension==='unfinished-world')
 if(input.recover)snap=true
 recover=false
}
let sent=false
function handoff(url:string|undefined=import.meta.env.VITE_LOST_AGES_URL){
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
 const elapsed=last?(now-last)/1000:0;last=now
 if(elapsed>2&&drive.tick>0)return pause()
 if(elapsed>2){last=now;return}
 // The flight begins outside the simulation. Release the same incoming
 // velocity into the existing fixed-step arrival for the last part of descent.
 if(flight?.active){
   flight.advance(elapsed,sound)
   if(flight.progress<.63){render(0);return}
   if(!flight.active){canvas.style.filter='';el('hud').style.opacity=''}
 }
 acc+=elapsed
 const live=controls.read(command)
 if(auto&&(read().station>102||live.gas||live.turn))auto=false
 while(acc>=dt&&!session.finished){
   step(auto?session.preset():{...live,assist,recover,choice:-1});acc-=dt
   if(linked&&read().station>=gate)break
 }
 if(pacer.present(now,0)||linked&&read().station>=gate){
   moving(drive.car.speed)
   render(elapsed)
 }
 if(sound.mode!=='off')sound.update(drive,session.run.motor,camera,cams.index===4&&!cams.look.rear)
 session.run.motor.clearEvents()
 if(linked){
   const point=read()
   if(point.station>24&&!flight?.active)warm(model,limited)
   protectFlyby(point.station)
   if(point.station>=gate){
     state='finished';sound.pause()
     crossingMenu('paper',muted,metric,assist)
     const a=drive.car,road=pass.rows[gate],{p,velocity,q,spin}=a.pose
     const side=new T.Vector3(Math.cos(road.a),0,Math.sin(road.a))
     const heading=Math.PI-road.a-a.yaw
     leave({model,motor:motorState(session.run.motor),damage:condition(drive).save(),view:cams.index,limited,muted,metric,assist},a.speed,session.run.motor.gear,{
       lateral:side.dot(p.clone().sub(road.p)),yaw:Math.atan2(Math.sin(heading),Math.cos(heading)),
       side:side.dot(velocity),steer:a.steer,roll:new T.Euler().setFromQuaternion(q,'YXZ').z,turn:spin.y
     })
     return
   }
 }else handoff()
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
  // Keep the next chapter's material setup out of one long synchronous draw.
  // Compile once per lighting regime, yielding between the remaining probes.
  if(linked&&(s===37||s===1420||s===3780))await prime(renderer,scene,camera,null,7)
  renderer.render(scene,camera)
  if(linked){await drain(renderer);await breathe()}
}
construct(1000)
if(linked&&arrival&&query.has('flight')&&!limited){
  const {spaceFlight}=await import('../dimension-loop/space-flight')
  flight=await spaceFlight(shade.geometry,car.root)
  flight.draw(renderer,scene,camera,car.root)
  await drain(renderer)
}
renderer.setScissorTest(false)
if(arrival){
  el('cover').hidden=true
  render(0)
  await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
}else cover()
begin.disabled=false;begin.textContent='Begin drive    →'
observe(()=>({scuffs:scuffs?.inspect(),position:drive.car.pose.p.toArray(),rotation:drive.car.pose.q.toArray(),assist,rpm:session.run.motor.rpm,gear:session.run.motor.gear,flight:flight&&{progress:flight.progress,played:flight.played},damage:condition(drive).save(),s:read().station,speed:drive.car.speed,model,mode:state,rig:car.telemetry(),locked:journey.locked,ticks:drive.tick,contacts:drive.car.contact,steer:drive.car.steer,recoveries:drive.recoveries,camera:{index:cams.index},render:{size:[canvas.width,canvas.height]}}))
if(linked){
  canvas.setAttribute('aria-label','Drive through Unfinished World')
  const incoming=await enter(undefined,swap)
  assist=incoming.assist??!query.has('manual')
  // Only the assisted route and the stand-alone film preview feed a preset.
  // In manual mode the inherited momentum carries the car through touchdown.
  auto=auto&&(assist||preview)
  muted=incoming.muted;metric=incoming.metric;limited=incoming.limited;cams.index=incoming.view
  if(limited||(!preview&&!incoming.speed))flight=undefined
  preferences();resize();start();inherit(drive,controls,incoming,session.run.motor)
  if(flight&&preview){
    const play=document.createElement('button')
    play.textContent='Play space flight'
    play.style.cssText='position:fixed;z-index:50;left:50%;bottom:21%;transform:translateX(-50%);border-radius:24px;padding:14px 26px;background:#edf6ff;color:#17223b;font:600 16px system-ui;cursor:pointer'
    document.body.append(play)
    render(0);painted()
    await new Promise<void>(done=>{play.onclick=()=>{enableSound();play.remove();done()}})
  }else{enableSound();render(0);painted()}
}else if(arrival)start()
requestAnimationFrame(frame)
