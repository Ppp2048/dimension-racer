import {WebSocketServer} from 'ws'
import {randomUUID} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {fleet} from './fleet.js'

// Loopback development server. Peers send their local, cosmetic driving poses.
export function start(port=5272){
  const wss=new WebSocketServer({host:'127.0.0.1',port,maxPayload:2048,
    verifyClient:({origin})=>!origin||/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)})
  const rooms=new Map()
  wss.on('connection',(ws,req)=>{
    ws.on('error',()=>ws.terminate())
    const qs=new URL(req.url,'http://localhost').searchParams
    const room=qs.get('room')?.toUpperCase(),vehicle=qs.get('vehicle'),world=qs.get('world')
    const valid=s=>s&&/^[A-Za-z0-9_-]{1,40}$/.test(s)
    if(!valid(room)||!valid(world)||!Object.hasOwn(fleet,vehicle))return ws.close(1008,'Invalid session')
    const key=room+'@'+world
    const peers=rooms.get(key)||new Set()
    if(peers.size>=8)return ws.close(1008,'Session full')
    const id=randomUUID()
    rooms.set(key,peers)
    for(const other of peers)if(other.last)ws.send(other.last)
    peers.add(ws)
    function send(data){
      for(const other of peers)if(other!==ws&&other.readyState===1&&other.bufferedAmount<8192)other.send(data)
    }
    let tokens=45,stamp=performance.now()
    ws.on('message',raw=>{
      const now=performance.now()
      tokens=Math.min(45,tokens+(now-stamp)*.04)
      stamp=now
      if(tokens<1)return
      tokens--
      let data
      try{data=JSON.parse(raw)}catch{return}
      if(!data||!['x','y','z','yaw'].every(k=>Number.isFinite(data[k])&&Math.abs(data[k])<1e7))return
      const number=k=>Number.isFinite(data[k])&&Math.abs(data[k])<1e4?data[k]:0
      ws.last=JSON.stringify({type:'state',id,vehicle,x:data.x,y:data.y,z:data.z,yaw:data.yaw,
        roll:number('roll'),pitch:number('pitch'),steer:number('steer'),speed:number('speed'),brake:!!data.brake})
      send(ws.last)
    })
    ws.on('close',()=>{
      peers.delete(ws)
      send(JSON.stringify({type:'leave',id}))
      if(!peers.size)rooms.delete(key)
    })
    ws.alive=true
    ws.on('pong',()=>{ws.alive=true})
  })
  const heartbeat=setInterval(()=>{
    for(const peer of wss.clients){
      if(!peer.alive){peer.terminate();continue}
      peer.alive=false
      peer.ping()
    }
  },15000)
  wss.on('close',()=>clearInterval(heartbeat))
  return wss
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)start().on('listening',()=>console.log('Relay available at ws://127.0.0.1:5272'))
