import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 // This is a resource test. Exercise the normal resume path after a focus or long-frame pause.
 async function ensureRunning(){
   if(await page.evaluate(()=>probe().state==='paused')){
     console.log('Resuming after automatic pause')
     await page.click('#resume')
   }
   assert.equal(await page.evaluate(()=>probe().state),'running')
 }
 const errors=[],residents=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await page.goto('http://127.0.0.1:5230/?test&native')
 await page.waitForFunction(()=>window.probe?.().readyAt)
 await page.selectOption('#backend','off')
 for(let run=0;run<4;run++){
   await page.click('#start')
   await page.waitForFunction(()=>probe().state==='running',undefined,{timeout:60000})
   if(!run){
     const s=await page.evaluate(()=>probe().region.station)
     await page.keyboard.down('w')
     await page.waitForFunction(s=>probe().region.station>s+3,s)
     await page.keyboard.up('w')
     for(const key of ['q','e','b']){
       await page.keyboard.down(key)
       await page.waitForFunction(k=>k==='b'?probe().camera.rear:Math.abs(probe().camera.angle)>.3,key)
       await page.keyboard.up(key)
       await page.waitForFunction(()=>Math.abs(probe().camera.angle)<.05&&!probe().camera.rear)
     }
     const cameras=new Set()
     for(let i=0;i<5;i++){
       await ensureRunning()
       const index=await page.evaluate(()=>probe().camera.index)
       cameras.add(index)
       await page.keyboard.press('c')
       assert.equal(await page.evaluate(()=>probe().camera.index),(index+1)%5)
       await page.waitForTimeout(240)
     }
     assert.equal(cameras.size,5)
   }
   const live=await page.evaluate(()=>probe().region)
   assert.ok(live.chunks.length>=5&&live.peak<=2&&!live.failed)
   await ensureRunning()
   await page.keyboard.press('Escape')
   await page.click('#home')
   await page.waitForFunction(()=>probe().state==='menu'&&probe().region.pending===0)
   await page.waitForTimeout(600)
   const r=await page.evaluate(()=>probe().region)
   assert.ok(r.retired&&r.builds===r.released&&!r.chunks.length&&!r.kits.length)
   residents.push([r.geometries,r.textures])
   console.log('After setup',run+1,residents.at(-1))
 }
 assert.deepEqual(residents[1],residents[2])
 assert.deepEqual(residents[2],residents[3])
 assert.deepEqual(errors,[])
}finally{await browser.close()}
