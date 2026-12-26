/*
  Carries a phone's steering and pedals to the game, and the car's speed back.
  On this computer:  the game talks to ws://127.0.0.1:5273 and phones on the same Wi-Fi open https://<this computer>:5274.
  Phones only allow tilt on a secure page, so the page uses a certificate made here. The phone asks once whether to go on.
  Published:         PORT=8080 PHONE_ORIGINS=https://alpine.example,https://garage.example PHONE_PAGE=https://phone.example/ node phone-relay.mjs
                     It serves the controller page itself. Build the worlds with VITE_PHONE_RELAY=wss://phone.example
*/
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import {networkInterfaces,tmpdir,homedir} from 'node:os'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {WebSocketServer} from 'ws'

const here=path.dirname(fileURLToPath(import.meta.url))
const CODE=/^[A-HJ-NP-Z2-9]{10}$/,KEYS=new Set(['pause','back','ok','up','down','left','right','camera','reset','sound','look'])
const clamp=(x,a,b)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):0
const round=x=>Math.round(x*1000)/1000
// Only these shapes pass. Anything else a phone or a page sends is dropped.
export function fromPhone(m){
  if(m&&typeof m==='object'){
    if(typeof m.k==='string')return KEYS.has(m.k)?{k:m.k}:null
    if('s' in m)return {s:round(clamp(m.s,-1,1)),g:round(clamp(m.g,0,1)),b:round(clamp(m.b,0,1)),h:m.h?1:0,r:m.r?1:0}
  }
  return null
}
export function fromGame(m){
  if(!m||typeof m!=='object')return null
  if('buzz' in m)return {buzz:Math.round(clamp(m.buzz,0,400))}
  if('v' in m)return {v:round(clamp(m.v,-200,400)),g:Math.round(clamp(m.g,-1,12)),r:Math.round(clamp(m.r,0,20000)),m:m.m==='drive'?'drive':'menu',w:/^[a-z]{0,12}$/.test(m.w)?m.w:'',u:m.u?1:0}
  return null
}
export const address=()=>{
  const all=Object.entries(networkInterfaces()).flatMap(([name,list])=>list.filter(a=>a.family==='IPv4'&&!a.internal).map(a=>({name,ip:a.address})))
  const home=all.filter(a=>/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.ip)&&!/^(utun|bridge|docker|veth|vmnet)/.test(a.name))
  return (home.find(a=>/^en|^wl/.test(a.name))||home[0])?.ip
}
function certificate(ip){
  const dir=path.join(process.platform==='darwin'?path.join(homedir(),'Library/Caches'):tmpdir(),'dimension-sp-phone')
  const key=path.join(dir,ip+'.key'),cert=path.join(dir,ip+'.crt')
  if(!existsSync(cert)||Date.now()-statSync(cert).mtimeMs>300*864e5){
    mkdirSync(dir,{recursive:true,mode:0o700})
    const conf=path.join(dir,ip+'.cnf')
    writeFileSync(conf,`[req]\ndistinguished_name=d\nx509_extensions=e\nprompt=no\n[d]\nCN=Drift Delirium on this computer\n[e]\nsubjectAltName=IP:${ip}\nbasicConstraints=critical,CA:FALSE\nkeyUsage=digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\n`)
    execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-sha256','-nodes','-days','365','-keyout',key,'-out',cert,'-config',conf],{stdio:'ignore',timeout:15000})
  }
  return {key:readFileSync(key),cert:readFileSync(cert)}
}

