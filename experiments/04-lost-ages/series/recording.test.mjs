import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const port of [5195,5197,5196]){
  const p=await browser.newPage()
  await p.addInitScript(()=>{
   window.layers=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.loop&&Math.abs(this.buffer.duration-1.17)<.01)window.layers.push(this)
    return start.apply(this,args)
   }
  })
  const sample=p.waitForResponse(r=>r.url().endsWith('/aventador-engine.wav')&&r.ok(),{timeout:18000}).catch(()=>null)
  await p.goto('http://127.0.0.1:'+port+'/?vehicle=aventador')
  await p.waitForSelector('body[data-mode=play]',{state:'attached'})
  await p.keyboard.down('w')
  assert.ok(await sample)
  await p.waitForFunction(()=>layers.some(layer=>layer.context.state==='running'&&Math.abs(layer.playbackRate.value-1)>.02),null,{timeout:12000})
  console.log(port,await p.evaluate(()=>layers.map(l=>[l.buffer.duration,l.context.state,l.playbackRate.value])))
  await p.close()
 }
}finally{await browser.close()}
