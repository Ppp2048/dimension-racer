import {Euler,Quaternion,Vector3} from 'three'
import {instruments} from './instruments.js'
import {telemetry} from './tour.js'
import {follower} from './strips.js'
import {crushRig} from './damage.js'
import {attach} from './session.js'
import {coat} from './surroundings.js'
import {stance} from './physics.js'
import {cabin} from './cabin/index.js'
import {worlds} from './worlds.js'
import {lampRig} from './lamps.js'

// Chapters three to six show the cars close by, in strong light.
const indoors=/^[3-6]$/.test(new URLSearchParams(globalThis.location?.search||'').get('story')||'')
// Shared physical material and axle rig. Each world supplies its actual light
// probes, exposure and placement, including Alpine's dynamic reflection map.
export function vehicleRig(root,model,world,loadCar){
  const axles=['FL','FR','RL','RR'].map(id=>{
    const wheel=root.getObjectByName('Wheel'+id)
    if(!wheel)throw Error('Missing wheel '+id)
    return {wheel,radius:wheel.position.y,caliper:root.getObjectByName('Caliper'+id)}
  })
  const wheel=root.getObjectByName('Cockpit_Steering')
  const axis=new Vector3(0,.2,1).normalize()
  const initial=wheel?.quaternion.clone()||new Quaternion()
  const ratio=model==='fastback'?5.1:model==='amg'||model==='zonda'?2.1:3.4
  const tail=new Set()
  root.traverse(obj=>{
    if(!obj.isMesh)return
    obj.castShadow=obj.receiveShadow=true
    const m=obj.material
    if(m.name==='Tail')tail.add(m)
    if(m.name==='Head')m.emissiveIntensity=2
    if(m.name==='Pearl'){
      if(m.map)m.map.anisotropy=4
      m.envMapIntensity=1.5
    }
    if(m.name==='Glass'&&m.transparent)m.depthWrite=false
    if(m.name==='Lens'){m.transparent=true;m.opacity=.21;m.depthWrite=false}
  })
  // Seen from outside, a cabin is a dark room: the roof keeps the sky off the seats.
  if(indoors)root.traverse(o=>{for(const m of o.isMesh?[o.material].flat():[])if(/^(Seat centre|Piping|Saddle thread|Dashboard insert|Composite inlay|Satin bezel|Carbon leather|Switch legends|Knurled anodised metal|Driver information|Media)$/.test(m.name)&&!m.userData.indoors){m.userData.indoors=true;m.color.multiplyScalar(.16);m.envMapIntensity*=.2;if(m.emissiveIntensity)m.emissiveIntensity*=.5}})
  coat(root)
  let cluster,net,follow,travel=0,pitch=0,roll=0
  // Everything the springs carry. Wheels and brakes stay on the road.
  const sprung=['celestial','glitch','sand','desert'].includes(world)?root.children.filter(o=>!/^(Wheel|Caliper)/.test(o.name)).map(o=>[o,o.position.clone(),o.quaternion.clone()]):[]
  const tilt=new Quaternion(),lean=new Euler(),pivot=new Vector3(0,.32,0)
  function settle(dt){
    const live=performance.now()-stance.when<250,k=1-Math.exp(-dt*22)
    pitch+=((live?stance.pitch:0)-pitch)*k
    roll+=((live?-stance.roll:0)-roll)*k
    tilt.setFromEuler(lean.set(pitch,0,roll))
    for(const [o,p,q] of sprung){
      o.quaternion.copy(tilt).multiply(q)
      o.position.copy(p).sub(pivot).applyQuaternion(tilt).add(pivot)
    }
  }
  // The driver's seat is built the first time somebody sits in it.
  let seat,glow
  const place=worlds.find(w=>w.id===world||world==='sand'&&w.id==='desert')?.name||'',hands=model==='fastback'?3.1:2.3
  /** Call every frame once the world has placed its own camera. True while the driver sees out of the car. */
  function sit(on,camera,options){
    if(!on){seat?.show(false);return false}
    seat??=cabin(root,model,world)
    return !!seat?.seat(camera,options)
  }
  function update(speed,steer,braking,dt,driver){
    travel+=speed*dt
    if(wheel)wheel.quaternion.setFromAxisAngle(axis,-steer*ratio).multiply(initial)
    axles.forEach(({wheel,caliper,radius},i)=>{
      const source=driver?.[i<2?i+2:i-2]
      const r=model==='porsche'?(i<2?.339:.355):model==='gt'||model==='car'?.351:radius
      if(source)wheel.position.y=r+source.userData.rideOffset
      wheel.rotation.set(source?source.rotation.x*source.userData.radius/r:-travel/r%(2*Math.PI),
        source?source.rotation.y:i<2?-steer*.33:0,0,'YXZ')
      if(caliper){
        caliper.rotation.y=wheel.rotation.y
        caliper.position.y=wheel.position.y
      }
    })
    for(const m of tail)m.emissiveIntensity=braking?7:model==='porsche'?2.7:1.32
    if(dt>0&&!root.userData.remoteVehicle&&!root.userData.rival){
      settle(dt)
      glow??=lampRig(root)
      glow.update(!!braking,telemetry.gear==='R'||telemetry.gear<0||speed<-.3,dt)
      cluster??=instruments(root,model)
      cluster?.(speed,telemetry.rpm,telemetry.gear,dt)
      follow??=follower(root,model,world)
      follow(speed,dt)
      net??=attach(root,model,world,loadCar)
      net(speed,steer,!!braking,dt)
      seat?.update({speed,rpm:telemetry.rpm,gear:telemetry.gear,turnBy:-steer*hands,gas:telemetry.gas,brake:braking?Math.max(.6,telemetry.brake||0):0,dt,name:place,imperial:telemetry.metric===false})
    }
  }
  return {damage:crushRig(root,model),update,sit,seated:()=>!!seat?.seated,setTravel(v){travel=v},get travel(){return travel}}
}
