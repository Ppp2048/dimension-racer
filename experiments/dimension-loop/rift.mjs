import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {conduit} from './conduit.mjs'
import {loadKit} from './survey.mjs'
import {reactors} from './reactors.mjs'
import {tidal} from './tidal.mjs'
import {light,phase,sunDir} from '../03-glitched-reality/src/light.js'
import {optics} from '../03-glitched-reality/src/optics.js'
import {frame,ROAD,CAPTURE,ramp} from '../03-glitched-reality/src/course.js'
import {singularity} from '../03-glitched-reality/src/singularity.js'
import {fracture,localTime,distortion} from '../03-glitched-reality/src/fracture.js'

export async function landscape(scene,r,camera,limited,car,shade){
  r.toneMappingExposure=1.04
  scene.fog=new T.FogExp2(0x978da7,.0032)
  const sun=new T.DirectionalLight(0xffcca4,4)
  const fill=new T.HemisphereLight(0xd1ddff,0x696ac7,1.62)
  sun.position.copy(sunDir)
  scene.add(sun,sun.target,fill)
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const [kit,stone]=await Promise.all([loader.loadAsync('./rift.glb'),loader.loadAsync('./landforms.glb')])
  const p=frame(ROAD),center=new T.Vector3(p.x,p.y+14,p.z-26)
  const [gate,current]=await Promise.all([conduit(scene,frame,limited,true),loadKit('current')])
  const reflect=await light(scene,r,sun,kit.scene,center,current.getObjectByName('Current').geometry)
  const forge=await reactors(scene)
  const hole=singularity(scene),stream=await fracture(scene,center,stone.scene)
  const corona=new T.PointLight(0xff9c5a,0,170,1.6)
  scene.add(corona)
  const stretch=tidal(scene,car,camera,limited)
  const finish=optics(r,scene,camera,stretch)
  const forward=new T.Vector3(p.x,p.y+14,p.z-26),sink=new T.Vector3(p.x,p.y+2,p.z)
  const saved=new T.Vector3(),scale=new T.Vector3(),squeeze=new T.Vector3(),eye=new T.Quaternion(),aim=new T.Quaternion()
  const draw=(s,a,time)=>{
    gate(s)
    const t=localTime(time,limited),power=ramp(s,ROAD-395,ROAD-140)
    const collapse=ramp(s,ROAD-270,ROAD),fly=ramp(s,CAPTURE,ROAD)
    // Move the portal to the final road section. The car stays on Jolt contacts.
    center.lerpVectors(forward,sink,fly**2)
    const capture=T.MathUtils.smoothstep(s,ROAD-65,ROAD-5)
    const chase=car.visible&&camera.position.distanceToSquared(car.position)>9
    // Pull the real rig, including its wheels, into the centre of the disc.
    // Keep the projected radius bounded until the last spark has gone.
    const pull=chase?capture:0
    center.z-=pull*13*(1-T.MathUtils.smoothstep(s,ROAD-6,ROAD))
    if(pull){
      eye.copy(camera.quaternion)
      camera.lookAt(center)
      aim.copy(camera.quaternion)
      camera.quaternion.copy(eye).slerp(aim,pull)
    }
    corona.position.copy(center)
    phase.value=t
    hole(center,10+5*collapse,t,power,limited)
    stream(limited?0:t,power,collapse,s);forge(s,time,limited)
    corona.intensity=power*880
    const daylight=T.MathUtils.smootherstep(s,8,113)
    sun.intensity=2.84*(.2+.8*daylight)-power*1.26
    fill.intensity=.84-power*.46
    scene.environmentIntensity=.22*(.38+.62*daylight)-power*.13
    const {fold,slip}=distortion(time,limited,ramp(s,CAPTURE-15,ROAD))
    const road=frame(s)
    const lane=(car.position.x-road.x)*Math.cos(road.h)+(car.position.z-road.z)*Math.sin(road.h)
    reflect(camera,s,power,limited,collapse,fold,lane,a.speed,slip,time)
    const shadow=shade.visible,visible=car.visible
    if(pull){
      saved.copy(car.position);scale.copy(car.scale)
      const fall=pull*pull
      car.position.lerp(center,fall)
      const width=1-pull
      car.scale.multiply(squeeze.set(Math.max(.001,width),Math.max(.001,width),Math.max(.001,(1-fall)*(1+pull))))
      if(pull>.06)shade.visible=false
      if(pull>.994)car.visible=false
    }
    try{
      stretch.update(T.MathUtils.smoothstep(s,ROAD-240,ROAD-68),time,pull)
      finish(limited?0:a.speed,limited?0:fly)
    }finally{
      if(pull){
        camera.quaternion.copy(eye);camera.updateMatrixWorld()
        car.position.copy(saved);car.scale.copy(scale)
        shade.visible=shadow;car.visible=visible
      }
    }
  }
  draw.target=finish.target
  return draw
}
