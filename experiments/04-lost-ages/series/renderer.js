import {crushRig} from './damage.js'
import {attach} from './session.js'

// Shared physical material and axle rig. Each world supplies its actual light
// probes, exposure and placement, including Alpine's dynamic reflection map.
export function vehicleRig(root,model,world,loadCar){
  const axles=['FL','FR','RL','RR'].map(id=>{
    const wheel=root.getObjectByName('Wheel'+id)
    if(!wheel)throw Error('Missing wheel '+id)
    return {wheel,radius:wheel.position.y,caliper:root.getObjectByName('Caliper'+id)}
  })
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
  let net,travel=0
  function update(speed,steer,braking,dt,driver){
    travel+=speed*dt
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
      net??=attach(root,model,world,loadCar)
      net(speed,steer,!!braking,dt)
    }
  }
  return {damage:crushRig(root),update,setTravel(v){travel=v},get travel(){return travel}}
}
