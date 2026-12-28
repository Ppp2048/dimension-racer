import {steady} from '../series/steady.js'
import {garage} from './garage.js'
import {ruins} from './ruins.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {loadCar} from './car.js'
import {light,phase,sunDir} from './light.js'
import {optics} from './optics.js'
import {frame,ROAD,LENGTH,CAPTURE,ramp,curvature,halfWidth} from './course.js'
import {lay} from '../series/strips.js'
import {cinema} from '../series/cinema.js'
import {shots} from '../series/shots.js'
import {prepareCalmly,rest} from '../series/patient.js'
import {bends,driftZones,hide,hideaways} from '../series/trials.js'
import {arches,pulse} from './encounters.js'
import {singularity} from './singularity.js'
import {fracture,localTime,distortion} from './fracture.js'
import {photographCalmly,brightness} from '../series/surroundings.js'
import {STORY} from './story/on.js'

export async function createWorld(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  r.toneMapping=T.ACESFilmicToneMapping
  r.toneMappingExposure=1.04
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.09,1750)
  scene.fog=new T.FogExp2(0x978da7,.0032)
  const sun=new T.DirectionalLight(0xffcca4,4)
  const fill=new T.HemisphereLight(0xd1ddff,0x696ac7,1.62)
  sun.position.copy(sunDir)
  scene.add(sun,sun.target,fill)
  const mobile=matchMedia('(pointer:coarse)').matches
  let scale=()=>1
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    camera.aspect=w/h
    r.setPixelRatio(scale()*Math.min(devicePixelRatio,Math.sqrt((mobile?980000:2400000)/(w*h))))
    r.setSize(w,h,false)
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  scale=steady(resize)
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const [kit,stone,...cars]=await Promise.all([loader.loadAsync('./rift.glb'),loader.loadAsync('./landforms.glb'),...['porsche','gt','car','gt','car'].map(loadCar)])
  scene.add(...cars.map(c=>c.root))
  // Suspended cars have no physical shadow receiver.
  for(const car of cars)car.root.traverse(mesh=>mesh.castShadow=false)
  const director=cinema(shots.glitch)
  const place=(s,x=0,height=0)=>{
    const f=frame(s,x)
    return new T.Vector3(f.x,f.y+height,f.z)
  }
  const center=place(ROAD,0,14)
  center.z-=26
  await rest(r)
  const reflect=await light(scene,r,sun,kit.scene,center)
  await rest(r)
  const fall=await ruins(scene)
  await rest(r)
  const hole=singularity(scene),stream=await fracture(scene,center,stone.scene,camera)
  const corona=new T.PointLight(0xff9c5a,0,170,1.6)
  scene.add(corona)
  corona.position.copy(center)
  await rest(r)
  const finish=optics(r,scene,camera,STORY)
  // Cars hover just above the current, so raise the strips to meet them.
  const deck=(s,x)=>{const p=frame(s,x);p.y+=.12;return p}
  // A strip launches the car through every arch.
  lay(scene,deck,arches.map(a=>a.s-52),{width:4.6,length:12,tint:0xffa63d})
  if(!STORY)driftZones(scene,deck,bends(420,ROAD-450,curvature,{run:170}),{half:4.6})
  // The field pushes cars off the last three metres, so stay inside it.
  if(!STORY)hide(scene,deck,hideaways(200,ROAD-330,curvature,s=>Math.min(9,halfWidth(s)-2.6)),'glitch',{glow:.25})

  await rest(r)
  function pose(car,d,dt,brake,limited){
    const fly=ramp(d.s,ROAD,LENGTH)
    const p=frame(d.s,d.offset)
    const root=car.root
    root.position.set(p.x,p.y+.23+(limited?0:.07*Math.sin(phase.value*2.3)),p.z)
    root.position.lerp(center,fly**1.35)
    root.position.x+=Math.sin(fly*Math.PI)*fly*(limited?0:4)
    root.rotation.set(p.pitch+fly*.75,-p.h-(d.yaw||0)+fly*fly*(limited?0:2),limited?0:fly*fly*3.3,'YXZ')
    root.scale.setScalar(1-fly**2)
    car.shadowMat.opacity=.28*(1-ramp(fly,0,.13))
    car.damage?.sync(d)
    car.update(d.speed,d.steer,brake,dt)
  }
  // The storm, the low sun and the blue current, as the paint will see them.
  await photographCalmly(r,scene,place(420,0,1.3),cars.map(c=>c.root))
  const rivalsFleet=cars.splice(3,2)
  let last=0
  rivalsFleet.forEach(c=>c.root.userData.rival=true)
  function draw(d,input,dt,time,view,model,{mode,photo,rivals,limited}){
    const {s,offset,speed}=d
    const t=localTime(time,limited)
    const story=draw.story,power=Math.max(ramp(s,ROAD-395,ROAD-140),story?.hole??0)
    const fly=ramp(s,ROAD,LENGTH)
    const collapse=ramp(s,ROAD-270,LENGTH-20)
    phase.value=t
    hole(story?.heart??center,story?.wide??10+5*collapse,t,power,limited)
    stream(limited?0:t,power,collapse)
    fall(s,t,limited)
    corona.intensity=power*880
    sun.intensity=2.84-power*1.26
    fill.intensity=.84-power*.46
    scene.environmentIntensity=.22-power*.13
    brightness(STORY?3.1-power*1.5:2-power*1.2)
    cars.forEach(c=>c.root.visible=false)
    rivalsFleet.forEach(c=>c.root.visible=false)
    const car=cars[model]
    car.root.visible=true
    pose(car,d,dt,input.brake||input.handbrake,limited)
    if(d.finished)d.wheelTravel=car.travel
    rivals.forEach((rival,i)=>{
      if(Math.abs(rival.s-s)>235||rival.s>=LENGTH)return
      rivalsFleet[i].root.visible=true
      pose(rivalsFleet[i],rival,dt,false,limited)
    })
    // The story puts its own people on the road first, then points the camera at them.
    story?.cast(dt,time,car.root)
    const wide=view===1,driver=view>=2
    const target=place(s+9,offset*.91,1.18)
    const bend=Math.abs(Math.sin(frame(s+7).h-frame(s-7).h))
    if(bend>.25)target.lerp(place(s+2,offset,1.9),ramp(bend,.25,.94)*.82)
    const chase=place(Math.min(s,ROAD)-(wide?10.4:8.1),offset*.97-d.yaw*1.2,wide?4.25:2.91)
    camera.position.copy(chase)
    camera.fov=(wide?63:52)+(limited?0:speed*.088)
    if(driver){
      camera.position.copy(place(s+1.78,offset+1.78*d.yaw,1.14))
      target.copy(place(s+12,offset,1.01))
      camera.position.lerp(chase,ramp(s,CAPTURE,ROAD-30))
    }
    if(mode==='cars'||mode==='photo'){
      const [z,x,y]=mode==='cars'?[5,-4,1.53]:[[-5,-4,1.72],[5,4,1.52],[-6,.5,.8],[-1,0,13]][photo]
      camera.position.copy(place(s+z,offset+x,y))
      target.copy(car.root.position)
      target.y+=.67
      target.x-=2*Math.cos(frame(s).h)
      target.z-=2*Math.sin(frame(s).h)
      camera.fov=47
    }else if(s>CAPTURE){
      target.lerp(center,.075*ramp(s,CAPTURE,ROAD))
      if(fly>0){
        camera.position.lerpVectors(place(ROAD-8.1,0,2.91),center,fly**1.65*.72)
        target.lerp(car.root.position.clone().lerp(center,.08),Math.min(1,fly*5))
        camera.fov+=limited?0:fly*19
      }
    }
    // Follow the last rotation out of the vortex into a compressed rear
    // view. Reach the selected camera before physics accepts steering again.
    let afterglow=0
    if(d.thunder&&mode==='play'&&!limited){
      const x=ramp(time,.08,1.18), settle=1-x*x*(3-2*x)
      afterglow=Math.pow(1-ramp(time,.09,1.06),1.75)
      const airborne=Math.pow(1-ramp(time,.03,.81),2)
      const landing=ramp(time,.64,.96)
      const lift=.88*airborne-.072*Math.sin(Math.PI*landing)
      car.root.position.y+=lift
      car.root.rotation.z-=.48*airborne
      car.root.rotation.x+=.19*airborne
      car.shadowMat.opacity*=1-airborne
      // Keep the car at the centre of the opening and ease backwards as
      // the light clears. Lift over the roof on the way to bonnet view.
      camera.position.lerp(place(s-4.62,offset,1.68+lift),settle)
      if(driver)camera.position.y+=1.24*Math.sin(Math.PI*settle)
      target.lerp(place(s+4,offset,1.17+lift),settle)
      camera.fov+=(49-camera.fov)*settle
      sun.intensity+=afterglow*3.2
      fill.intensity+=afterglow*.72
    }
    camera.lookAt(target)
    director.apply(camera,{s,car:car.root.position,forward:place(s+6,0,0).sub(place(s-2,0,0)),dt,ready:!story&&mode==='play'&&!driver&&fly===0&&s<CAPTURE-60&&!(d.thunder&&time<1.3)})
    const shot=story?.view(camera,car.root)
    // Keep the camera relative to the last full-size car. Once the car
    // tumbles into the singularity its local frame is no longer a driving view.
    if(mode==='play'&&fly===0&&s>CAPTURE-100&&(!driver||s<=CAPTURE||!d.lens)){
      const q=car.root.quaternion.clone().invert()
      d.lens={eye:camera.position.clone().sub(car.root.position).applyQuaternion(q).toArray(),
        rotation:q.multiply(camera.quaternion).toArray(),fov:camera.fov}
    }
    if(d.finished&&d.lens)d.lens.exitFov=camera.fov
    const inside=car.sit?.(view===3&&!shot&&mode==='play'&&s<CAPTURE&&!(d.thunder&&time<1.3&&!limited),camera,{dt})
    if(!inside)camera.updateProjectionMatrix()
    const {fold,slip}=distortion(time,limited||mode!=='play',ramp(s,CAPTURE-15,ROAD))
    canvas.style.opacity=String(1-ramp(fly,.83,1))
    const seen=story?.seen
    reflect(camera,seen??s,power,limited,collapse,fold,seen?0:offset,seen?0:speed,slip,time)
    const spill=limited||mode!=='play'?0:pulse(s)
    fill.intensity+=spill*.7
    if(mode==='play'&&arches.some(a=>last<a.s&&s>=a.s&&s-last<25))dispatchEvent(new CustomEvent('sp-whoosh',{detail:.8}))
    last=s
    finish(shot||limited?0:speed,limited?0:fly,Math.max(afterglow,spill*.3),story?.lens)
  }
  draw.prepare=garage(cars,car=>{
    car.root.traverse(mesh=>mesh.castShadow=false)
    scene.add(car.root)
  })
  draw.stage={cars:[...cars,...rivalsFleet].map(c=>c.root),scene,camera,renderer:r,loadCar,center,corona,well:scene.getObjectByName('Singularity')}
  // Ready the first view behind the previous world. See series/patient.js.
  draw.calmly=step=>prepareCalmly(r,scene,step)
  return draw
}
