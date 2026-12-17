import {chromium} from '@playwright/test'
import {verifyRun} from './check-run.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import os from 'node:os'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const report={cpu:os.cpus()[0].model,os:os.version(),ram:os.totalmem(),chrome:browser.version(),runs:[]}
const look=process.argv.includes('--look')
const shots=process.argv.includes('--shots')||look,quick=process.argv.includes('--quick')
const folder=quick?'work':'views'
mkdirSync(folder,{recursive:true})
const err=[]
const q=a=>[.5,.95,.99,1].map(p=>a.slice().sort((a,b)=>a-b)[Math.ceil(p*a.length)-1])
try{
for(const height of shots||quick?[720]:[720,1080]){
 const p=await browser.newPage({viewport:{width:height*16/9,height},deviceScaleFactor:1})
 p.on('pageerror',e=>{if(err.length<5)console.log(e.message.slice(0,800));err.push(e.message)})
 p.on('console',e=>{if(e.type()==='error'){if(err.length<5)console.log(e.text().slice(0,1000));err.push(e.text())}})
 p.on('response',r=>{if(!r.ok()&&r.status()!==304)console.log('http',r.url(),r.status())})
 // Screenshot readback can stall a slow GPU long enough to trigger the pause guard.
 // Limit only the photo session clock. Benchmarks always receive browser timestamps.
 if(shots||quick)await p.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window)
   let prev=0,offset=0
   window.requestAnimationFrame=fn=>raf(t=>{
     if(prev)offset+=Math.max(0,t-prev-125)
     prev=t
     fn(t-offset)
   })
 })
 await p.goto('http://127.0.0.1:5230/?native&test')
 await p.waitForFunction(()=>window.probe?.().readyAt)
 if(shots&&!look)await p.screenshot({path:folder+'/menu.jpg',quality:91})
 await p.selectOption('#backend',shots||quick?'off':'original')
 await p.selectOption('#source','preset')
 await p.click('#start')
 await p.waitForFunction(()=>probe().state!=='loading',undefined,{timeout:90000})
 console.log('Start',height,await p.evaluate(()=>[probe().state,probe().region,document.querySelector('#note').textContent]))
 if(shots||quick){
   const sequence=[[36,'approach',0],[130,'roadside',2],[260,'village',0],[347,'windows',4],[568,'bridge',1],[687,'lake',2],[914,'forest',0],[1120,'mountains',1],[1245,'tunnel',3],[1348,'exit',2],[1530,'canopy',4],[1785,'summit',0],[2093,'hairpin',1],[2470,'descent',0],[3170,'valley',0]]
   const glances=[[62,'ridge',1,'e'],[257,'facade',0,'q'],[594,'waterfront',1,'e']]
   for(const [s,name,view,glance] of look?glances:sequence){
     await p.waitForFunction(s=>probe().region.station>=s||probe().state!=='running',s,{timeout:55000})
     const [state,idx]=await p.evaluate(()=>[probe().state,probe().camera.index])
     if(state==='paused')await p.click('#resume')
     for(let i=0;i<(view-idx+5)%5;i++)await p.keyboard.press('c')
     const key=glance||(name==='roadside'?'q':'')
     if(key){
       await p.keyboard.down(key)
       await p.waitForFunction(()=>Math.abs(probe().camera.angle)>.84)
     }
     await p.waitForTimeout(110)
     console.log(name,await p.evaluate(()=>[probe().region.station,probe().camera.triangles,probe().region.failed]))
     await p.screenshot({path:folder+'/'+name+'.jpg',quality:91})
     if(key)await p.keyboard.up(key)
     assert.equal(await p.evaluate(()=>probe().state),'running')
     if(err.length||quick&&s>=568)break
   }
 }else{
   await p.evaluate(()=>{
     window.samples=[]
     const id=setInterval(()=>{
       const {state,region,camera}=probe()
       samples.push([camera.calls,camera.triangles,region.geometries,region.textures,performance.memory?.usedJSHeapSize,region.chunks.length])
       if(state!=='running')clearInterval(id)
     },500)
   })
   await p.waitForFunction(()=>probe().state!=='running',undefined,{timeout:210000})
   const {meta,run,frames,samples,size}=await p.evaluate(()=>({meta:probe(),...readRun(),samples,size:[document.querySelector('canvas').width,document.querySelector('canvas').height]}))
   assert.equal(meta.state,'finished')
   assert.ok(meta.vehicle&&meta.audio.legacy.ready&&!meta.region.failed)
   assert.equal(run.dimension,'human')
   assert.deepEqual(size,[height*16/9,height])
   const draws=frames.filter(a=>a[4]),times=draws.slice(1).map((a,i)=>a[0]-draws[i][0])
   const seconds=times.reduce((a,b)=>a+b)/1000
   const result={size,seconds,frames:times.length,fps:times.length/seconds,frameMs:q(times),over50:times.filter(t=>t>50).length,
     tickUs:q(run.rows.map(r=>r.at(-1))),loadMs:meta.readyAt,initMs:meta.initMs,gpu:meta.gpu,vehicle:run.summary,edges:[...new Set(run.edges)],
     digest:createHash('sha256').update(JSON.stringify(run.rows.map(r=>r.slice(0,-1)))).digest('hex'),stream:meta.region,
     ...Object.fromEntries(['calls','triangles','geometries','textures','heapBytes','chunks'].map((key,i)=>[key,q(samples.map(r=>r[i]))]))}
   console.log(height,result.fps,result.frameMs,result.vehicle,result.stream)
   verifyRun(result)
   report.runs.push(result)
 }
 await p.close()
}
assert.equal(err.length,0)
if(!shots&&!quick){
  assert.equal(report.runs[0].digest,report.runs[1].digest)
  writeFileSync(process.argv[2]||'work/run.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
}
}finally{await browser.close()}
