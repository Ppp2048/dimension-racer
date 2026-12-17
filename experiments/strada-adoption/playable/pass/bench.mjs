import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {writeFileSync} from 'node:fs'
import os from 'node:os'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

function quantiles(a){
  a.sort((x,y)=>x-y)
  return [.5,.95,.99].map(p=>a[Math.ceil(a.length*p)-1])
}
const server=await preview()
const browser=await chromium.launch({channel:'chrome'})
const report={os:os.version(),cpu:os.cpus()[0].model,ram:os.totalmem(),chrome:browser.version(),runs:[]}
try{
  for(const height of [720,1080]){
    const width=height*16/9
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
    await p.goto('http://127.0.0.1:5221/?test&native')
    await p.waitForFunction(()=>window.probe?.().readyAt)
    await p.selectOption('#section','pass')
    await p.selectOption('#source','preset')
    await p.selectOption('#backend','original')
    await p.click('#start')
    await p.waitForFunction(()=>probe().state==='running',null,{timeout:45000})
    await p.evaluate(()=>{
      window.sample=[]
      const timer=setInterval(()=>{
        const {tick,camera,state}=probe()
        sample.push([tick,camera.calls,camera.triangles,performance.memory?.usedJSHeapSize])
        if(state!=='running')clearInterval(timer)
      },500)
    })
    await p.waitForFunction(()=>probe().state!=='running',null,{timeout:210000})
    const {meta,frames,run,counts,size}=await p.evaluate(()=>{
      const c=document.querySelector('canvas')
      return {meta:probe(),...readRun(),counts:sample,size:[c.width,c.height]}
    })
    console.log(height,meta.state,meta.tick,meta.gpu,errors)
    assert.equal(meta.state,'finished')
    assert.ok(meta.vehicle&&meta.audio.legacy.ready)
    assert.deepEqual(size,[width,height])
    assert.deepEqual(errors,[])
    const draw=frames.filter(f=>f[4]),times=draw.slice(1).map((f,i)=>f[0]-draw[i][0])
    const seconds=times.reduce((x,y)=>x+y)/1000
    const result={size,seconds,frames:times.length,fps:times.length/seconds,frameMs:quantiles(times),
      longestMs:times.at(-1),over50:times.filter(x=>x>50).length,mainMs:quantiles(frames.map(f=>f[2])),
      tickUs:quantiles(run.rows.map(r=>r.at(-1))),calls:quantiles(counts.map(c=>c[1])),
      triangles:quantiles(counts.map(c=>c[2])),heapBytes:quantiles(counts.map(c=>c[3])),
      loadMs:meta.readyAt,initMs:meta.initMs,gpu:meta.gpu,vehicle:run.summary,edges:[...new Set(run.edges)],
      digest:createHash('sha256').update(JSON.stringify(run.rows.map(r=>r.slice(0,-1)))).digest('hex')}
    console.log(result.fps,result.frameMs,result.vehicle)
    report.runs.push(result)
    await p.close()
  }
  assert.equal(report.runs[0].digest,report.runs[1].digest)
  writeFileSync(process.argv[2]||'local-pass.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
}finally{await browser.close();server.httpServer.close()}
