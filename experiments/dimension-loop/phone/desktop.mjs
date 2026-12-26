// One connection belongs to the top-level Tour, independent of renderer lifetimes.
const remote=document.documentElement.hasAttribute('data-online')?(await import('./online.mjs')).online:null
export function controller(deliver){
 const $=id=>document.getElementById(id)
 const dialog=$('pair'),notice=$('padNotice'),image=$('qr'),phone=$('phone'),keyboard=$('keyboard')
 let selected=0,testing=false,socket,connected=false,phase='menu',mask=0,last=0,timer
 const text=(value)=>{$('pairStatus').textContent=value}
 function select(on){
   phone.setAttribute('aria-pressed',String(on))
   keyboard.setAttribute('aria-pressed',String(!on))
   $('phoneLabel').textContent=on?'Phone linked':'Phone'
 }
 function update(next,model=selected,playing=false){
   testing=next==='garage'&&playing
   selected=model
   phase=next
   if(socket?.readyState===1)socket.send(next==='garage'?'garage:'+selected+(testing?':test':''):next)
   if(phase!=='driving')mask=0
   if(connected)deliver({mask})
 }
 function release(){
   if(mask)deliver({mask:0})
   mask=0
 }
 function lost(){
   release()
   if(connected&&phase==='driving')deliver({action:'suspend'})
   connected=false
   select(false)
   if(phase!=='menu'){
     notice.hidden=false
     notice.textContent='Phone disconnected · Keyboard available'
   }
 }
 function stop(){
   clearInterval(timer)
   const old=socket
   socket=null
   old?.close()
   connected=false
   select(false)
   dialog.close()
   image.removeAttribute('src')
   notice.hidden=true
 }
 keyboard.onclick=stop
 $('cancelPair').onclick=stop
 dialog.oncancel=e=>{e.preventDefault();stop()}
 function fail(reason){
   image.hidden=true
   text(reason)
   $('retryPair').hidden=false
 }
 function pair(){
   if(connected)return
   stop()
   image.hidden=true
   $('retryPair').hidden=true
   text(remote?'Creating a private pairing code…':'Preparing a local connection…')
   dialog.showModal()
   const ws=socket=remote?remote('desk'):new WebSocket('ws://'+location.host+'/pair')
   timer=setInterval(()=>{if(mask&&performance.now()-last>850)release()},200)
   ws.onmessage=e=>{
     if(ws!==socket)return
     const data=JSON.parse(e.data)
     if(data.status==='scan'){
       image.src=data.qr
       image.hidden=false
       text('Waiting for your phone · Code valid for 2 minutes')
     }else if(data.status==='paired'){
       select(true)
       connected=true
       image.removeAttribute('src')
       notice.hidden=true
       dialog.close()
       if(phase==='menu')$('start').focus()
       update(phase,selected,testing)
     }else if(data.status==='lost'){
       lost()
       if(phase==='menu'){
         notice.hidden=false
         notice.textContent='Phone disconnected · Waiting for reconnection'
       }
     }else if(connected&&data.input!==undefined){
       last=performance.now()
       if(data.input==='sleep'){
         release()
         if(phase==='driving')deliver({action:'suspend'})
       }else if(/^\d+$/.test(data.input)){
         if(phase==='driving'&&mask!==+data.input){
           mask=+data.input
           deliver({mask})
         }
       }else if(phase==='garage'||phase==='driving'||phase==='paused'){
         deliver({action:data.input==='pause'&&phase==='paused'?'resume':data.input})
       }
     }
   }
   ws.onclose=e=>{
     if(socket!==ws)return
     clearInterval(timer)
     socket=null
     lost()
     if(phase==='menu'){
       notice.hidden=true
       if(!dialog.open)dialog.showModal()
       fail(e.reason||'Pairing unavailable. Check the Tour server and retry.')
     }else setTimeout(()=>{if(!connected)notice.hidden=true},5000)
   }
 }
 phone.onclick=pair
 $('retryPair').onclick=pair
 addEventListener('pagehide',stop)
 return {update,get active(){return connected}}
}
