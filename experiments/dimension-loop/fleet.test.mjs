// Use the packed builds, the same host messages as the Tour and real keyboard events.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {labels} from './chapters.mjs'
const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5273)
const paper=process.argv.includes('--paper')
const out='test-results/fleet'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:93})
 if(!paper&&!process.argv.includes('--drive')){
   await p.goto(base+'/?car=0&muted')
   const bay=await (await p.waitForSelector('iframe[data-active]',{timeout:130000})).contentFrame()
   assert.equal(await bay.locator('.fleet button').count(),labels.length)
   for(const i of [...labels.keys(),0,9]){
     await bay.locator('.fleet button').nth(i).click()
     await bay.waitForFunction(name=>document.querySelector('#pit h2')?.textContent===name,labels[i])
     await p.mouse.move(30,80)
     await p.waitForTimeout(450)
     await shot('garage-'+i)
     if(i===4)assert.ok(await bay.locator('.fleet a').isVisible())
     console.log('Garage',labels[i])
   }
   await p.keyboard.press('e')
   await bay.waitForSelector('#pit',{state:'detached'})
   await p.keyboard.down('w')
   await bay.waitForFunction(()=>Number(document.querySelector('#speed strong').textContent)>6)
   assert.equal(await bay.textContent('#config'),labels[9])
   await p.keyboard.up('w')
   await shot('ignition')
   assert.deepEqual(errors,[])
 }
 if(paper){
   // Exercise the flight, assembly shaders and tyre repair in the supplied GLBs.
   await p.route(base+'/book/*',route=>{
     const model=Number(route.request().url().split('/').pop())
     return route.fulfill({contentType:'text/html',body:`<style>iframe{border:none;position:fixed;inset:0;width:100%;height:100%}</style>
       <script>onmessage=e=>{
         if(e.origin!==location.origin||e.data.type!=='dimension:ready')return
         e.source.focus()
         e.source.postMessage({type:'dimension:enter',model:${model},speed:30,gear:3,muted:true,assist:true,held:['KeyW'],
           metric:true,view:0,limited:false,damage:{body:[0,0,.3,0],casing:[0,0,1,0],quiet:0,corner:2}},location.origin)
       }</script>
       <iframe src="/paper/?loop&inspect&journey=${base}&arrival=rift&flight=1&car=${model}"></iframe>`})
   })
   for(let i=2;i<labels.length;i++){
     await p.goto(base+'/book/'+i,{waitUntil:'domcontentloaded'})
     const f=await (await p.waitForSelector('iframe')).contentFrame()
     await f.waitForFunction(()=>window.loopRead?.().flight?.progress>.24,null,{timeout:90000})
     assert.equal(await f.evaluate(()=>loopRead().model),i)
     await shot('flight-'+i)
     await f.waitForFunction(()=>loopRead().flight.progress===1)
     assert.equal(await f.evaluate(()=>loopRead().flight.played),false)
     assert.equal(await f.evaluate(()=>loopRead().damage?.corner),2)
     await p.keyboard.press('r')
     await f.waitForFunction(()=>!loopRead().damage)
     await f.waitForFunction(()=>loopRead().s>=105)
     await shot('paper-'+i)
     console.log('Flight, paper and repair',labels[i])
     assert.deepEqual(errors,[])
   }
 }
 // Standalone Tour host fixture avoids loading a second scene for every car.
 await p.route(base+'/fleet/*',route=>{
   const model=Number(route.request().url().split('/').pop())
   return route.fulfill({contentType:'text/html',body:`<style>body{margin:0}iframe{border:0;width:100%;height:100%}</style>
   <script>onmessage=e=>{
     if(e.origin!==location.origin||e.data.type!=='dimension:ready')return
     e.source.focus()
     e.source.postMessage({type:'dimension:enter',model:${model},speed:38,gear:3,muted:true,assist:false,
       held:[],metric:true,view:0,limited:false,damage:{body:[0,.4,0,0],casing:[0,1,0,0],quiet:0,corner:1}},location.origin)
   }</script>
   <iframe src="/glitched/?loop&inspect&journey=${base}&manual&chapter=glitched&car=${model}"></iframe>`})
 })
 for(let i=2;i<labels.length&&!paper&&!process.argv.includes('--garage');i++){
   await p.goto(base+'/fleet/'+i,{waitUntil:'domcontentloaded'})
   const f=p.frames()[1]
   await f.waitForFunction(()=>window.loopRead?.().mode==='running'&&loopRead().rig?.spin?.length===4,null,{timeout:95000})
   const state=()=>f.evaluate(()=>loopRead())
   await f.evaluate(()=>window.focus())
   const a=await state()
   assert.equal(a.model,i)
   assert.doesNotMatch(await f.textContent('#hints'),/repair/i)
   assert.ok(a.rig.head&&a.rig.tail)
   await p.keyboard.press('l')
   await p.keyboard.down('w')
   await p.keyboard.down('a')
   await f.waitForFunction(()=>Math.abs(loopRead().steer)>.01,null,{timeout:5500}).catch(async e=>{console.log(await state());throw e})
   const b=await state()
   assert.notEqual(a.rig.lit,b.rig.lit)
   assert.equal(b.rig.steer[0],0)
   assert.equal(b.rig.steer[1],0)
   assert.deepEqual(b.rig.steer,b.rig.calipers)
   assert.ok(b.rig.spin.every((v,j)=>Number.isFinite(v)&&v!==a.rig.spin[j]))
   assert.ok(b.rig.axle.every(Number.isFinite))
   await shot('drive-'+i)
   await f.waitForFunction(t=>loopRead().ticks>t+155,b.ticks)
   await p.keyboard.up('a');await p.keyboard.up('w')
   await p.keyboard.down('s')
   await f.waitForFunction(()=>loopRead().rig.brake)
   await p.keyboard.up('s')
   assert.equal((await state()).damage,undefined)
   assert.equal(await f.locator('#service:visible').count(),0)
   for(let j=0;j<4;j++)await p.keyboard.press('c')
   await p.waitForTimeout(320)
   const cockpit=(await state()).camera
   assert.equal(cockpit.index,4)
   assert.equal(cockpit.glass,false)
   assert.ok(cockpit.eye.every(Number.isFinite))
   await shot('inside-'+i)
   console.log('Drive',labels[i],b.rig.triangles)
   assert.deepEqual(errors,[])
 }
}finally{await browser.close()}
