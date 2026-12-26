// Two foreground drives. Use Chrome's animation timestamps and leave real input,
// the production animation loop of this experiment, vehicle audio and HUD running.
import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=process.env.BOOK_URL??'http://127.0.0.1:5260/'
const output=process.env.BOOK_OUTPUT??'work/check'
mkdirSync(output,{recursive:true})
for(const height of [1080,720]){
 const width=height*16/9
 const browser=await chromium.launch({channel:'chrome',headless:false,args:['--window-position=0,0']})
 try{
   const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.goto(base)
   await p.waitForFunction(()=>!document.querySelector('#start').disabled,null,{timeout:60000})
   const system=await p.evaluate(()=>{
     const c=document.querySelector('canvas'),gl=c.getContext('webgl2')
     const gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
     return {gpu,width:c.width,height:c.height}
   })
   assert.equal(system.width,width);assert.equal(system.height,height)
   await p.locator('#start').click()
   await p.keyboard.down('w')
   const data=await p.evaluate(()=>new Promise(resolve=>{
     const heap=[],rows=[],bar=document.querySelector('progress')
     let last=0
     function sample(now){
       if(last)rows.push([Number(bar.value.toFixed(2)),Number((now-last).toFixed(2))])
       if(rows.length%60===0&&performance.memory)heap.push([bar.value,performance.memory.usedJSHeapSize])
       last=now
       if(document.querySelector('dialog').open||rows.length>17000)
          return resolve({heap,rows,title:document.querySelector('h2').textContent,seconds:document.querySelector('#data').textContent})
       requestAnimationFrame(sample)
     }
     requestAnimationFrame(sample)
   }))
   await p.keyboard.up('w')
   const stats=rows=>{
     const a=rows.map(r=>r[1]).sort((x,y)=>x-y)
     return {frames:a.length,fps:+(1000*a.length/a.reduce((s,x)=>s+x,0)).toFixed(2),
       median:a[Math.floor(a.length*.5)],p95:a[Math.floor(a.length*.95)],p99:a[Math.floor(a.length*.99)],max:a.at(-1),over50:a.filter(t=>t>50).length}
   }
   const summary={full:stats(data.rows),city:stats(data.rows.filter(([s])=>s>=2090&&s<2830))}
   if(data.heap.length)summary.heapMiB={first:data.heap[0][1]/1048576,peak:Math.max(...data.heap.map(r=>r[1]))/1048576,last:data.heap.at(-1)[1]/1048576}
   console.log(height,system,summary,data.title,data.seconds)
   writeFileSync(output+'/live-'+height+'.json',JSON.stringify({version:browser.version(),system,summary,errors,...data}))
   assert.deepEqual(errors,[])
   assert.equal(data.title,'Passage complete')
 }finally{await browser.close()}
}
