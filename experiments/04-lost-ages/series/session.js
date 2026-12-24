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

let active
const idle=Object.assign(()=>{},{dispose(){}})

// Each world retains authority over local handling. Synchronize the chassis in
// world coordinates so that nested rigs, including Jolt shells, share a pose.
export function attach(root,vehicle,world,loader){
  const room=new URLSearchParams(location.search).get('room')
  if(!room||!/^[A-Za-z0-9_-]{1,40}$/.test(room))return idle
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
    const peer={packet,target:new Vector3(),rotation:new Quaternion(),at:performance.now(),snap:true}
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
    if(!endpoint)return status('relay-unconfigured')
    status('connecting')
    endpoint.search=params.toString()
    let ws
    try{ws=socket=new WebSocket(endpoint.href)}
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
    if(socket?.readyState===1&&now-last>=33&&socket.bufferedAmount<4096){
      last=now
      root.getWorldQuaternion(q)
      angles.setFromQuaternion(q,'YXZ')
      socket.send(JSON.stringify({x:eye.x,y:eye.y,z:eye.z,
        yaw:angles.y,pitch:angles.x,roll:angles.z,speed,steer,brake}))
    }
    const alpha=1-Math.exp(-23*dt)
    for(const peer of peers.values()){
      if(!peer.car)continue
      const {packet:p,car,target,rotation}=peer
      target.set(p.x,p.y,p.z)
      rotation.setFromEuler(angles.set(p.pitch,p.yaw,p.roll,'YXZ'))
      const delta=peer.snap||car.root.position.distanceToSquared(target)>400?1:alpha
      car.root.position.lerp(target,delta)
      car.root.quaternion.slerp(rotation,delta)
      peer.snap=false
      // Hide coincident spawns and stale poses instead of clipping the local car.
      car.root.visible=now-peer.at<6000&&car.root.position.distanceToSquared(eye)>25
      if(car.root.visible)car.update(now-peer.at<450?p.speed:0,p.steer,p.brake,dt)
    }
  }
  update.dispose=dispose
  return update
}
