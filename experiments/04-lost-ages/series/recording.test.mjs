import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {ids} from './dynamics.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
let failures=0
try{
 for(const id of process.argv.length>2?process.argv.slice(2):ids)for(const port of (process.env.PORTS||'5195 5197 5196 5260 5250 5198').split(' ')){
  const p=await browser.newPage({viewport:{width:960,height:540}})
  const files=new Set(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{
    const match=new URL(r.url()).pathname.match(/\/([a-z]+)-([01])(?:-[^/]+)?\.wav$/)
    if(match&&r.ok())files.add(match[1]+match[2])
  })
  try{
   await p.addInitScript(()=>{
    window.layers=[]
    const start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(next,...args){
      if(this instanceof AudioBufferSourceNode&&this.loop&&Math.abs(this.buffer?.duration-.85)<.001){
        const meter=this.context.createAnalyser()
        meter.fftSize=1024
        connect.call(next,meter)
        layers.push({source:this,meter,rates:new Set()})
      }
      return connect.call(this,next,...args)
    }
    window.inspectMotor=()=>layers.map(({source,meter,rates})=>{
      const a=new Float32Array(meter.fftSize)
      meter.getFloatTimeDomainData(a)
      rates.add(source.playbackRate.value.toFixed(3))
      return {state:source.context.state,rms:Math.sqrt(a.reduce((v,x)=>v+x*x,0)/a.length),rates:rates.size}
    })
   })
   await p.goto('http://127.0.0.1:'+port+'/?diagnostics&'+(port==='5260'?'':'test&')+'wilds&vehicle='+id)
   if(port==='5198')await p.waitForSelector('#load.done,#load[hidden]',{state:'attached',timeout:55000})
   else if(['5250','5260'].includes(port))await p.click('#start')
   else await p.waitForSelector('body[data-mode=play]',{state:'attached'})
   if(port==='5250')await p.waitForFunction(()=>probe().state==='running')
   await p.keyboard.down('w')
   await p.waitForFunction(()=>layers.length>=2&&inspectMotor().some(s=>s.state==='running'&&s.rms>.002&&s.rates>=2),null,{timeout:12000})
   assert.ok(files.has(id+'0')&&files.has(id+'1'),'missing selected layers '+id+' '+[...files].join(','))
   assert.deepEqual(errors,[])
   const data=await p.evaluate(()=>inspectMotor())
   assert.equal(data.length,2)
   console.log('PASS',id,port,Math.max(...data.map(a=>a.rms)).toFixed(4))
  }catch(e){
   failures++
   console.error('FAIL',id,port,e.message.slice(0,100),[...files],errors,await p.evaluate(()=>window.inspectMotor?.()).catch(()=>[]))
  }finally{await p.close()}
 }
}finally{await browser.close()}
process.exitCode=failures?1:0