export function phones({local=5273,lan=5274,host=address(),port,page,origins,log=()=>{}}={}){
  const rooms=new Map(),servers=[]
  const room=code=>{let r=rooms.get(code);if(!r)rooms.set(code,r={hosts:new Set(),pad:null,last:null,until:0});return r}
  const tell=(ws,m)=>{if(ws?.readyState===1&&ws.bufferedAmount<4096)ws.send(typeof m==='string'?m:JSON.stringify(m))}
  const toGame=(r,m)=>{const t=JSON.stringify(m);for(const h of r.hosts)tell(h,t)}
  const known=code=>CODE.test(code||'')&&rooms.has(code)
  let link=page
  const sweep=setInterval(()=>{
    const now=Date.now()
    // A world change takes the game away for a few seconds. Keep its phone waiting.
    for(const [code,r] of rooms)if(!r.hosts.size&&now>r.until){r.pad?.close?.(4004,'Game closed');rooms.delete(code)}
    for(const r of rooms.values())if(r.pad?.post&&now-r.pad.post>3000){r.pad=null;toGame(r,{pad:0})}
  },1000)
  sweep.unref()
  function budget(rate,burst){let n=burst,t=performance.now();return()=>{const now=performance.now();n=Math.min(burst,n+(now-t)*rate/1000);t=now;return n>=1&&(n--,true)}}

  function game(ws,code){
    const r=room(code),spend=budget(40,60)
    if(r.hosts.size>=4)return ws.close(1008,'Full')
    r.hosts.add(ws)
    tell(ws,{page:link?link+'#'+code:'',pad:r.pad?1:0})
    if(r.pad&&!r.pad.post)tell(r.pad,{game:1})
    ws.on('message',raw=>{
      let m;try{m=fromGame(JSON.parse(raw))}catch{}
      if(!m||!spend())return
      if(m.buzz===undefined)r.last=m;else r.buzz=m.buzz
      if(r.pad&&!r.pad.post)tell(r.pad,m)
    })
    ws.on('close',()=>{r.hosts.delete(ws);if(!r.hosts.size){r.until=Date.now()+45000;if(r.pad&&!r.pad.post)tell(r.pad,{game:0})}})
  }
  function take(r,pad){                       // the newest phone drives
    if(r.pad&&r.pad!==pad)r.pad.close?.(4001,'Another phone took over')
    r.pad=pad;toGame(r,{pad:1})
  }
  function phone(ws,code){
    if(!known(code))return ws.close(4004,'Game not found')
    const r=rooms.get(code),spend=budget(75,90)
    take(r,ws)
    tell(ws,{game:r.hosts.size?1:0});if(r.last)tell(ws,r.last)
    ws.on('message',raw=>{
      let m;try{m=fromPhone(JSON.parse(raw))}catch{}
      if(m&&r.pad===ws&&(m.k||spend()))toGame(r,m)
    })
    ws.on('close',()=>{if(r.pad===ws){r.pad=null;toGame(r,{pad:0})}})
  }
  function serve(req,res){
    const url=new URL(req.url,'http://x')
    const send=(code,type,body)=>res.writeHead(code,{'content-type':type,'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY'}).end(body)
    if(req.method==='GET'&&url.pathname==='/')return send(200,'text/html; charset=utf-8',readFileSync(path.join(here,'phone.html')))
    if(req.method==='GET'&&url.pathname==='/font.woff2')return send(200,'font/woff2',readFileSync(path.join(here,'../series/fonts/barlow-condensed-latin-800-italic.woff2')))
    if(req.method==='GET'&&url.pathname==='/health')return send(200,'text/plain','ok')
    // For phones whose browser refuses a socket on a home-made certificate.
    if(req.method==='POST'&&url.pathname==='/pad'){
      const code=url.searchParams.get('pad'),id=url.searchParams.get('id')?.slice(0,40)
      if(!known(code)||!id){req.resume();return send(404,'application/json','{}')}
      let body='';req.on('data',d=>{body+=d;if(body.length>2048)req.destroy()})
      req.on('end',()=>{
        const r=rooms.get(code)
        if(!r)return send(404,'application/json','{}')
        let list;try{list=JSON.parse(body)}catch{list=[]}
        if(r.pad?.id!==id){
          if(url.searchParams.get('take')!=='1'&&r.pad)return send(409,'application/json','{}')
          take(r,{id})
        }
        r.pad.post=Date.now()
        for(const m of (Array.isArray(list)?list:[]).slice(0,8)){const ok=fromPhone(m);if(ok)toGame(r,ok)}
        const buzz=r.buzz;r.buzz=0
        send(200,'application/json',JSON.stringify({...r.last,game:r.hosts.size?1:0,...buzz?{buzz}:{}}))
      })
      return
    }
    send(404,'text/plain','')
  }
  const sockets=(server,kinds,allow)=>{
    const wss=new WebSocketServer({server,maxPayload:512,perMessageDeflate:false,verifyClient:({origin,req})=>wss.clients.size<64&&req.url.length<200&&allow(origin,req)})
    wss.on('connection',(ws,req)=>{
      ws.on('error',()=>ws.terminate());ws.alive=true;ws.on('pong',()=>{ws.alive=true})
      const q=new URL(req.url,'http://x').searchParams
      if(kinds.includes('game')&&CODE.test(q.get('game')||''))game(ws,q.get('game'))
      else if(kinds.includes('pad')&&q.has('pad'))phone(ws,q.get('pad'))
      else ws.close(1008,'Invalid')
    })
    wss.on('error',()=>{})
    const beat=setInterval(()=>{for(const c of wss.clients){if(!c.alive){c.terminate();continue}c.alive=false;c.ping()}},10000);beat.unref()
    servers.push({close(){clearInterval(beat);for(const c of wss.clients)c.terminate();wss.close();server.close()}})
  }
  const listen=(server,port,host)=>new Promise((yes,no)=>{server.once('error',no);server.listen(port,host,()=>{server.off('error',no);server.on('error',()=>{});yes(server.address().port)})})
  const near=origin=>!origin||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)

  const ready=(async()=>{
    if(port){                                 // published: one address, behind the host's own HTTPS
      const s=http.createServer(serve);sockets(s,['game','pad'],origin=>origin===new URL(page).origin||origins.includes(origin))
      return {local:await listen(s,port,'0.0.0.0'),page:link}
    }
    const inside=http.createServer((_,res)=>res.writeHead(404).end())
    sockets(inside,['game'],near)
    const at=await listen(inside,local,'127.0.0.1')
    if(host){
      let tls;try{tls=certificate(host)}catch{log('Phone controller: no openssl, so phones steer by touch only.')}
      const outside=tls?https.createServer({...tls,minVersion:'TLSv1.2'},serve):http.createServer(serve)
      outside.maxConnections=48
      // A page on another site must not be able to reach this through somebody's browser.
      sockets(outside,['pad'],(origin,req)=>origin===(tls?'https://':'http://')+req.headers.host)
      try{link=(tls?'https://':'http://')+host+':'+await listen(outside,lan,host)+'/'}catch(e){log('Phone controller: '+e.message)}
    }
    return {local:at,page:link}
  })()
  return {ready,rooms,close(){clearInterval(sweep);for(const s of servers)s.close()}}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const e=process.env,origins=(e.PHONE_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean)
  if(e.PORT&&(!origins.length||!e.PHONE_PAGE))throw Error('Set PHONE_ORIGINS and PHONE_PAGE')
  const p=phones(e.PORT?{port:+e.PORT,origins,page:e.PHONE_PAGE,log:console.log}:{log:console.log})
  p.ready.then(r=>console.log('Phone relay ready',r))
  for(const s of ['SIGTERM','SIGINT'])process.once(s,()=>{p.close();process.exit(0)})
}
