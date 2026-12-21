import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='work/tour'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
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
 await p.keyboard.down('w')
 const child=async parent=>(await parent.waitForSelector('iframe',{state:'attached',timeout:45000})).contentFrame()
 const book=await child(p)
 await book.waitForSelector('#hud',{timeout:50000})
 console.log('Book active')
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
 await p.keyboard.up('w')
 await sand.waitForFunction(v=>Number(document.querySelector('#speed').textContent)<v-2,speed)
 await sand.click('#pause')
 await sand.click('#resume')
 assert.equal(book.childFrames().length,1)
 assert.deepEqual(errors,[])
 console.log('Clock, throttle release, pause and resume passed')
}finally{await browser.close()}
