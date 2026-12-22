import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const touch=process.env.TOUCH==='1',record=process.env.RECORD==='1'
const model=Number(process.env.VEHICLE||0),vehicle=['porsche','gt','car'][model]
const viewport=touch?{width:844,height:390}:{width:1280,height:720}
const out=touch?'work/tour-touch':'work/tour'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,recordVideo:record?{dir:out,size:viewport}:undefined})
 await p.addInitScript(({model,touch})=>{
   if(location.port==='5195')localStorage.setItem('dimension-sp.glitch.v1.preferences',JSON.stringify({model,metric:touch,view:0}))
   addEventListener('message',e=>{if(e.data?.type==='dimension:enter')window.entry=e.data})
 },{model,touch})
 const errors=[]
 const monitor=setInterval(async()=>{
   const f=p.frames().find(f=>f.url().includes(':5260/'))
   if(!f)return
   console.log(await f.evaluate(()=>[Math.round(document.querySelector('progress')?.value),document.querySelector('#speed')?.textContent,document.querySelector('dialog[open] h2')?.textContent,document.hasFocus()]).catch(()=>[]))
 },4000)
 p.on('close',()=>clearInterval(monitor))
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,320))})
 p.on('console',m=>{
  if(m.type()==='error')errors.push(m.text().slice(0,240))
  if(m.type()==='error'||m.text().startsWith('tour:'))console.log(m.text().slice(0,240))
 })
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(()=>{
  if(location.port!=='5260')return
  let t=0
  function measure(now){
    if(t&&now-t>450)console.log('tour: long frame',document.querySelector('progress')?.value,Math.floor(now-t))
    t=now;requestAnimationFrame(measure)
  }
  requestAnimationFrame(measure)
 })
 await p.addInitScript(()=>addEventListener('message',e=>{
  if(e.data?.type?.startsWith('dimension:'))console.log('tour:',location.port,e.data.type,e.data.held,e.data.speed)
 }))
 const snap=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:90})
 await p.goto(process.env.GLITCH_URL||'http://127.0.0.1:5195/')
 await p.waitForSelector('body[data-mode=play]',{state:'attached',timeout:45000})
 await p.click('#pause')
 await p.click('#practice')
 const cdp=await p.context().newCDPSession(p)
 if(touch){
   const {x,y,width,height}=await p.locator('[data-key=ArrowUp]').boundingBox()
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]})
 }else await p.keyboard.down('w')
 const child=async parent=>(await parent.waitForSelector('iframe',{state:'attached',timeout:45000})).contentFrame()
 const book=await child(p)
 await book.waitForSelector('#hud',{timeout:50000})
 assert.equal(await book.getAttribute('body','data-vehicle'),vehicle)
 const incoming=await book.evaluate(()=>window.entry)
 assert.ok(incoming.rpm>0&&incoming.speed>0&&Number.isFinite(incoming.travel))
 assert.equal(incoming.throttle,touch)
 console.log('Book active',vehicle,incoming.speed)
 for(const [name,s] of Object.entries({page:192,pencil:512,street:1400,dragon:1910,jump:2975,clock:3720})){
   await book.waitForFunction(at=>document.querySelector('progress').value>=at,s,{timeout:90000})
   console.log(name,await book.textContent('#speed'))
   await snap(name)
 }
 const sand=await child(book)
 await sand.waitForSelector('body[data-mode=play]',{state:'attached',timeout:25000})
 await p.waitForTimeout(1750)
 await snap('sand')
 const speed=Number(await sand.textContent('#speed'))
 console.log('Lost Ages',speed)
 assert.ok(speed>30)
 const crossing=await sand.evaluate(()=>window.entry)
 assert.equal(new URL(sand.url()).searchParams.get('vehicle'),vehicle)
 assert.ok(crossing.rpm>0&&crossing.speed>0&&Number.isFinite(crossing.lens.travel))
 assert.equal(crossing.throttle,touch)
 assert.ok(Math.abs(speed/(touch?3.6:2.237)-crossing.speed)<12)
 if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else await p.keyboard.up('w')
 await p.waitForTimeout(600)
 console.log('Released',await sand.evaluate(()=>[document.body.dataset.mode,document.hasFocus(),document.getElementById('speed').textContent]))
 await snap('released')
 await sand.waitForFunction(v=>Number(document.querySelector('#speed').textContent)<v-2,speed,{timeout:5000})
 await sand.click('#pause')
 assert.equal(await sand.inputValue('#garage'),vehicle)
 await sand.click('#resume')
 assert.equal(book.childFrames().length,1)
 assert.deepEqual(errors,[])
 console.log('Clock, throttle release, pause and resume passed')
 if(record){
   await p.close()
   await p.video().saveAs(out+'/drive.webm')
 }
}finally{await browser.close()}
