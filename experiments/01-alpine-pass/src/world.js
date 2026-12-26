import * as T from 'three'
import { loadCar, bodyReflections } from './car.js'
import { alpineRoad } from './alpine-road.js'
import { forest } from './forest.js'
import { alpineLand,height,geology } from './alpine-land.js'
import { bridge } from './crossing.js'
import { skyVolumes } from './firmament.js'
import { probeSky,atmosphere } from './sky.js'
import {asset} from './assets.js'
import { optics } from './optics.js'
import { frame,TUNNELS,APPROACH } from './course.js'

async function loadSky() {
  const sky=await new T.TextureLoader().loadAsync(asset('alpine-sky.png'))
  sky.colorSpace=T.SRGBColorSpace
  return sky
}

export async function createWorld(canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene()
  scene.fog=new T.FogExp2(0xa193aa,.00355)
  const camera=new T.PerspectiveCamera(50,1,.09,1750)
  function resize() {
    const width=canvas.clientWidth, height=canvas.clientHeight
    if(!width||!height)return
    camera.aspect=width/height
    renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((matchMedia('(pointer:coarse)').matches?1150000:2900000)/(height*width))))
    renderer.setSize(width,height,false)
  }
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener("resize",resize)
  resize()
  const [fleet,sky]=await Promise.all([
    Promise.all(['porsche','gt','car'].map(loadCar)),loadSky()
  ])
  const rivals=await Promise.all(['gt','car'].map(loadCar))
  rivals.forEach(({root},i)=>{
    root.traverse(o=>{
      if(o.material?.name==='Pearl')o.material.color.set(i?0xac3115:0x156398)
    })
    root.visible=false
    scene.add(root)
  })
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
  const earth=new T.Group()
  scene.add(earth)
  const [terrain,trees]=await Promise.all([
    alpineLand(earth,sky,geology()),forest(earth,height)
  ])
  const weather=skyVolumes(earth,sky)
  terrain(0,0)
  const alpine=probeSky(scene,renderer,frame(0))
  const asphalt=await alpineRoad(scene)
  const transit=bridge(scene)
  const lamps=new T.SpotLight(0xf5f6ff,0,62,.52,.65,1.6)
  lamps.position.set(0,.71,-2.2)
  lamps.target.position.set(0,0,-15)
  const overhead=new T.PointLight(0xffcc8f,0,10)
  scene.add(overhead)
  scene.add(...fleet.map(c=>c.root))
  const brakeGlow=new T.PointLight(0xff1a05,1.1,3)
  brakeGlow.position.set(0,.19,2.67)

  const polish=bodyReflections(renderer,scene,fleet)
  atmosphere(scene,sky)
  const finish=optics(renderer,scene,camera)
  const target=new T.Vector3()
  const place=(s,x,y=0)=>{
    const p=frame(s,x)
    return new T.Vector3(p.x,p.y+y,p.z)
  }
  return (drive,input,dt,time,view,model=0,options={})=>{
    const car=fleet[model]
    for(const entry of fleet)entry.root.visible=entry===car
    if(lamps.parent!==car.root)car.root.add(lamps,lamps.target,brakeGlow)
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
    const brake=Boolean(input.brake||input.handbrake)
    car.update(speed,steer,brake,dt)
    brakeGlow.intensity=brake?1.06:.17
    const inside=TUNNELS.reduce((v,t)=>Math.max(v,T.MathUtils.smoothstep(s,t.start-2,t.start+9)*(1-T.MathUtils.smoothstep(s,t.end-10,t.end+2))),0)
    weather(time)
    scene.environment=alpine
    scene.environmentIntensity=.93*(1-.936*inside)
    scene.fog.color.set(0x7790a5)
    scene.fog.density=.00335*(1-.83*inside)
    sun.intensity=2.72*(1-.991*inside)
    fill.intensity=.87*(1-.95*inside)
    lamps.intensity=inside*380
    overhead.intensity=inside*(19+11*Math.cos((s-1)*Math.PI/4))*(1-T.MathUtils.smoothstep(s,APPROACH-125,APPROACH-65))
    overhead.position.set(p.x,p.y+5.4,p.z)
    const crossing=transit(s,time,p,options.limited)
    terrain(s,time)
    trees(s,time)
    sun.target.position.copy(car.root.position)
    sun.position.copy(sun.target.position).add(new T.Vector3(-30,22,-12))
    const portrait=camera.aspect<1
    if(options.mode&&options.mode!=='play'){
      const photo=options.mode==='photo'
      const views=[[-5.2,3.24,1.46],[5.26,3.24,1.16],[-5.7,-.78,.71],[-1.1,1.21,inside>.01?6.6:8.5]]
      const [distance,side,lift]=photo?views[options.photo]:[-5.98,1.38,1.81]
      const nearSide=Math.min(4.4,Math.max(-4.4,offset+side))
      camera.position.copy(place(s+distance,nearSide,lift))
      target.copy(place(s+.16,offset+(photo||portrait?0:-1.72),portrait?1.33:.97))
      camera.fov=photo&&options.photo===3?51:portrait?57:Math.max(38,2*Math.atan(.59/camera.aspect)*180/Math.PI)
    } else {
      const shake=options.limited?0:impact*Math.sin(time*86)*.085
      const v=speed/83
      camera.fov=(view===1?62:50)+v*10+(portrait?15:0)
      if(view===2) {
        camera.position.copy(place(s+1.88,offset+1.88*yaw,1.02))
        target.copy(place(s+29,offset+6*yaw,.49))
      } else {
        const wide=view===1
        camera.position.copy(place(s-(wide?9.75:portrait?8.4:8.15)-v*.55,offset*.92-1.8*yaw,(wide?4.0:2.86)+shake+v*.25))
        target.copy(place(s+14,offset*.85+yaw*1.5,.19))
      }
      camera.position.x+=shake
    }
    camera.lookAt(target)
    camera.rotateZ(options.limited||options.mode!=='play'?0:-drive.steer*speed*.00032)
    camera.updateProjectionMatrix()
    asphalt(renderer,camera,{...p,s},true)
    polish(car,s,offset,inside>.2)
    finish(options.limited||options.mode&&options.mode!=='play'?0:speed,crossing)
  }
}
