// Hosted transport. Same controller protocol as the LAN relay, one connection
// for the whole Tour. Direct WebRTC when available, encrypted HTTPS otherwise.
import {labels,validCar} from '../chapters.mjs'
const allowed=new Set(['engine','lights','camera','pause','recover','assist','sleep','previous','next','mute','closer','wider','fit','listen'])
const keyPattern=/^[a-f0-9]{32}$/
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
const bytes=s=>new TextEncoder().encode(s)
const time=()=>performance.now()
const views=new Set(['menu','garage','loading','paused','driving'])

// The symmetric key stays in the QR fragment and the devices. Separate
// associated data prevents a stored packet being reused for another role.
async function codec(secret){
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(secret.match(/../g),s=>parseInt(s,16)),'AES-GCM',false,['encrypt','decrypt'])
 return {
   async seal(message,tag){
     const iv=crypto.getRandomValues(new Uint8Array(12))
     const buf=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes(tag)},key,bytes(JSON.stringify(message)))
     return btoa(String.fromCharCode(...iv,...new Uint8Array(buf)))
   },
   async open(packet,tag){
     const buf=Uint8Array.from(atob(packet),c=>c.charCodeAt(0))
     const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12),additionalData:bytes(tag)},key,buf.slice(12))
     return JSON.parse(new TextDecoder().decode(plain))
   }
 }
}

