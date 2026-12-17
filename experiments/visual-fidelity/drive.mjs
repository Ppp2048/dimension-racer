import {chromium} from '@playwright/test'
import {createHash} from 'node:crypto'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import os from 'node:os'
import assert from 'node:assert/strict'
const args=process.argv.slice(2),photos=args.includes('photos'),adaptive=args.includes('auto')
const height=args.includes('1080')?1080:720, width=height*16/9
const browser=await chromium.launch({channel:'chrome',headless:photos||args.includes('headless')})
const report={chrome:browser.version(),host:os.version(),cpuModel:os.cpus()[0].model,ram:os.totalmem(),
  headless:photos||args.includes('headless'),width,height,adaptive}
const quantiles=a=>{
  const sorted=a.slice().sort((a,b)=>a-b)
  return [.5,.95,.99,1].map(q=>sorted[Math.ceil(q*a.length)-1])
}
const errors=[]
try{
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-480))})
 p.on('pageerror',e=>errors.push(e.stack.slice(0,480)))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(()=>{
   window.compiles=[]
   const proto=WebGL2RenderingContext.prototype
   for(const method of ['compileShader','linkProgram']){
     const f=proto[method]
     proto[method]=function(...args){
       const t=performance.now(),out=f.apply(this,args)
       compiles.push([t,performance.now()-t,method])
       return out
     }
   }
 })
 await p.goto('http://127.0.0.1:5240/?test'+(adaptive?'':'&native'))
 await p.waitForFunction(()=>window.probe?.().readyAt,undefined,{timeout:60000})
 if(photos){
    mkdirSync('views/drive',{recursive:true})
    await p.screenshot({path:'views/drive/menu.jpg',quality:92})
 }
 await p.selectOption('#backend',photos?'off':'original')
 await p.selectOption('#source','preset')
 await p.click('#start')
 await p.waitForFunction(()=>probe().state!=='loading',undefined,{timeout:120000})
 const metadata=await p.evaluate(()=>({state:probe().state,note:document.querySelector('#note').innerText,ready:probe().region.readyMs}))
 console.log(metadata)
 if(metadata.state!=='running')throw Error(JSON.stringify(errors))
 if(photos){
   for(const [s,name,index] of [[54,'launch',0],[230,'village',1],[605,'deck',0],[913,'falls',0],[1120,'hood',2],[1260,'tunnel',4],[1640,'canopy',3],[1780,'landmark',0],[2080,'turn',1],[2840,'downhill',0],[3180,'town',0]]){
     await p.waitForFunction(s=>probe().state!=='running'||probe().region.station>=s,s,{timeout:50000})
     if(await p.evaluate(()=>probe().state==='paused')){await p.click('#resume');await p.waitForFunction(s=>probe().region.station>=s,s)}
     const old=await p.evaluate(()=>probe().camera.index)
     for(let i=0;i<(index-old+5)%5;i++)await p.keyboard.press('c')
     await p.waitForTimeout(145)
     console.log(name,await p.evaluate(()=>[probe().region.station,probe().state,probe().camera.index]))
     await p.screenshot({path:'views/drive/'+name+'.jpg',quality:92})
   }
 }else{
   await p.evaluate(()=>{
     window.samples=[]
     window.started=performance.now()
     const id=setInterval(()=>{
       const {region:r,state,camera:c}=probe()
       samples.push([c.calls,c.triangles,r.geometries,r.textures,performance.memory?.usedJSHeapSize,r.pending,+r.busy,r.chunks.length,r.programs,r.size[0],r.size[1]])
       if(state!=='running')clearInterval(id)
     },350)
   })
   await p.waitForFunction(()=>probe().state!=='running',undefined,{timeout:240000})
   const {meta,frames,run,samples,costs,compiles,started}=await p.evaluate(()=>({
      meta:probe(),...readRun(),samples,costs:passCosts(),compiles,started}))
   assert.equal(meta.state,'finished')
   assert.ok(meta.vehicle&&meta.audio.legacy.ready&&meta.region.worker)
   const draws=frames.filter(a=>a[4]),dt=draws.slice(1).map((v,i)=>v[0]-draws[i][0])
   const seconds=dt.reduce((a,b)=>a+b,0)/1000
   const digest=createHash('sha256').update(JSON.stringify(run.rows.map(r=>r.slice(0,-1)))).digest('hex')
   assert.equal(digest,JSON.parse(readFileSync('../human-dimension/performance.json')).runs[0].digest)
   assert.equal(new Set(run.edges).size,10)
   assert.ok(meta.region.chunks.every(c=>c.startsWith('human/2048/')))
   if(!adaptive)assert.deepEqual(meta.region.size,[width,height])
   Object.assign(report,{seconds,intervals:dt.length,fps:dt.length/seconds,frameMs:quantiles(dt),over50:dt.filter(t=>t>50).length,
     gpu:meta.gpu,ready:meta.readyAt,startMs:meta.initMs,stream:meta.region,vehicle:run.summary,digest,
     programCalls:compiles.length,duringRun:compiles.filter(c=>c[0]>=started).length,apiMs:quantiles(compiles.map(c=>c[1])),
     cpu:Object.fromEntries(Object.entries(costs).map(([k,v])=>[k,{count:v.length,ms:quantiles(v)}])),
     ...Object.fromEntries(['calls','triangles','geometries','textures','heap','queue','workerBusy','chunks','programs','internalW','internalH'].map((k,i)=>[k,quantiles(samples.map(s=>s[i]))]))})
   await p.click('#home')
   await p.waitForTimeout(900)
   report.returned=await p.evaluate(()=>probe().region)
   assert.ok(report.returned.retired&&!report.returned.chunks.length)
   assert.deepEqual(errors,[])
   console.log(height,report.fps,report.frameMs,report.returned.geometries,report.returned.textures)
   const filename=args.find(a=>a.endsWith('.json'))||((adaptive?'tuned-':'native-')+height+'.json')
   writeFileSync(filename,JSON.stringify(report,null,2)+'\n',{flag:'wx'})
 }
 assert.deepEqual(errors,[])
}finally{if(errors.length)console.log(errors.slice(0,3));await browser.close()}
