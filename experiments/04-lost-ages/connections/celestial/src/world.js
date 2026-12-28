import {steady} from '../series/steady.js'
import {distance,trim} from './reflection.js'
import {LEAD,ramp,FILM_ASPECT,START} from './finale.js'
import {stageFinale} from './storm.js'
import * as T from 'three'
import {garage} from './garage.js'
import {stradaCar} from './strada-car.js'
import { loadCar, bodyReflections } from './car.js'
import { escarpments } from './escarpments.js'
import { geology,surface } from './geology.js'
import { loadCitadel } from './citadel.js'
import { cloudSteps,skyVolumes } from './firmament.js'
import { probeSky,atmosphere } from './sky.js'
import { layRoad } from './road.js'
import { buildLandmarks, loadFigure } from './landmarks.js'
import {asset} from './assets.js'
import { optics } from './optics.js'
import { frame,curvature } from './course.js'
import { STORY } from './route.js'
import {lay,straights} from '../series/strips.js'
import {bends,driftZones,hide,hideaways} from '../series/trials.js'
import {flock} from '../series/flocks.js'
import {cinema} from '../series/cinema.js'
import {shots} from '../series/shots.js'
import {calmly,patient,prepareCalmly,rehearse,rest,settleScene} from '../series/patient.js'

async function loadTextures() {
  const loader=new T.TextureLoader()
  const textures={}
  await Promise.all(['road','road-n','road-orm','schist','schist-n'].map(async key=>{
    const path=key+'.webp'
    const map=await loader.loadAsync(asset(path))
    if(!key.endsWith('-n') && key!=='road-orm')map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=8
    textures[key]=map
  }))
  return textures
}

