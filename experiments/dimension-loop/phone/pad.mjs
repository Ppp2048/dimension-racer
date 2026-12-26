import {fullscreen} from './fullscreen.mjs'
fullscreen(document.querySelector('.expand'))
const $=id=>document.getElementById(id)
const touches=new Map()
const buttons=[...document.querySelectorAll('[data-bit]')]
const messages={
 menu:['Phone linked','Choose a car and press Start Tour on your laptop.'],
 loading:['Stand by','Preparing the drive…'],
 garage:['Garage','Choose your car, then start the engine.'],
 paused:['Paused','Resume here or use the menu on your laptop.'],
 driving:['Drive','']
}
let ticket=location.hash.slice(1)
try{ticket||=sessionStorage.getItem('controller')}catch{}
history.replaceState(null,'',location.pathname)
const remote=document.documentElement.hasAttribute('data-online')?(await import('/phone/online.mjs')).online:null
let ws,ready=false,mask=0,until=Date.now()+60000,retry
function send(input){
 if(ready&&ws.readyState===1)ws.send(String(input))
}
function refresh(){
 let next=0
 for(const button of touches.values())next|=Number(button.dataset.bit)
 if(mask===next)return
 mask=next
 for(const button of buttons)button.classList.toggle('held',!!(mask&+button.dataset.bit))
 send(mask)
}
function clear(){
 touches.clear()
 refresh()
}
function view(state,reason){
 if(state!==document.body.dataset.view)clear()
 document.body.dataset.view=state
 $('network').textContent=state==='offline'?'Offline':'Linked'
 const [title,body]=messages[state]??['Controller',reason]
 document.querySelector('h1').textContent=title
 $('message').textContent=body
}
function connect(){
 clearTimeout(retry)
 if(!ticket||Date.now()>until)return view('offline','Select Phone on the laptop and scan the new QR code.')
 const socket=ws=remote?remote('pad'):new WebSocket('ws://'+location.host+'/input')
 socket.onopen=()=>socket.send(ticket)
 socket.onmessage=({data})=>{
   const packet=JSON.parse(data)
   if(packet.session){
     ticket=packet.session
     try{sessionStorage.setItem('controller',ticket)}catch{}
     ready=true
   }
   if(packet.car){
     $('car').textContent=packet.car
     const button=document.querySelector('#garage [data-action=listen]')
     button.setAttribute('aria-pressed',String(!!packet.testing))
     button.textContent=packet.testing?'Stop test':'Test sound'
   }
   view(packet.state)
 }
 socket.onclose=e=>{
   if(ready)until=Date.now()+60000
   ready=false
   if(e.code===4003){
     view('offline','This code has already been used or expired. Scan a new one.')
     return
   }
   view('offline','Reconnecting to your laptop…')
   retry=setTimeout(connect,1000)
 }
}
for(const button of buttons){
 button.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault()
   button.setPointerCapture(e.pointerId)
   touches.set(e.pointerId,button)
   refresh()
 }
 button.onpointermove=e=>{
   if(!touches.has(e.pointerId))return
   const to=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-bit]')
   if(to&&to.parentElement===button.parentElement&&button!==$('drift')){
     touches.set(e.pointerId,to)
     refresh()
   }
 }
 button.onlostpointercapture=button.onpointerup=button.onpointercancel=e=>{
   touches.delete(e.pointerId)
   refresh()
 }
}
for(const btn of document.querySelectorAll('[data-action]')){
 btn.onclick=()=>{
   clear()
   send(btn.dataset.action)
 }
}
function sleep(){clear();send('sleep')}
window.onblur=clear
window.onpageshow=event=>{
 if(event.persisted&&!ready&&ws?.readyState===3)connect()
}
window.onpagehide=()=>{sleep();ws?.close()}
document.onvisibilitychange=()=>{if(document.hidden)sleep()}
window.oncontextmenu=e=>e.preventDefault()
setInterval(()=>send(mask),200)
connect()
