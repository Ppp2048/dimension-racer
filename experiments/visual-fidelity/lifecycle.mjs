import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
const browser=await chromium.launch({channel:'chrome'})
const errors=[],counts=[]
try{
 const p=await browser.newPage({viewport:{width:1024,height:600}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-300))})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto('http://127.0.0.1:5240/?test')
 await p.waitForFunction(()=>window.probe?.().readyAt)
 const resume=async()=>{
   if(await p.evaluate(()=>probe().state==='paused'))await p.click('#resume')
 }
 for(let i=0;i<3;i++){
   await p.selectOption('#backend','off')
   await p.selectOption('#weather',String(i+1))
   await p.selectOption('#sky',['afternoon','sunset','journey'][i])
   await p.click('#start')
   await p.waitForFunction(()=>probe().state==='running',undefined,{timeout:90000})
   await resume()
   if(!i){
     await p.keyboard.down('w')
     await p.waitForFunction(()=>probe().region.station>18)
     await p.keyboard.up('w')
     for(const key of ['q','e','b']){
       await resume()
       await p.keyboard.down(key)
       await p.waitForFunction(k=>k==='b'?probe().camera.rear:Math.abs(probe().camera.angle)>.4,key)
       await p.keyboard.up(key)
       await p.waitForFunction(()=>!probe().camera.rear&&Math.abs(probe().camera.angle)<.05)
     }
     for(let index=1;index<=5;index++){
       await resume()
       await p.keyboard.press('c')
       await p.waitForFunction(idx=>probe().camera.index===idx,index%5)
     }
     await p.setViewportSize({width:960,height:540})
     await p.waitForFunction(()=>document.querySelector('canvas').width<=960)
   }
   const before=await p.evaluate(()=>probe().region)
   assert.ok(before.worker&&before.chunks.length>10)
   await resume()
   await p.keyboard.press('Escape')
   await p.click('#home')
   await p.waitForTimeout(600)
   const after=await p.evaluate(()=>probe().region)
   assert.ok(after.retired&&!after.chunks.length&&!after.pending&&!after.worker)
   counts.push([after.geometries,after.textures])
   console.log('After return',counts.at(-1))
 }
 assert.deepEqual(counts[1],counts[2])
 assert.deepEqual(errors,[])
}finally{console.log('Errors',errors.slice(0,3));await browser.close()}