function driftingAsh(scene) {
  const positions=[]
  for(let j=0;j<650;j++){
    positions.push(39*Math.sin(913*j),6+9*Math.sin(341*j),-26+36*Math.cos(173*j))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const motes=new T.Points(geo,new T.PointsMaterial({color:0xffeac1,size:.044,opacity:.72,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  scene.add(motes)
  return (p,t)=>{
    motes.position.set(p.x+Math.sin(t*.36),p.y+Math.sin(t*.61),p.z)
    const attr=geo.attributes.position
    for(let i=0;i<attr.count;i++)attr.setZ(i,10-((i*61.754-p.s+5000)%72))
    attr.needsUpdate=true
  }
}

export async function createWorld(canvas,video,vehicle=null) {
  // The scene is smoothed in its own buffer. The page only receives the
  // finished picture, so smoothing that again would change nothing.
  const trial=document.createElement('canvas').getContext('webgl2')
  const smooth=!trial?.getExtension('EXT_color_buffer_float')
  trial?.getExtension('WEBGL_lose_context')?.loseContext()
  const renderer=new T.WebGLRenderer({canvas,antialias:smooth,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene()
  scene.fog=new T.FogExp2(0xa193aa,.00355)
  const camera=new T.PerspectiveCamera(50,1,.09,1750)
  let scale=()=>1
  function resize() {
    const width=canvas.clientWidth, height=canvas.clientHeight
    if(!width||!height)return
    camera.aspect=width/height
    renderer.setPixelRatio(scale()*Math.min(devicePixelRatio,Math.sqrt((matchMedia('(pointer:coarse)').matches?1150000:2900000)/(height*width))))
    renderer.setSize(width,height,false)
  }
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener("resize",resize)
  resize()
  scale=steady(resize)
  const [fleet,textures]=await Promise.all([
    Promise.all([vehicle?vehicle.then(stradaCar):loadCar('porsche'),loadCar('gt'),loadCar('car')]),loadTextures()
  ])
  const rivals=await Promise.all(['gt','car'].map(loadCar))
  rivals.forEach(({root},i)=>{
    root.traverse(o=>{
      if(o.material?.name==='Pearl')o.material.color.set(i?0xac3115:0x156398)
    })
    root.visible=false
    scene.add(root)
  })
  const stormLight=new T.Color(0xb4d0dc)
  const sun = new T.DirectionalLight(0xffe3be,3.45)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:108})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.012
  sun.shadow.bias=-.00022
  const fill=new T.DirectionalLight(0xc2daff,.95)
  fill.position.set(5,3,6)
  scene.add(sun,sun.target,fill,new T.HemisphereLight(0xc6d4ff,0x9b88a7,.82))
  sun.position.set(-30,22,-12)
  const divide=new T.Group()
  scene.add(divide)
  const figure=loadFigure(),scans=geology()
  const [landmarks,cities,cliffs,marble]=await Promise.all([
    buildLandmarks(divide,textures,figure),loadCitadel(divide,textures,figure),
    escarpments(divide,scans),surface('marble_01')
  ])
  await rest(renderer)
  const weather=skyVolumes(divide,await calmly(cloudSteps()))
  const ash=driftingAsh(divide)
  await rest(renderer)
  landmarks(0,0)
  cities(0,0)
  cliffs(0)
  if(patient){
    // The sky probe looks all around at once. Ready what it sees beforehand.
    renderer.debug.checkShaderErrors=false
    await settleScene(renderer,scene)
    const at=frame(0),scout=new T.CubeCamera(.15,1750,new T.WebGLCubeRenderTarget(16,{type:T.HalfFloatType}))
    scout.position.set(at.x,at.y+1.15,at.z)
    await rehearse(renderer,()=>scout.update(renderer,scene))
    scout.renderTarget.dispose()
  }
  await rest(renderer)
  scene.environment=probeSky(scene,renderer,frame(0))
  scene.environmentIntensity=.6
  scene.fog.color.set(0x847e98)
  scene.fog.density=.0023
  sun.intensity=4.3
  fill.intensity=.34
  await rest(renderer)
  const reflect=layRoad(divide,textures,scene,marble)
  await rest(renderer)
  // Leave the storm and the scripted finale clear.
  lay(divide,frame,straights(170,START-330,curvature),{width:3.6,tint:0x1f6dff,plate:.95})
  if(!STORY){
  driftZones(divide,frame,bends(260,START-420,curvature),{half:4.9})
  hide(divide,frame,hideaways(200,START-330,curvature,()=>4.3),'celestial')
  }
  // White doves with gilded wings rest on the wind beside the causeway.
  flock(divide,frame,[[215,-15,4],[640,16,5],[1090,-16,4],[1530,17,6],[2010,-17,5],[2440,15,4]],{count:26,size:1.7,body:0xf6f1ff,tip:0xe0a83c})
  rivals.forEach(c=>c.root.userData.rival=true)
  scene.add(...fleet.map(c=>c.root))
  const brakeGlow=new T.PointLight(0xff1a05,1.1,3)
  brakeGlow.position.set(0,.19,2.67)

  fleet[0].bindSun?.(sun.shadow)
  await rest(renderer)
  const polish=bodyReflections(renderer,scene,fleet)
  atmosphere(scene)
  const storm=stageFinale(scene,weather.field)
  await rest(renderer)
  // Light only adds up, so both faces of a glow can be drawn at once. Two
  // turns would set the material up again for each, in every pass.
  scene.traverse(o=>{if(o.material?.blending===T.AdditiveBlending)o.material.forceSinglePass=true})
  const finish=optics(renderer,scene,camera,video)
  const target=new T.Vector3(),focus=new T.Vector3()
  const director=cinema(shots.celestial)
  const place=(s,x,y=0)=>{
    const p=frame(s,x)
    return new T.Vector3(p.x,p.y+y,p.z)
  }
  function draw(drive,input,dt,time,view,model=0,options={}){
    const car=fleet[model]
    fleet.forEach(entry=>entry.root.visible=entry===car)
    if(brakeGlow.parent!==car.root)car.root.add(brakeGlow)
    // Continue the moving background through the first few film frames.
    // Only the rendered pose advances. The simulation remains parked.
    if(drive.finale?.phase==='clip'&&options.mode==='play'){
      const elapsed=drive.finale.overlap||0
      drive={...drive,s:drive.s+drive.speed*elapsed}
      time+=elapsed
    }
    const {s,offset,speed,impact,steer,yaw}=drive
    const p=frame(s,offset)
    car.root.position.set(p.x,p.y+.006,p.z)
    car.root.rotation.set(p.pitch,-p.h-yaw,-steer*speed*.00038,'YXZ')
    rivals.forEach((rival,i)=>{
      const r=options.rivals?.[i]
      rival.root.visible=!!r&&r.s>s-3&&r.s<s+245
      if(!rival.root.visible)return
      const q=frame(r.s,r.offset)
      rival.root.position.set(q.x,q.y+.006,q.z)
      rival.root.rotation.set(q.pitch,-q.h,0,'YXZ')
      rival.update(r.speed,r.steer,false,dt)
      if(Math.abs(r.s-s)<4.55&&Math.abs(r.offset-offset)<2.18)rival.root.visible=false
    })
    // The story puts its own people on the road first, then points the camera at them.
    const story=draw.story,seen=story?.cast(dt,time,car.root)??s
    const brake=Boolean(input.brake||input.handbrake)
    brakeGlow.intensity=brake?1.06:.17
    const framing=drive.finale&&options.mode==='play'?ramp(drive.finale.time,0,LEAD):0
    const weatherFront=options.tour&&options.mode==='play'?ramp(s,START-212,START):0
    const tempest=.74*weatherFront+.26*framing
    const entry=drive.entry
    if(entry&&options.mode==='play')entry.age+=dt
    const spill=entry?1-T.MathUtils.smoothstep(entry.age,0,2.4):0
    const veil=entry?1-T.MathUtils.smoothstep(entry.age,0,.78):0
    car.damage?.sync(drive)
    car.update(speed,steer,brake,dt,tempest,drive.wheels,drive.surface,spill)
    if(drive.wheels)delete drive.wheels
    scene.environmentIntensity=.75-.66*tempest-.32*spill
    weather.update(time,tempest)
    const crossing=landmarks(seen,time,options.tour)
    cities(seen,time)
    cliffs(seen)
    ash({...p,s},time)
    const shadow=sun.shadow.camera
    const radius=drive.finale?53:44
    if(shadow.right!==radius){
      Object.assign(shadow,{left:-radius,right:radius,top:radius,bottom:-radius})
      shadow.updateProjectionMatrix()
    }
    if(seen===s)focus.copy(car.root.position)
    else focus.copy(frame(seen))
    sun.target.position.copy(focus)
    sun.color.set(0xffd096).lerp(stormLight,tempest)
    sun.position.copy(sun.target.position).add(new T.Vector3(23,19,-43))
    const portrait=camera.aspect<1
    if(options.mode&&options.mode!=='play'){
      const photo=options.mode==='photo'
      const views=[[-5.2,3.24,1.46],[5.26,3.24,1.16],[-5.7,-.78,.71],[-1.1,1.21,8.5]]
      const [distance,side,lift]=photo?views[options.photo]:[-5.98,1.38,1.81]
      const nearSide=Math.min(4.4,Math.max(-4.4,offset+side))
      camera.position.copy(place(s+distance,nearSide,lift))
      target.copy(place(s+.16,offset+(photo||portrait?0:-1.72),portrait?1.33:.97))
      camera.fov=photo&&options.photo===3?51:portrait?57:Math.max(38,2*Math.atan(.59/camera.aspect)*180/Math.PI)
    } else {
      const shake=options.limited?0:impact*Math.sin(time*86)*.085
      const v=speed/83
      camera.fov=(view===1?62:50)+v*10+(portrait?15:0)
      if(view>=2) {
        camera.position.copy(place(s+1.88,offset+1.88*yaw,1.02))
        target.copy(place(s+29,offset+6*yaw,.49))
      } else {
        const wide=view===1
        camera.position.copy(place(s-(wide?9.75:portrait?8.4:8.15)-v*.55,offset*.92-1.8*yaw,(wide?4.0:2.86)+shake+v*.25))
        target.copy(place(s+14,offset*.85+yaw*1.5,.19))
      }
      camera.position.x+=shake
    }
    const flash=storm(drive,options,camera,target,car.root,sun,fill,tempest)
    // Release the cool bore lighting into daylight as the driver emerges.
    sun.intensity*=1-.63*spill
    sun.color.lerp(stormLight,spill)
    fill.intensity+=.76*spill
    // Ease into the video's contain-fit matte, including on wide phones.
    const trimX=50*framing*Math.max(0,1-FILM_ASPECT/camera.aspect)
    const trimY=50*framing*Math.max(0,1-camera.aspect/FILM_ASPECT)
    if(framing||canvas.style.clipPath)canvas.style.clipPath=framing?'inset('+trimY+'% '+trimX+'%)':''
    camera.lookAt(target)
    camera.rotateZ(options.limited||options.mode!=='play'?0:-drive.steer*speed*.00032)
    if(entry&&entry.view===view&&options.mode==='play')entry.match(camera,car.root)
    const road=place(s+6,0,0).sub(place(s-2,0,0))
    director.apply(camera,{s,car:car.root.position,forward:road,dt,ready:!story&&(!options.mode||options.mode==='play')&&view<2&&!framing})
    const shot=story?.view(camera,car.root)
    const inside=car.sit?.(view===3&&!shot&&(!options.mode||options.mode==='play')&&!framing,camera,{dt})
    if(!inside)camera.updateProjectionMatrix()
    car.illuminate?.(camera,sun,fill,scene.fog,time,s,tempest,flash)
    const driving=!options.mode||options.mode==='play'
    distance(scene,camera.position)
    trim(car.root,driving)
    reflect(renderer,camera,seen===s?{...p,s}:{...frame(seen),s:seen},true,options.tour,driving)
    polish(car,s,offset)
    if(story)finish.bodies?.(story.bodies(car.root))
    finish(shot||options.limited||options.mode&&options.mode!=='play'?0:speed,crossing,flash,tempest,car.root,model===0?framing:0,veil)
  }
  draw.prepare=garage(fleet,car=>{scene.add(car.root);polish.decorate(car)})
  // Ready the first view behind the previous world. See series/patient.js.
  draw.calmly=async step=>{
    await prepareCalmly(renderer,scene,()=>{polish.again();step()})
    polish.again()
  }
  draw.stage={scene,divide,camera,renderer,textures,figure,polish,loadCar}
  draw.vehicleName=fleet[0].root.name
  return draw
}
