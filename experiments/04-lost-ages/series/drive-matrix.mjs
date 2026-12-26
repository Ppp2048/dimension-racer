import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'captures/vehicles'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const touch=!!process.env.TOUCH
let failed=0
try{
for(const id of process.argv.slice(2).length?process.argv.slice(2):['carbon','fastback','nocturne','zonda','amg','hybrid','daytona','aventador']){
 for(const port of (process.env.PORTS||'5195 5197 5196 5260 5250 5198').split(' ')){
 const p=await b.newPage(touch?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:960,height:540}})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,150))})
 try{
 const hit=p.waitForResponse(r=>r.url().includes(id)&&r.url().includes('.glb')&&r.ok(),{timeout:45000})
 await Promise.all([p.goto('http://127.0.0.1:'+port+'/?diagnostics&'+(port==='5260'?'':'test&')+'wilds&vehicle='+id),hit])
 if(port==='5198'){
  await p.waitForFunction(()=>window.ready,null,{timeout:50000})
  assert.equal(await p.evaluate(()=>app.game.car.series.key),id)
 }else if(['5250','5260'].includes(port))await p.click('#start')
 else await p.waitForSelector('body[data-mode=play]',{state:'attached'})
 if(port==='5250')await p.waitForFunction(()=>window.probe?.().state==='running',null,{timeout:60000})
 const cdp=touch?await p.context().newCDPSession(p):null
 let pedalPoint
 const pedal=async gas=>{
  const selector=gas?'[data-hold=throttle],[data-key=ArrowUp],[data-key=KeyW]':'[data-hold=brake],[data-key=ArrowDown],[data-key=KeyS]'
  const control=p.locator(selector).first()
  await control.waitFor({state:'visible',timeout:8000})
  const {x,y,width,height}=await control.boundingBox()
  pedalPoint={x:x+width/2,y:y+height/2,id:0}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pedalPoint]})
 }
 if(touch)await pedal(true)
 else await p.keyboard.down('w')
 const read=()=>window.state?.kmh??Number((document.querySelector('#speed strong')||document.querySelector('#speed'))?.textContent)
 await p.waitForFunction(()=> (window.state?.kmh??Number((document.querySelector('#speed strong')||document.querySelector('#speed'))?.textContent))>16,null,{timeout:16000})
 await p.keyboard.down('d')
 await p.waitForTimeout(180)
 await p.keyboard.up('d')
 await p.screenshot({path:out+'/'+id+'-'+port+'.jpg'})
 const peak=await p.evaluate(read)
 if(touch){
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await pedal(false)
 }else{
  await p.keyboard.up('w')
  await p.keyboard.down('s')
 }
 await p.waitForTimeout(650)
 const end=await p.evaluate(read)
 assert.ok(end<peak-2,'braking '+peak+' to '+end)
 assert.deepEqual(issues,[])
 console.log('DRIVE',id,port,peak,end)
 }catch(e){failed++;console.error('FAIL',id,port,e.message.slice(0,190),issues.slice(0,2))}
 finally{await p.close()}
 }
}
}finally{await b.close()}
process.exitCode=failed?1:0
