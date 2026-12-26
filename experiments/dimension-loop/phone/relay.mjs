import {labels,validCar} from '../chapters.mjs'
import {networkInterfaces} from 'node:os'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {WebSocketServer} from 'ws'
import qr from 'qrcode-generator'

// Only the controller can be reached over LAN. Never forward a path to the Tour server.
const files=new Map([['/pad','text/html'],['/pad.svg','image/svg+xml'],['/pad.css','text/css'],['/pad.mjs','text/javascript'],['/fullscreen.mjs','text/javascript']])
const secret=()=>randomBytes(24).toString('base64url')
const send=(socket,value)=>{if(socket?.readyState===1)socket.send(JSON.stringify(value))}
const privateIP=/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/
export function adapter(interfaces=networkInterfaces(),chosen=process.env.TOUR_PHONE_IP){
 const nets=Object.entries(interfaces).flatMap(([name,rows])=>rows
  .filter(r=>!r.internal&&r.family==='IPv4'&&privateIP.test(r.address))
  .map(r=>({...r,name})))
 if(chosen)return nets.find(n=>n.address===chosen)
 const usable=nets.filter(n=>!/vmware|virtual|vethernet|tailscale|vpn|docker|loopback|host.only|wsl/i.test(n.name))
 return usable.find(n=>/wi-?fi|wlan|wireless/i.test(n.name))??usable[0]
}
function accept(wss,req,socket,head,host,path,open){
 if(req.headers.host!==host||req.headers.origin!=='http://'+host||req.url!==path)return socket.destroy()
 wss.handleUpgrade(req,socket,head,ws=>{
   ws.on('error',()=>ws.terminate())
   open(ws)
 })
}
function code(url){
 const image=qr(0,'M')
 image.addData(url)
 image.make()
 return 'data:image/svg+xml;base64,'+Buffer.from(image.createSvgTag(8,32)).toString('base64')
}
const allowed=new Set(['engine','lights','camera','pause','recover','assist','sleep','previous','next','mute','closer','wider','fit','listen'])
export function install(desktop,port){
 const sockets=new WebSocketServer({noServer:true,maxPayload:256,perMessageDeflate:false})
 let owner
 desktop.on('upgrade',(req,socket,head)=>accept(sockets,req,socket,head,'127.0.0.1:'+port,'/pair',ws=>{
   if(owner)return ws.close(4001,'Another Tour is using Phone')
   const net=adapter()
   if(!net)return ws.close(4001,'Connect the laptop to Wi-Fi and retry')
   owner=ws
   const address=net.address+':'+port
   let ticket=secret(),phone,paired=false,state='menu',car,testing=false,last=0,alive=true,deadline=Date.now()+120000
   const clients=new Set()
   const lan=createServer({requestTimeout:5000,headersTimeout:5000,keepAliveTimeout:2000},(req,res)=>{
     const type=files.get(req.url)
     if(!type||req.headers.host!==address||req.method!=='GET'){res.writeHead(404).end();return}
     res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
       'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
       'Content-Security-Policy':"default-src 'self'; connect-src ws://"+address+"; frame-ancestors 'none'; base-uri 'none'"})
     res.end(readFileSync(new URL('.'+(req.url==='/pad'?'/pad.html':req.url),import.meta.url)))
   })
   lan.maxConnections=16
   lan.on('connection',s=>{clients.add(s);s.on('close',()=>clients.delete(s))})
   lan.on('error',()=>ws.close(4001,'Cannot open Wi-Fi controller. Check the network and retry.'))
   lan.on('upgrade',(req,socket,head)=>accept(sockets,req,socket,head,address,'/input',pad=>{
     const timeout=setTimeout(()=>pad.terminate(),4000)
     pad.once('close',()=>{
       clearTimeout(timeout)
       if(phone!==pad)return
       phone=null
       deadline=Date.now()+60000
       send(ws,{status:'lost'})
     })
     let count=0,epoch=Date.now()
     pad.on('message',(bytes,binary)=>{
       if(binary||ws!==owner||ws.readyState!==1)return pad.terminate()
       const now=Date.now()
       if(now-epoch>=1000){epoch=now;count=0}
       if(++count>100)return pad.terminate()
       const value=bytes.toString()
       if(phone!==pad){
         if(phone||now>deadline||value!==ticket)return pad.close(4003,'Scan a fresh code')
         clearTimeout(timeout)
         phone=pad
         last=now
         if(!paired)ticket=secret() // Retire the QR. Only this phone can reconnect.
         paired=true
         send(phone,{session:ticket,state,car,testing})
         send(ws,{status:'paired'})
         return
       }
       if(!/^(?:[0-9]|[12][0-9]|3[01])$/.test(value)&&!allowed.has(value))return pad.close(4003)
       last=now
       send(ws,{input:value})
     })
   }))
   ws.on('message',bytes=>{
     const [view,model,preview]=bytes.toString().split(':')
     if(!['menu','loading','garage','driving','paused'].includes(view))return
     state=view
     car=view==='garage'&&validCar(Number(model))?labels[Number(model)]:undefined
     testing=!!car&&preview==='test'
     send(phone,{state,car,testing})
   })
   ws.on('pong',()=>{alive=true})
   const ping=setInterval(()=>{
     if(!alive)return ws.terminate()
     alive=false
     ws.ping()
   },15000)
   const watch=setInterval(()=>{
     if(phone&&Date.now()-last>1800)phone.terminate()
     if(!phone&&Date.now()>deadline)ws.close(4001,paired?'Phone disconnected':'QR expired')
   },300)
   ws.once('close',()=>{
     clearInterval(ping)
     clearInterval(watch)
     owner=null
     lan.close()
     for(const socket of clients)socket.destroy()
   })
   lan.listen(port,net.address,()=>{
     if(ws!==owner)return lan.close()
     send(ws,{status:'scan',qr:code('http://'+address+'/pad#'+ticket)})
   })
 }))
}
