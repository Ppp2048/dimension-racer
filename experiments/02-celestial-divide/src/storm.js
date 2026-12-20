import * as T from 'three'
import {aperture} from './aperture.js'
import {squall} from './squall.js'
import {ramp,LEAD,FILM_ASPECT,GATE_RADIUS,GATE_HEIGHT} from './finale.js'
import {frame,LENGTH} from './course.js'
import {collision} from './discharge.js'

const V=(...args)=>new T.Vector3(...args)
export function stageFinale(scene,field){
  const group=new T.Group(),gate=frame(LENGTH)
  const core=aperture(field)
  core.scale.setScalar(GATE_RADIUS/16)
  core.position.set(gate.x,gate.y+GATE_HEIGHT,gate.z-.29)
  group.add(core)
  const mist=squall(group,field,gate)
  const burst=collision(group)
  const light=new T.PointLight(0xaadfff,0,49)
  // Recessed approach lights echo the wet rails in the film. These are
  // real light strips in the reflected deck pass, with a single draw call.
  const strip=new T.MeshBasicMaterial({color:new T.Color(3.3,2.42,1.65),transparent:true})
  const lamps=new T.InstancedMesh(new T.BoxGeometry(.09,.062,1.85),strip,72)
  const marker=new T.Object3D()
  let i=0
  for(let s=LENGTH-178;s<LENGTH;s+=5)for(const side of [-1,1]){
    const p=frame(s,side*5.99)
    marker.position.set(p.x,p.y+.22,p.z)
    marker.rotation.set(p.pitch,-p.h,0,'YXZ')
    marker.updateMatrix()
    lamps.setMatrixAt(i++,marker.matrix)
  }
  group.add(lamps)
  group.visible=false
  scene.add(group,light)
  return (d,options,camera,target,car,sun,fill)=>{
    const shot=d.finale
    group.visible=!!shot&&options.mode==='play'
    sun.intensity=3.85
    fill.intensity=.56
    light.intensity=0
    if(!group.visible)return 0
    const t=shot.time,reveal=ramp(t,0,LEAD)
    core.material.uniforms.open.value=ramp(t,0,.62)
    strip.opacity=reveal
    const exit=shot.exit||0
    const age=exit-.48,limited=options.limited
    const burn=age<0||shot.struck||limited?0:Math.exp(-age*9.8)
    core.material.uniforms.clock.value=6.5+t+exit
    mist(t,1,core.position,0)
    sun.intensity-=3.75*reveal
    fill.intensity-=.48*reveal
    const back=ramp(exit,0,.46)
    const distance=4.08+back*5.28+.36*(shot.overlap||0)
    const chase=frame(d.s-distance)
    const lift=limited||shot.struck?0:Math.sin(Math.PI*ramp(age,0,1.5))
    car.position.y+=lift*1.65
    car.rotation.x+=lift*.19
    car.rotation.z-=lift*.088
    const fromBonnet=camera.position.z<car.position.z
    const shotPos=V(chase.x,chase.y+1.01+back*2.1+lift,chase.z)
    camera.position.lerp(shotPos,reveal)
    if(fromBonnet)camera.position.y+=1.55*Math.sin(Math.PI*reveal)
    target.lerp(V(car.position.x,car.position.y+1.19+back*.38,car.position.z-3.7),reveal)
    const vfov=(46+back*15)*Math.PI/180
    const fitted=2*Math.atan(Math.tan(vfov/2)*Math.max(1,FILM_ASPECT/camera.aspect))
    camera.fov=T.MathUtils.lerp(camera.fov,T.MathUtils.radToDeg(fitted),reveal)
    camera.position.y+=Math.sin(age*69)*burn*.24
    camera.position.x+=Math.sin(age*53)*burn*.17
    const hit=frame(shot.exit===undefined ? d.s : shot.hold+(LENGTH-shot.hold)*.126)
    light.position.set(hit.x,hit.y+2.78,hit.z)
    light.intensity=burn*420
    burst(V(hit.x,hit.y+1.27,hit.z),age,limited||shot.struck)
    return burn*1.15
  }
}
