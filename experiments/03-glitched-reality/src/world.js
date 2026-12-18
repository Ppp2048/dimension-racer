import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {loadCar} from './car.js'
import {light,phase,sunDir} from './light.js'
import {optics} from './optics.js'
import {frame,ROAD,LENGTH,CAPTURE,ramp} from './course.js'
import {singularity} from './singularity.js'
import {fracture,localTime,distortion} from './fracture.js'

export async function createWorld(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  r.toneMapping=T.ACESFilmicToneMapping
  r.toneMappingExposure=1.04
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.09,1750)
  scene.fog=new T.FogExp2(0x978da7,.0032)
  const sun=new T.DirectionalLight(0xffcca4,4)
  const fill=new T.HemisphereLight(0xd1ddff,0x696ac7,1.62)
  scene.add(sun,sun.target,fill)
  const mobile=matchMedia('(pointer:coarse)').matches
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    camera.aspect=w/h
    r.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((mobile?980000:2400000)/(w*h))))
    r.setSize(w,h,false)
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  const ktx=new KTX2Loader().setWorkerLimit(2).setTranscoderPath('./basis/').detectSupport(r)
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx)
  const [g,kit,stone,...cars]=await Promise.all([loader.loadAsync('./Web.glb'),loader.loadAsync('./rift.glb'),loader.loadAsync('./landforms.glb'),...['porsche','gt','car','gt','car'].map(loadCar)])
  ktx.dispose()
  scene.add(g.scene,...cars.map(c=>c.root))

  // Keep a stable static sun map. Moving contact patches travel with each car.
  for(const car of cars)car.root.traverse(mesh=>mesh.castShadow=false)
  const place=(s,x=0,height=0)=>{
    const f=frame(s,x)
    return new T.Vector3(f.x,f.y+height,f.z)
  }
  const center=place(ROAD,0,14)
  center.z-=26
  const reflect=await light(scene,r,g.scene,sun,kit.scene,center)
  const hole=singularity(scene),stream=await fracture(scene,center,stone.scene)
  const corona=new T.PointLight(0xff9c5a,0,170,1.6)
  scene.add(corona)
  corona.position.copy(center)
  const finish=optics(r,scene,camera)
  let shadowAt=-500
  function pose(car,d,dt,brake,limited){
    const fly=ramp(d.s,ROAD,LENGTH)
    const p=frame(d.s,d.offset)
    const root=car.root
    root.position.set(p.x,p.y+.042,p.z)
    root.position.lerp(center,fly**1.35)
    root.position.x+=Math.sin(fly*Math.PI)*fly*(limited?0:4)
    root.rotation.set(p.pitch+fly*.75,-p.h-(d.yaw||0)+fly*fly*(limited?0:2),limited?0:fly*fly*3.3,'YXZ')
    root.scale.setScalar(1-fly**2)
    car.shadowMat.opacity=.89*(1-ramp(fly,0,.13))
    car.update(d.speed,d.steer,brake,dt)
  }
  return (d,input,dt,time,view,model,{mode,photo,rivals,limited})=>{
    const {s,offset,speed}=d
    const t=localTime(time,limited)
    const power=ramp(s,ROAD-395,ROAD-140)
    const fly=ramp(s,ROAD,LENGTH)
    const collapse=ramp(s,ROAD-270,LENGTH-20)
    phase.value=t
    hole(center,10+5*collapse,t,power,limited)
    stream(limited?0:t,power,collapse)
    corona.intensity=power*880
    sun.intensity=2.84-power*1.26
    fill.intensity=.84-power*.46
    scene.environmentIntensity=.22-power*.13
    for(const c of cars)c.root.visible=false
    const car=cars[model]
    car.root.visible=true
    pose(car,d,dt,input.brake||input.handbrake,limited)
    rivals.forEach((rival,i)=>{
      if(Math.abs(rival.s-s)>235||rival.s>=LENGTH)return
      cars[i+3].root.visible=true
      pose(cars[i+3],rival,dt,false,limited)
    })
    if(Math.abs(s-shadowAt)>47){
      shadowAt=s
      sun.target.position.copy(place(s))
      sun.position.copy(sun.target.position).add(sunDir.clone().multiplyScalar(360))
      r.shadowMap.needsUpdate=true
    }
    const wide=view===1,driver=view===2
    const target=place(s+9,offset*.76,1.18)
    const chase=place(Math.min(s,ROAD)-(wide?10.4:8.1),offset*.9-d.yaw*1.2,wide?4.25:2.91)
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
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    const {fold,slip}=distortion(time,limited||mode!=='play',ramp(s,CAPTURE-15,ROAD))
    canvas.style.opacity=String(1-ramp(fly,.83,1))
    reflect(camera,s,power,limited,collapse,fold)
    finish(limited?0:speed,limited?0:fly,time,fold,slip,view)
  }
}
