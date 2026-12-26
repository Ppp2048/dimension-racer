// Exercise the actual QR pixels and Wi-Fi address with two independent Chrome contexts.
import {chromium} from 'playwright'
import {PNG} from 'pngjs'
import jsQR from 'jsqr'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {adapter} from './relay.mjs'

const port=process.env.TOUR_PORT||5273
const mode=process.env.TOUR_PAD_MODE
const relay=mode==='relay'||mode==='live-relay'
const site=mode==='live'||mode==='live-relay'?'https://dimension-racer.leaflessmacaw256.chatgpt.site':null
const server=!site&&mode?await (await import('../insights/preview.mjs')).preview():null
const base=site||server?.base||'http://127.0.0.1:'+port
const out=mode?'test-results/phone-'+mode:'output/playwright/phone'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist','--no-proxy-server']})
try{
 const errors=[]
 const pc=await browser.newPage({viewport:{width:1280,height:720}})
 // Keep repeat hosted controller checks out of the creator totals.
 if(site)await pc.route('**/tour-stats',route=>route.fulfill({status:204}))
 const mobile=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 for(const page of [pc,mobile]){
   page.setDefaultTimeout(site?55000:20000)
   if(mode)await page.addInitScript(relay=>{
     if(relay)Object.defineProperty(window,'RTCPeerConnection',{value:undefined})
     else if(window.RTCPeerConnection){
       const native=RTCPeerConnection.prototype.createDataChannel
       RTCPeerConnection.prototype.createDataChannel=function(...args){
         const wire=native.apply(this,args)
         wire.addEventListener('message',()=>{window.directPackets=(window.directPackets||0)+1})
         return wire
       }
     }
   },relay)
   page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),new URL(r.url()).pathname)})
   page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().split('#')[0])})
 }
 const shot=(page,name)=>page.screenshot({path:out+'/'+name+'.png'})
 const phase=name=>mobile.waitForSelector('body[data-view='+name+']',{timeout:90000})
 const touch=await mobile.context().newCDPSession(mobile)
 const point=async(bit,id)=>{
   const box=await mobile.locator('[data-bit="'+bit+'"]').boundingBox()
   return {id,x:box.x+box.width/2,y:box.y+box.height/2}
 }
 const fingers=(type,...touchPoints)=>touch.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
 await pc.goto(base+'/?muted')
 await pc.waitForSelector('#phone')
 await shot(pc,'start')
 await pc.click('#phone')
 await pc.waitForSelector('#qr:visible')
 const qr=PNG.sync.read(await pc.locator('#qr').screenshot())
 const decoded=jsQR(Uint8ClampedArray.from(qr.data),qr.width,qr.height)
 assert.ok(decoded,'Camera could not read displayed QR')
 const url=new URL(decoded.data)
 if(mode){
   assert.equal(url.origin,base)
   assert.equal(url.pathname,'/pad/')
   assert.equal(url.hash.split('.').length,3)
 }else{
 assert.equal(url.hostname,adapter().address)
 assert.equal(url.pathname,'/pad')
 assert.equal(url.hash.length,33)
 // The controller listener must never expose the game or host bridge.
 assert.equal((await pc.request.get(url.origin+'/host.mjs')).status(),404)
 }
 await mobile.goto(decoded.data)
 await phase('menu')
 assert.ok(!mobile.url().includes('#'))
 await pc.waitForSelector('#phone[aria-pressed=true]')
 if(mode){
   const second=await browser.newPage()
   await second.goto(decoded.data)
   await second.waitForFunction(()=>document.getElementById('message').textContent.includes('already been used'),null,{timeout:12000})
   await second.close()
   console.log('One-use hosted link passed')
 }else{
 const again=await mobile.evaluate(token=>new Promise(resolve=>{
   const socket=new WebSocket('ws://'+location.host+'/input')
   socket.onopen=()=>socket.send(token)
   socket.onclose=e=>resolve(e.code)
 }),url.hash.slice(1))
 assert.equal(again,4003)
 }
 console.log('QR decoded, phone linked, second pairing refused')
 await pc.click('#start')
 await phase('garage')
 if(mode){
   const packets=await mobile.evaluate(()=>window.directPackets||0)
   console.log('Direct packets received by phone',packets)
   if(relay)assert.equal(packets,0)
   if(mode==='peer')assert.ok(packets>0)
 }
 const model=async name=>mobile.waitForFunction(value=>document.getElementById('car').textContent===value,name)
 await model('Porsche 911 Turbo S')
 await mobile.tap('[data-action=next]')
 await model('Obsidian GT')
 await shot(mobile,'garage')
 await mobile.setViewportSize({width:390,height:844})
 await shot(mobile,'portrait-garage')
 await mobile.tap('[data-action=previous]')
 await model('Porsche 911 Turbo S')
 await mobile.setViewportSize({width:844,height:390})
 await mobile.tap('.expand')
 await mobile.waitForFunction(()=>document.fullscreenElement!==null)
 await mobile.tap('.expand')
 await mobile.waitForFunction(()=>document.fullscreenElement===null)
 console.log('Paired garage selection and phone fullscreen passed')
 const f=await (await pc.waitForSelector('iframe[data-active=valdora]')).contentFrame()
 for(const [action,label] of [['closer','108%'],['wider','100%'],['wider','92%'],['fit','100%']]){
   await mobile.tap('[data-action='+action+']')
   await f.waitForFunction(text=>document.querySelector('[data-lens=fit]').textContent===text,label)
 }
 console.log('Controller garage lens and fit passed')
 await mobile.tap('#garage [data-action=lights]')
 await f.waitForSelector('[data-lights][aria-pressed=true]')
 await mobile.tap('#garage [data-action=listen]')
 await f.waitForSelector('[data-listen][aria-pressed=true]')
 await mobile.waitForSelector('#garage [data-action=listen][aria-pressed=true]')
 await shot(mobile,'engine-test')
 await mobile.tap('#garage [data-action=listen]')
 await f.waitForSelector('[data-listen][aria-pressed=false]')
 await mobile.waitForSelector('#garage [data-action=listen][aria-pressed=false]')
 console.log('Remote garage sound preview toggled')
 await mobile.tap('#engine')
 await phase('driving')
 await f.waitForSelector('#pit',{state:'detached'})
 await f.evaluate(()=>{
   window.taps=[]
   for(const kind of ['keydown','keyup'])window.addEventListener(kind,e=>{
     if(e.fromPhone)taps.push(kind+' '+e.code)
   })
 })
 const received=event=>f.waitForFunction(event=>taps.includes(event),event)
 await shot(mobile,'drive')
 await mobile.setViewportSize({width:390,height:844})
 await shot(mobile,'portrait')
 await mobile.setViewportSize({width:844,height:390})
 const gas=await point(1,1),left=await point(4,2),brake=await point(2,1)
 await fingers('Start',gas)
 await f.waitForFunction(()=>Number(document.querySelector('#speed strong').textContent)>5)
 await fingers('Start',gas,left)
 await received('keydown KeyA')
 await shot(mobile,'steer')
 await fingers('Move',brake,left)
 await received('keyup KeyW')
 await received('keydown KeyS')
 await fingers('Cancel')
 await received('keyup KeyS')
 await received('keyup KeyA')
 await mobile.tap('[data-action=camera]')
 await received('keydown KeyC')
 await mobile.tap('nav [data-action=mute]')
 await received('keydown KeyV')
 await mobile.tap('nav [data-action=mute]')
 await mobile.tap('nav [data-action=pause]')
 await phase('paused')
 await mobile.tap('#resume')
 await phase('driving')
 console.log('Ignition, gas, steering, brake slide, cancel, view, pause and resume passed')
 // Request a real chapter transfer early. Both drivers and the network are live.
 await fingers('Start',gas)
 await f.waitForFunction(()=>taps.at(-1)==='keydown KeyW')
 await f.evaluate(()=>parent.postMessage({type:'loop:exit',gear:1,speed:8,
    settings:{model:0,limited:false,muted:true,metric:true,view:0,assist:true}},new URLSearchParams(location.search).get('journey')))
 const next=await (await pc.waitForSelector('iframe[data-active=celestial]',{timeout:100000})).contentFrame()
 await next.waitForFunction(()=>Number(document.querySelector('#speed strong').textContent)>42,null,{timeout:35000})
 await pc.waitForFunction(()=>!document.body.dataset.blending)
 await shot(pc,'celestial')
 // Reload the phone page. The original QR is gone, so only the paired
 // tab's reconnect credential can resume this session.
 await mobile.reload()
 await phase('paused')
 await mobile.tap('#resume')
 await phase('driving')
 await fingers('Start',gas)
 await mobile.close()
 await next.waitForSelector('#tourMenu[open]')
 await pc.waitForTimeout(450)
 assert.ok(await next.locator('#tourMenu[open]').isVisible())
 console.log('Car accelerated through the requested chapter transfer and paused on disconnect')
 assert.deepEqual(errors,[])
}finally{await browser.close();server?.close()}