export function online(seat){
 const desk=seat==='desk'
 let id=random(),token=random(),secret=random(),epoch,box,closed=false,linked=false
 let pc,channel,description,remoteSet=false,serial=0,received=0,consumed=0,action=0
 let mask=0,actions=[],state='menu',lastView='',lastRx=0,lastWrite=0,lastRead=0,lastDirect=0
 let deadline=time()+(desk?120000:60000),timer,watch,busy=false,dirty=false
 const socket={readyState:0,send,close:()=>close(1000)}
 const emit=obj=>{if(!closed)socket.onmessage?.({data:JSON.stringify(obj)})}
 const direct=()=>channel?.readyState==='open'&&lastDirect>0&&time()-lastDirect<1700

 async function call(op,body={}){
   const controller=new AbortController()
   const abort=setTimeout(()=>controller.abort(),op==='sync'?4500:10000)
   try{
     const res=await fetch('/phone/link',{method:'POST',cache:'no-store',credentials:'omit',
       headers:{'Content-Type':'application/json'},body:JSON.stringify({id,token,op,...body}),
       keepalive:op==='close',referrerPolicy:'no-referrer',signal:controller.signal})
     if(res.status===410)throw Error('expired')
     if(!res.ok)throw Error('offline')
     return await res.json()
   }finally{clearTimeout(abort)}
 }
 function close(code,reason=''){
   if(closed)return
   closed=true
   clearTimeout(timer);clearInterval(watch)
   socket.readyState=3
   channel?.close();pc?.close()
   if(desk)void call('close').catch(()=>{})
   socket.onclose?.({code,reason})
 }
 function fail(error){
   const expired=error.message==='expired'
   close(expired?4003:4001,expired?'Code expired. Request a new code.':'Could not pair. Check your connection and try again.')
 }
 function reset(next){
   if(linked&&desk){linked=false;deadline=time()+60000;emit({status:'lost'})}
   epoch=next
   pc?.close();pc=channel=description=null;remoteSet=false
   lastDirect=received=consumed=lastWrite=lastRx=0
   lastView=''
   dirty=true
   if(next&&typeof RTCPeerConnection==='function')void negotiate(next)
 }
 async function negotiate(generation){
   // No external signaling or discovery service. A restricted network can
   // always use the same-origin mailbox without an ICE connection.
   try{
     const peer=pc=new RTCPeerConnection({iceServers:[]})
     const wire=channel=peer.createDataChannel('controller',{negotiated:true,id:1})
     wire.onopen=()=>{if(channel===wire)pushDirect()}
     wire.onmessage=e=>{
       if(closed||channel!==wire||typeof e.data!=='string'||e.data.length>4096)return
       try{receive(JSON.parse(e.data),true)}catch{}
     }
     wire.onclose=()=>{if(channel===wire){lastDirect=0;dirty=true;soon()}}
     if(!desk)await describe(peer,generation)
   }catch{ /* HTTPS continues */ }
 }
 async function describe(peer,generation){
   await peer.setLocalDescription()
   if(peer.iceGatheringState!=='complete')await new Promise(done=>{
     peer.onicegatheringstatechange=()=>{if(peer.iceGatheringState==='complete')done()}
     setTimeout(done,1300)
   })
   if(!closed&&generation===epoch&&pc===peer){
     description=peer.localDescription.sdp
     dirty=true;soon()
   }
 }
 async function signal(sdp){
   const peer=pc,generation=epoch
   if(!peer||remoteSet||!sdp||typeof sdp!=='string'||sdp.length>8500)return
   remoteSet=true
   try{
     await peer.setRemoteDescription({type:desk?'offer':'answer',sdp})
     if(desk&&generation===epoch)await describe(peer,generation)
   }catch{ /* HTTPS continues */ }
 }
 function snapshot(){
   return desk?{seq:++serial,view:state}:{seq:++serial,mask,actions}
 }
 function pushDirect(){
   if(channel?.readyState==='open'&&channel.bufferedAmount<4096){
     try{channel.send(JSON.stringify(snapshot()))}catch{lastDirect=0}
   }
 }
 function send(value){
   if(closed)return
   if(!desk&&!box){void start(value).catch(fail);return}
   if(desk)state=value
   else if(/^([0-9]|[12][0-9]|3[01])$/.test(value)){
     if(mask===+value)return
     mask=+value
   }else if(allowed.has(value)){
     actions.push([++action,value])
     if(actions.length>12)actions.shift()
     if(value==='sleep')mask=0
   }else return
   pushDirect()
   if(!direct()){dirty=true;soon()}
 }
 function receive(packet,viaChannel){
   if(!Number.isSafeInteger(packet?.seq)||packet.seq<=received)return
   received=packet.seq
   lastRx=time()
   if(viaChannel)lastDirect=lastRx
   if(desk){
     if(!linked){linked=true;emit({status:'paired'})}
     for(const [n,value] of packet.actions||[]){
       if(Number.isSafeInteger(n)&&n>consumed&&allowed.has(value)){consumed=n;emit({input:value})}
     }
     if(Number.isInteger(packet.mask)&&packet.mask>=0&&packet.mask<=31)emit({input:String(packet.mask)})
   }else if(lastView!==packet.view){
     const [view,model,preview]=packet.view.split(':')
     if(!views.has(view))return
     lastView=packet.view
     emit({state:view,car:view==='garage'&&validCar(+model)?labels[+model]:undefined,testing:preview==='test'})
   }
 }
 function soon(delay=0){
   if(closed||busy||!box)return
   clearTimeout(timer)
   timer=setTimeout(exchange,delay)
 }
 async function exchange(){
   if(busy||closed)return
   busy=true
   const before=time()
   let delay=0
   try{
     const data={seat,epoch}
     if(epoch&&(dirty||before-lastWrite>(direct()?24000:desk?750:360))){
       dirty=false
       const packet=snapshot()
       if(!direct())packet.sdp=description
       data.packet=await box.seal(packet,seat+epoch)
       lastWrite=before
     }
     if(closed)return
     const reply=await call('sync',data)
     if(closed)return
     lastRead=time()
     if(desk&&reply.epoch!==epoch&&reply.epoch)reset(reply.epoch)
     if(reply.packet&&epoch&&reply.epoch===epoch){
       const packet=await box.open(reply.packet,(desk?'pad':'desk')+epoch)
       if(!closed){
         void signal(packet.sdp)
         // Never apply stale pedal snapshots from a stalled HTTP request.
         if(!direct()&&reply.age+time()-before<1600)receive(packet,false)
       }
     }
   }catch(error){
     if(error.message==='expired')return fail(error)
     delay=600
   }finally{
     busy=false
     if(!closed){
       const interval=direct()?24000:!epoch?500:state==='driving'||lastView==='driving'?(desk?80:300):230
       soon(delay||(dirty?10:Math.max(15,interval-(time()-before))))
     }
   }
 }
 async function start(ticket){
   if(desk){
     const grant=random()
     const {default:qr}=await import('./qr.mjs')
     box=await codec(secret)
     if(closed)return
     await call('create',{grant})
     if(closed){void call('close').catch(()=>{});return}
     socket.readyState=1
     const code=qr(0,'M')
     code.addData(location.origin+'/pad/#'+[id,grant,secret].join('.'))
     code.make()
     emit({status:'scan',qr:'data:image/svg+xml;base64,'+btoa(code.createSvgTag(8,32))})
   }else{
     const parts=ticket.split('.')
     if(parts.length!==3||!parts.every(s=>keyPattern.test(s)))throw Error('expired')
     ;[id,token,secret]=parts
     const grant=random(),next=random()
     box=await codec(secret)
     await call('join',{grant,epoch:next})
     if(closed)return
     token=grant
     reset(next)
     lastRx=time()
     emit({session:[id,token,secret].join('.'),state:'loading'})
   }
   watch=setInterval(()=>{
     if(closed)return
     const now=time()
     if(channel?.readyState==='open')pushDirect()
     if(lastDirect&&!direct()){lastDirect=0;dirty=true;soon()}
     if(lastRx&&now-lastRx>3200&&linked&&desk){
       linked=false;deadline=now+60000
       emit({status:'lost'})
     }
     if(desk&&!linked&&now>deadline)close(4001,epoch?'Phone disconnected':'Code expired')
     if(!desk&&now-(lastRx||lastRead||0)>8000)close(4001,'Reconnecting')
   },200)
   soon()
 }
 queueMicrotask(()=>{
   if(closed)return
   if(desk)void start().catch(fail)
   else{socket.readyState=1;socket.onopen?.()}
 })
 return socket
}
