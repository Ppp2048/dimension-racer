import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {fleet} from './fleet.js'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.samples=[]
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
    if(this.loop) samples.push(this)
    return start.apply(this,args)
  }
 })
 await p.goto('http://127.0.0.1:5271/?vehicle=porsche')
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#boot')).opacity==='0')
 await p.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}' }).then(async style=>{
   await p.screenshot({path:'/tmp/porsche-hero.jpg',quality:90})
   await style.evaluate(s=>s.remove())
 })
 for(const id of Object.keys(fleet).slice(0,8)){
  await p.selectOption('select',id)
  await p.waitForSelector('body[data-vehicle="'+id+'"] #driver:enabled')
  await p.click('#driver')
  await p.evaluate(()=>window.samples=[])
  await p.click('#hear')
  await p.waitForFunction(()=>samples.length===2&&samples.every(s=>s.context.state==='running'&&s.buffer.duration>0))
  await p.screenshot({path:'/tmp/'+id+'-driver.jpg'})
  await p.click('#hear')
  assert.equal(await p.getAttribute('#hear','aria-pressed'),'false')
  console.log(id,await p.textContent('#credit'))
  await p.click("#orbit")
 }
 await p.setViewportSize({width:844,height:390})
 await p.screenshot({path:'/tmp/driver-mobile.jpg'})
 assert.deepEqual(errors,[])
}finally{await b.close()}
