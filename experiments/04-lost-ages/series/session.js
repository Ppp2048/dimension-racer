import {online} from './online.js'
import {Euler,Quaternion,Vector3} from 'three'

// Endpoints belong to the deployment, never to an invitation URL.
export function relayURL(config,page){
  const local=['localhost','127.0.0.1'].includes(page.hostname)
  if(!config)return local&&page.protocol==='http:'?new URL('ws://127.0.0.1:5272/'):null
  try{
    const url=new URL(config)
    if(url.protocol!=='wss:'||url.username||url.password||url.search||url.hash)return null
    return url
  }catch{return null}
}

// Hosted rooms refresh a few times a second. Carry each car along its last
// heading between samples and fold every correction in over a few frames.
export function follow(first,now){
  const at=new Vector3(first.x,first.y,first.z),flow=new Vector3(),off=new Vector3(),out=new Vector3(),step=new Vector3()
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
  let p=first,moved=now,gap=33,turn=0,yaw=0,fresh=true
  function predict(now){
    // Fade out after a missed sample, so that a paused car does not run on.
    const age=Math.max(0,now-moved),reach=Math.min(700,gap*1.8)
    const t=(age<reach?age:Math.max(0,reach-(age-reach)*2))/1000
    const a=turn*t/2,c=Math.cos(a),n=Math.sin(a)
    yaw=p.yaw+turn*t
    return out.set(flow.x*c+flow.z*n,flow.y,flow.z*c-flow.x*n).multiplyScalar(t).add(at)
  }
  return {
    push(next,now){
      if(next.x===p.x&&next.y===p.y&&next.z===p.z&&next.yaw===p.yaw){p=next;return}
      const span=Math.max(1,now-moved)
      step.set(next.x,next.y,next.z).sub(at)
      const far=step.length(),speed=Math.abs(next.speed)
      const jump=far>Math.max(20,speed*2.4*span/1000)
      off.add(predict(now))
      // A slow connection bunches samples up. Average the time between them.
      gap+=(Math.min(1000,span)-gap)*(gap===33&&span>100?1:.2)
      turn=jump?0:Math.max(-1.5,Math.min(1.5,wrap(next.yaw-p.yaw)/(span/1000)))
      if(jump||far<.02||speed<.2)flow.set(0,0,0)
      // The heading now is half a turn past the average of the last step.
      else flow.copy(step).multiplyScalar(speed/far).applyAxisAngle(up,turn*span/2000)
      p=next
      moved=now
      at.set(p.x,p.y,p.z)
      off.sub(at)
      fresh=jump||off.length()>Math.max(20,speed)
      if(fresh)off.set(0,0,0)
    },
    pose(now,dt){
      off.multiplyScalar(Math.exp(-dt*Math.max(4,Math.min(23,1500/gap))))
      const snap=fresh
      fresh=false
      predict(now).add(off)
      return {position:out,yaw,snap,rolling:now-moved<Math.max(450,gap*2.2)}
    }
  }
}
const up=new Vector3(0,1,0)

let active
const idle=Object.assign(()=>{},{dispose(){}})

