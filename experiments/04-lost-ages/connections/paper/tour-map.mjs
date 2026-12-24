import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const out='work/tour'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 for(const [vehicle,width,height,touch] of [
   ['porsche',1280,720,false],['gt',844,390,true],['car',1920,1080,false],
   ['rift',1280,720,false],['kestrel',844,390,true],['vesper',1280,720,false],
   ['carbon',1920,1080,false],['fastback',844,390,true],['nocturne',1280,720,false],['zonda',844,390,true],['amg',1280,720,false],['hybrid',844,390,true],['aventador',1280,720,false],['daytona',1280,720,false]
 ]){
   const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await p.goto('http://127.0.0.1:5260/?test&vehicle='+vehicle)
   await p.click('#start')
   assert.equal(await p.getAttribute('body','data-vehicle'),vehicle)
   for(const s of [220,1360,3740]){
     const pose=await p.evaluate(t=>window.book.inspect(t),s)
     assert.ok(pose.station>=s)
     assert.equal(Number(await p.textContent('#speed')),Math.round(Math.abs(pose.speed)*3.6))
     assert.equal(await p.textContent('#unit'),'km/h')
     assert.ok(await p.textContent('#gear'))
     for(const id of ['radar','dial']){
       const box=await p.locator('#'+id).boundingBox()
       assert.ok(box.width>75&&box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=height)
     }
     await p.screenshot({path:out+'/'+vehicle+s+'.jpg'})
     if(s===1360){
       if(touch)await p.tap('#radar')
       else await p.keyboard.press('m')
       await p.waitForSelector('#survey')
       assert.match(await p.textContent('#map'),/Victorian terraces.+km to the clock/)
       await p.screenshot({path:out+'/'+vehicle+'map.jpg'})
       await p.click('#resume')
       await p.waitForFunction(()=>window.book.report().state==='driving')
       if(width===1920||vehicle==='porsche'){
         const {times,end}=await p.evaluate(()=>window.book.benchmark(60))
         console.log(end.gpu,end.size,end.camera,'mean frame interval',times.reduce((a,b)=>a+b)/times.length)
       }
     }
   }
   assert.equal(await p.textContent('#waypoint'),'Clock portal')
   assert.deepEqual(errors,[])
   console.log(vehicle,'dashboard and map passed')
   await p.close()
 }
}finally{await browser.close()}
