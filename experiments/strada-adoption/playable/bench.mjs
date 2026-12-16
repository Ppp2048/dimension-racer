import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import os from 'node:os'
import assert from 'node:assert/strict'

const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
function q(array){
  const sorted=array.toSorted((a,b)=>a-b)
  return [.5,.95,.99].map(p=>sorted[Math.ceil(p*sorted.length)-1])
}
const server=await preview()
const browser=await chromium.launch({channel:'chrome'})
const saved={}
const input={gas:1,turn:0,slide:false,boost:false,assist:true,recover:false,choice:-1}
const trace={section:'loop',inputs:Array(1440).fill(input)}
const report={chrome:browser.version(),os:os.version(),cpu:os.cpus()[0].model,ram:os.totalmem(),
  seed:2048,hz:120,section:trace.section,input,ticks:1440,warmTicks:240,runs:[]}
try{
  for(const height of [720,1080])for(const id of ['A','B']){
    const order=['off','worklet','original']
    if((height===1080)!==(id==='B'))order.reverse()
    for(const backend of order){
      const width=height*16/9
      const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
      const errors=[]
      p.on('pageerror',e=>errors.push(e.message))
      await p.addInitScript(()=>{
        const proto=WebGL2RenderingContext.prototype
        let calls=0,tri=0
        for(const key of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
          const original=proto[key]
          proto[key]=function(...args){
            calls++
            if(args[0]===4)tri+=args[key.includes('Elements')?1:2]/3*(key.endsWith('Instanced')?args.at(-1):1)
            return original.apply(this,args)
          }
        }
        window.draws=[]
        function count(){
          if(calls)window.draws.push([calls,tri])
          calls=tri=0;requestAnimationFrame(count)
        }
        requestAnimationFrame(count)
      })
      await p.goto('http://127.0.0.1:5221/?test&native')
      await p.waitForFunction(()=>window.probe?.().readyAt)
      await p.click('[data-mode='+id+']')
      await p.selectOption('#backend',backend)
      await p.setInputFiles('#file',{name:'loop.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(trace))})
      await p.waitForFunction(()=>document.querySelector('#source').value==='file')
      await p.click('#start')
      await p.waitForFunction(()=>probe().state==='finished'||probe().state==='paused',null,{timeout:60000})
      const data=await p.evaluate(()=>{
        const c=document.querySelector('canvas')
        return {meta:probe(),...readRun(),size:[c.width,c.height],heap:performance.memory?.usedJSHeapSize,draws}
      })
      const {meta,frames,run,draws}=data
      assert.deepEqual(errors,[])
      assert.equal(meta.state,'finished')
      assert.equal(meta.audio.mode,backend)
      assert.ok(meta.vehicle)
      assert.deepEqual(data.size,[width,height])
      assert.deepEqual(run.inputs,trace.inputs)
      const digest=hash([run.rows.map(r=>r.slice(0,-1)),run.edges])
      saved[id]??=digest
      assert.equal(digest,saved[id])
      const windowed=frames.filter(f=>f[1]>=240)
      const times=windowed.slice(1).map((f,i)=>f[0]-windowed[i][0])
      const sample=draws.slice(-times.length)
      const {stats,underruns,underrunSeconds,rate,legacy}=meta.audio
      if(backend==='worklet')assert.ok(stats.blocks>0)
      if(backend==='original')assert.ok(legacy.ready)
      report.gpu=meta.gpu
      const row={height,id,backend,digest,frames:times.length,fps:1000*times.length/times.reduce((a,b)=>a+b),
        frameMs:q(times),mainMs:q(windowed.map(f=>f[2])),audioSubmitUs:q(windowed.map(f=>f[3]*1000)),
        tickUs:q(run.rows.slice(240).map(r=>r.at(-1))),heapBytes:data.heap,
        calls:q(sample.map(f=>f[0])),triangles:q(sample.map(f=>f[1])),loadMs:meta.readyAt,initMs:meta.initMs,
        soundMs:meta.soundMs,rate,underruns,underrunSeconds,stats,handling:run.summary}
      report.runs.push(row)
      console.log(height,id,backend,row.fps.toFixed(2),stats.gaps,underruns)
      await p.close()
    }
  }
  writeFileSync(process.argv[2]||'local-results.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
}finally{await browser.close();server.httpServer.close()}
