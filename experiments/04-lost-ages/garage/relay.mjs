import {WebSocketServer} from 'ws'
import {randomUUID} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {fleet} from './fleet.js'

import {createServer} from 'node:https'
import {readFileSync} from 'node:fs'

function originList(input){
  if(!input)throw Error('TLS relay requires RELAY_ORIGINS')
  const allowed=new Set()
  for(const value of input.split(',')){
    const url=new URL(value.trim())
    if(url.origin!==value.trim()||!(url.protocol==='https:'||
       (url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname))))
      throw Error('Use exact HTTPS origins or loopback HTTP origins in RELAY_ORIGINS')
    allowed.add(url.origin)
  }
  return allowed
}

export function config(env){
  const {RELAY_CERT,RELAY_KEY,RELAY_ORIGINS,RELAY_HOST:host='127.0.0.1'}=env
  if(!RELAY_CERT&&!RELAY_KEY&&!RELAY_ORIGINS&&host==='127.0.0.1')return {}
  if(!RELAY_CERT||!RELAY_KEY)throw Error('A remote listener requires RELAY_CERT and RELAY_KEY')
  const origins=originList(RELAY_ORIGINS)
  return {host,origins,tls:{cert:readFileSync(RELAY_CERT),key:readFileSync(RELAY_KEY)}}
}

export function start(port=5272,{host='127.0.0.1',origins,tls}={}){
  if(host!=='127.0.0.1'&&!tls)throw Error('TLS is required beyond loopback')
  if(tls&&!origins?.size)throw Error('Allowed origins required')
  const server=tls&&createServer({...tls,minVersion:'TLSv1.2',handshakeTimeout:8000},(req,res)=>{
    const ok=req.method==='GET'&&req.url==='/health'
    res.writeHead(ok?200:404,{'content-type':'text/plain'}).end(ok?'ok':'')
  })
  // Keep the plain-WebSocket test runner local. Remote mode always requires a browser origin.
  const wss=new WebSocketServer({...(server?{server}:{host,port}),maxPayload:2048,
    perMessageDeflate:false,verifyClient:({origin,req})=>{
      if(req.url.length>512||!req.url.startsWith('/?')||wss.clients.size>=256)return false
      return server?origins.has(origin):!origin||/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
    }})
  if(server){
    server.maxConnections=320
    server.on('error',error=>wss.emit('error',error))
    server.listen(port,host)
    wss.on('close',()=>server.close())
  }
  const rooms=new Map()
  wss.on('connection',(ws,req)=>{
    ws.on('error',()=>ws.terminate())
    const qs=new URLSearchParams(req.url.slice(2))
    const room=qs.get('room')?.toUpperCase(),vehicle=qs.get('vehicle'),world=qs.get('world')
    const valid=s=>s&&/^[A-Za-z0-9_-]{1,40}$/.test(s)
    if(!valid(room)||!valid(world)||!Object.hasOwn(fleet,vehicle))return ws.close(1008,'Invalid session')
    const key=room+'@'+world
    const peers=rooms.get(key)||new Set()
    if(peers.size>=8)return ws.close(1008,'Session full')
    const id=randomUUID()
    rooms.set(key,peers)
    for(const other of peers)if(other.last&&performance.now()-other.lastTime<6000)ws.send(other.last)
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
      ws.lastTime=now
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
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const options=config(process.env)
  const relay=start(Number(process.env.RELAY_PORT||5272),options)
  relay.on('listening',()=>console.log('Relay listening on',relay.address(),options.tls?'WSS':'local WS'))
  const stop=()=>{
    for(const socket of relay.clients)socket.close(1001,'Stopping')
    relay.close()
  }
  process.once('SIGTERM',stop)
  process.once('SIGINT',stop)
}
