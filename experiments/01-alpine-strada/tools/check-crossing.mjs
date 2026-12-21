import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const {PORT='5198',LABEL='strada',W=844,H=390,DPR=2,FULL='',FAIL='',TOUCH='1',FROM=6980}=process.env
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({recordVideo:process.env.RECORD?{dir:'temp/video',size:{width:+W,height:+H}}:undefined,viewport:{width:+W,height:+H},deviceScaleFactor:+DPR,hasTouch:!!TOUCH,isMobile:!!TOUCH})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200));if(m.text().startsWith('QA'))console.log(m.text())})
 p.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
 if(FAIL)await p.route('http://localhost:5197/**',r=>r.fulfill({contentType:'text/html',body:'<body>Offline</body>'}))
 const c=await p.context().newCDPSession(p)
 const shot=name=>p.screenshot({path:(process.env.ROOT||'temp/')+LABEL+'-'+name+'.jpg',quality:93,scale:'css'})
 await p.addInitScript(full=>{
   for(const ev of ['playing','pause','error'])document.addEventListener(ev,e=>{
     if(e.target.tagName==='VIDEO')console.log('QA clip',ev,e.target.currentTime)
   },true)
   if(!full)return
   const raf=requestAnimationFrame.bind(window)
   let t=0
   window.requestAnimationFrame=fn=>raf(()=>fn(t+=103))
 },FULL)
 await p.goto('http://127.0.0.1:'+PORT+'/?diagnostics')
 await p.waitForFunction(()=>window.ready,null,{timeout:60000})
 if(process.env.COCKPIT)await p.evaluate(()=>{app.prefs.camera=4;app.applyPrefs()})
 const press=async down=>{
   if(!TOUCH)return down?p.keyboard.down('w'):p.keyboard.up('w')
   const b=await p.locator('[data-hold=throttle]').boundingBox()
   await c.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:b.x+b.width/2,y:b.y+b.height/2}]:[]})
 }
 const at=async d=>{
   await p.waitForFunction(d=>state.d>=d,d,{timeout:90000})
   console.log(await p.evaluate(()=>[Math.round(state.d),Math.round(state.kmh),document.querySelectorAll('iframe').length]))
 }
 if(FULL){
   await p.keyboard.press('v')
   for(const d of [1475,1650,5355,5515]){
     await at(d)
     assert.equal(await p.locator('iframe').count(),0)
   }
   await at(7120)
 }else{
   await p.evaluate(d=>{
     app.prefs.traffic=false
     app.restart(d,'drive')
   },+FROM)
   await p.waitForTimeout(450)
 }
 await press(true)
 await at(7225)
 await shot('approach')
 await at(7310)
 await shot('bifrost')
 await at(7334)
 await shot('threshold')
 if(FAIL){
   await at(7380)
   assert.equal(await p.locator('iframe').count(),0)
   await press(false)
   await shot('recovery')
   console.log('recovered',issues)
 }else{
   let active=await (await p.locator('iframe').elementHandle()).contentFrame()
   await active.waitForSelector('body[data-mode=play]',{state:'attached',timeout:22000})
   await p.waitForTimeout(830)
   console.log('Celestial',await active.textContent('#speed'),await p.evaluate(()=>[state.d,state.kmh,app.framePaused]))
   await shot('arrival')
   assert.ok(await p.evaluate(()=>state.d>=7352&&state.d<7363&&app.framePaused))
   if(FULL)for(const world of ['Glitched Reality','Lost Ages']){
     const frame=await active.locator('iframe').elementHandle({timeout:20000})
     active=await frame.contentFrame()
     await active.waitForSelector('body[data-mode=play]',{state:'attached',timeout:110000})
     assert.ok((await active.title()).includes(world))
     console.log('Arrived in',world)
     await p.waitForTimeout(650)
     await shot(world.replaceAll(' ','-'))
   }
   await active.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>80,null,{timeout:12000})
   const speed=await active.textContent('#speed')
   await press(false)
   await active.waitForFunction(speed=>Number(document.querySelector('#speed').textContent)<speed-5,Number(speed),{timeout:13000})
   console.log('release ok',speed,await active.textContent('#speed'),issues)
   assert.deepEqual(issues,[])
 }
 if(p.video()){
   const video=p.video()
   await p.close()
   await video.saveAs('temp/'+LABEL+'.webm')
 }
}finally{await browser.close()}
