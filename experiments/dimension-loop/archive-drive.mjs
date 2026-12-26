import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='review',h='720']=process.argv.slice(2)
const out='test-results/archive-'+tag
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:h==='720'?1280:1920,height:+h}})
 const events=[],errors=[],tasks=[]
 if(process.argv.includes('--isolate'))await page.route('**/ages/?**',route=>route.fulfill({contentType:'text/html',body:`<title>isolated control</title><script>parent.postMessage({type:"dimension:ready"},new URLSearchParams(location.search).get("journey"))</script>`}))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.text().startsWith('dr:'))tasks.push(JSON.parse(m.text().slice(3)))})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
    const wall=()=>Math.round(performance.now()+performance.timeOrigin)
    if(self===top){
      window.historyLog=[[Math.round(performance.timeOrigin),'navigation',null]]
      addEventListener('message',e=>{if(['loop:flyby','loop:warm','loop:exit','loop:paint','dimension:ready'].includes(e.data?.type))
        historyLog.push([wall(),e.data.type,document.querySelector('iframe[data-active]')?.dataset.active])})
    }else{
      new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.duration>=85)
        console.log('dr:'+JSON.stringify([Math.round(performance.timeOrigin+e.startTime),location.pathname,Math.round(e.duration)]))}).observe({type:'longtask'})
      if(location.pathname!='/paper/')return
      const raf=requestAnimationFrame
      let last=0,lastS=0
      window.trace=[]
      function sample(now){
        const state=window.loopRead?.()
        if(state&&state.ticks>0){
          if(last)trace.push([wall(),Math.round(lastS),+(now-last).toFixed(1),state.ticks,state.recoveries,state.render.size.join('x')])
          last=now;lastS=state.s
        }
        raf(sample)
      }
      raf(sample)
    }
 })
 const via=process.argv.includes('--via-glitch')
 const port=process.env.TOUR_PORT||5273
 if(via)await page.addInitScript(()=>{
   if(location.pathname!=='/glitched/')return
   // Skip the lead-in only. Use unmodified browser time for all of paper.
   const raf=requestAnimationFrame
   let clock=0,prev=-1
   window.requestAnimationFrame=fn=>raf(now=>{
     if(now!==prev){prev=now;clock+=380}
     fn(clock)
   })
 })
 await page.goto('http://127.0.0.1:'+port+'/?start='+(via?'glitched':'paper')+'&inspect&assist&muted&flight=0'+(h==='1080'?'&native':''))
 if(via){
   await page.waitForSelector('iframe[data-active=glitched]',{timeout:120000})
   await page.keyboard.down('w')
 }
 const frame=await (await page.waitForSelector('iframe[data-active=paper]',{timeout:150000})).contentFrame()
 await frame.waitForFunction(()=>window.loopRead?.()?.mode==='driving')
 await page.keyboard.down('w')
 await frame.waitForFunction(()=>window.loopRead().s>3580||window.loopRead().mode==='paused',null,{timeout:135000})
 const {rows,state,gpu}=await frame.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2')
 return {rows:trace,state:loopRead(),gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}})
 const stats=[]
 for(const [lo,hi] of [[0,1760],[1760,2190],[2190,2750],[2750,3580],[1950,2750]]){
   const data=rows.filter(r=>r[1]>=lo&&r[1]<hi)
   if(!data.length)continue
   const ms=data.map(r=>r[2]).sort((a,b)=>a-b)
   stats.push({lo,hi,fps:+(1000*ms.length/ms.reduce((a,b)=>a+b,0)).toFixed(2),p95:ms[Math.floor(.95*ms.length)],p99:ms[Math.floor(.99*ms.length)],max:ms.at(-1),over100:ms.filter(x=>x>100).length,sizes:[...new Set(data.map(x=>x[5]))]})
 }
 if(!process.argv.includes('--isolate')&&state.mode==='driving'){
   await page.waitForSelector('iframe[data-active=ages]',{timeout:120000})
   await page.waitForFunction(()=>historyLog.some(e=>e[1]==='loop:paint'&&e[2]==='ages'),null,{timeout:35000})
   await page.waitForFunction(()=>!document.body.dataset.blending)
   const next=await (await page.waitForSelector('iframe[data-active=ages]')).contentFrame()
   await next.waitForFunction(()=>loopRead().speed>1&&loopRead().s>125,null,{timeout:30000})
 }
 events.push(...await page.evaluate(()=>historyLog))
 const peaks=rows.filter(r=>r[2]>83).map(([ts,s,dt])=>[s,dt,...tasks.filter(([t,,d])=>t<ts+15&&t+d>ts-dt-30).map(([,name,d])=>name+d)])
 const result={browser:browser.version(),gpu,h,via,state:state.mode,end:state.s,recoveries:state.recoveries,stats,peaks,events,errors}
 console.log(JSON.stringify(result))
 writeFileSync(out+'/summary.json',JSON.stringify(result,null,2))
 writeFileSync(out+'/frames.json',JSON.stringify({rows,tasks}))
 assert.deepEqual(errors,[])
 assert.ok(state.s>=3580&&state.recoveries===0)
}finally{await browser.close()}