// Each world retains authority over local handling. Synchronize the chassis in
// world coordinates so that nested rigs, including Jolt shells, share a pose.
export function attach(root,vehicle,world,loader){
  const room=new URLSearchParams(location.search).get('room')
  if(!room||!/^[A-Za-z0-9_-]{1,40}$/.test(room))return idle
  const hosted=/^NET-/i.test(room)
  const endpoint=relayURL(import.meta.env?.VITE_RELAY_URL,location)
  const peers=new Map()
  const params=new URLSearchParams({room,vehicle,world})
  const eye=new Vector3(),q=new Quaternion(),angles=new Euler()
  let socket,retry=0,last=-Infinity,scene,wait=1000
  const badge=document.createElement('span')
  badge.style.cssText='position:fixed;top:2.4vh;left:50%;transform:translateX(-50%);pointer-events:none;background:#0b1016b5;color:#f4ddad;padding:.4em .72em;font:600 clamp(10px,1vw,14px) monospace;border-radius:4px;z-index:3'
  badge.setAttribute('role','status')
  function status(name){
    if(active!==update)return
    document.body.dataset.session=name
    document.body.dataset.peerVehicles=[...peers.values()].filter(p=>p.car).map(p=>p.packet.vehicle).sort().join(",")
    document.body.dataset.peers=String([...peers.values()].filter(p=>p.car).length)
    const total=1+Number(document.body.dataset.peers)
    const text=name==='connected'?total+' / 8':name.toUpperCase()
    badge.textContent=room.toUpperCase()+'  ·  '+text
  }
  function release(car){
    if(!car)return
    car.root.removeFromParent()
    if(car.dispose){car.dispose();return}
    const materials=new Set()
    car.root.traverse(o=>{
      if(!o.isMesh&&!o.isSprite)return
      if(o.isMesh)o.geometry.dispose()
      for(const m of [o.material].flat())materials.add(m)
    })
    for(const m of materials){
      for(const field of ['map','normalMap','emissiveMap','metalnessMap','roughnessMap'])m[field]?.dispose()
      m.dispose()
    }
  }
  function drop(id){
    const peer=peers.get(id)
    if(!peer)return
    peers.delete(id)
    release(peer.car)
    status(socket?.readyState===1?'connected':'offline')
  }
  function clear(){
    for(const id of peers.keys())drop(id)
  }
  async function add(id,packet){
    const peer={packet,rotation:new Quaternion(),at:performance.now(),motion:follow(packet,performance.now())}
    peers.set(id,peer)
    try{
      const car=await loader(packet.vehicle)
      if(peers.get(id)!==peer)return release(car)
      car.root.userData.remoteVehicle=true
      car.root.userData.peer=id
      car.root.name='Peer '+packet.vehicle
      car.root.visible=false
      peer.car=car
      scene.add(car.root)
      status('connected')
    }catch(error){
      if(peers.get(id)!==peer)return
      peer.failed=true
      status('vehicle-unavailable')
      console.warn('Unable to load remote vehicle',packet.vehicle,error)
    }
  }
  function connect(){
    if(active!==update)return
    if(!hosted&&!endpoint)return status('relay-unconfigured')
    status('connecting')
    if(!hosted)endpoint.search=params.toString()
    let ws
    try{ws=socket=hosted?online(params):new WebSocket(endpoint.href)}
    catch{return status('unavailable')}
    ws.onopen=()=>{if(socket===ws){wait=1000;status('connected')}}
    ws.onmessage=event=>{
      if(socket!==ws)return
      let p
      try{p=JSON.parse(event.data)}catch{return}
      if(!p||typeof p.id!=='string')return
      if(p.type==='leave')return drop(p.id)
      if(p.type!=='state'||typeof p.vehicle!=='string'||
        ![p.x,p.y,p.z,p.roll,p.pitch,p.yaw,p.speed,p.steer].every(Number.isFinite))return
      const peer=peers.get(p.id)
      if(!peer){if(peers.size<7)void add(p.id,p);return}
      peer.packet=p
      peer.at=performance.now()
      peer.motion.push(p,peer.at)
    }
    ws.onclose=event=>{
      if(socket!==ws)return
      clear()
      status(event.code===1008?'unavailable':'offline')
      if(event.code!==1008){
        retry=setTimeout(connect,wait+Math.random()*500)
        wait=Math.min(30000,wait*2)
      }
    }
  }
  function dispose(){
    if(active!==update)return
    clearTimeout(retry)
    const previous=socket
    socket=null
    previous?.close()
    clear()
    active=null
    removeEventListener('pagehide',dispose)
    observer.disconnect()
    badge.remove()
  }
  const observer=new MutationObserver(()=>{
    if(document.body.dataset.mode==='transfer')dispose()
  })
  function update(speed,steer,brake,dt){
    if(!dt||dt<0||root.userData.remoteVehicle||!root.visible||!root.parent||
       ['standby','transfer','loading'].includes(document.body.dataset.mode))return
    if(active!==update){
      scene=root
      while(scene.parent)scene=scene.parent
      if(!scene.isScene)return
      active?.dispose()
      active=update
      document.body.append(badge)
      observer.observe(document.body,{attributes:true,attributeFilter:['data-mode']})
      addEventListener('pagehide',dispose)
      connect()
    }
    const now=performance.now()
    root.getWorldPosition(eye)
    if((socket?.readyState===1||socket?.pending)&&now-last>=33&&socket.bufferedAmount<4096){
      last=now
      root.getWorldQuaternion(q)
      angles.setFromQuaternion(q,'YXZ')
      socket.send(JSON.stringify({x:eye.x,y:eye.y,z:eye.z,
        yaw:angles.y,pitch:angles.x,roll:angles.z,speed,steer,brake}))
    }
    const alpha=1-Math.exp(-23*dt)
    for(const peer of peers.values()){
      if(!peer.car)continue
      const {packet:p,car,rotation}=peer
      const {position,yaw,snap,rolling}=peer.motion.pose(now,dt)
      car.root.position.copy(position)
      rotation.setFromEuler(angles.set(p.pitch,yaw,p.roll,'YXZ'))
      car.root.quaternion.slerp(rotation,snap?1:alpha)
      // Hide coincident spawns and stale poses instead of clipping the local car.
      car.root.visible=now-peer.at<6000&&car.root.position.distanceToSquared(eye)>25
      if(car.root.visible)car.update(rolling?p.speed:0,p.steer,p.brake,dt)
    }
  }
  update.dispose=dispose
  return update
}
