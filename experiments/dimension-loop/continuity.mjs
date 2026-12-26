// Replay at real time around each join. Fast-forward the long connecting stretches.
// Measure parent-visible messages and active child RAF gaps separately.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const out='test-results/circuit-'+(process.argv[2]||'local')
mkdirSync(out,{recursive:true})
const errors=[]
const fromPaper=process.argv.includes('--archive')
const gates=process.argv.includes('--gates')
const realtime=process.argv.includes('--realtime'),iterations=realtime?540:240
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(({real,gates})=>{
   if(self===top){
     window.log=[]
     addEventListener('message',({source,data})=>{
       if(!data?.type)return
       const f=[...document.querySelectorAll('iframe')].find(f=>f.contentWindow===source)
       if(!f)return
       const id=new URL(f.src).pathname.split('/')[1]
       if(['loop:warm','loop:exit','dimension:ready','loop:paint','loop:forest','loop:approach','gaps'].includes(data.type))
         log.push({ms:Math.round(performance.now()),id,type:data.type,...data.gaps})
     })
     return
   }
   const id=location.pathname.split('/')[1]
   const end={valdora:3880,celestial:3000,glitched:2840,paper:3840,ages:3240}
   const raf=requestAnimationFrame
   let t=0,last,live=false
   window.requestAnimationFrame=cb=>raf(now=>{
     if(last!==now){
       const state=window.loopRead?.()
       const running=['driving','running'].includes(state?.mode)
       const s=state?.s||0
       const goal=id==='ages'&&state?.edge&&!state.edge.startsWith('lost-ages/')?3090:end[id]
       const gap=last?now-last:0
       if(running&&live&&gap>=80)parent.postMessage({type:'gaps',gaps:{s:Math.round(s),gap:Math.round(gap),goal}},new URLSearchParams(location.search).get('journey'))
       t+=!real&&running&&s>90&&s<goal-(gates?310:130)?(gates?85:260):Math.min(400,gap)
       live=running;last=now
     }
     cb(real?now:t)
   })
 },{real:realtime,gates})
 await p.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5273)+'/?inspect&assist&muted&flight=0'+(fromPaper?'&start=paper':''))
 await p.waitForFunction(()=>window.log.some(v=>v.type==='loop:paint'),null,{timeout:155000})
 await p.keyboard.down('w')
 let count=0
 for(let i=0;i<iterations;i++){
   await p.waitForTimeout(1500)
   const log=await p.evaluate(()=>window.log)
   const events=log.filter(v=>v.type!=='gaps')
   if(count!==events.length){
     for(const it of events.slice(count))console.log(it.ms,it.id,it.type)
     count=events.length
   }
   writeFileSync(out+'/trace.json',JSON.stringify({log,errors},null,1))
   assert.deepEqual(errors,[])
   if(gates&&log.some(v=>v.type==='loop:paint'&&v.id==='glitched')){
     await p.waitForTimeout(3500)
     const trace=await p.evaluate(()=>window.log)
     for(const [a,b] of [['valdora','celestial'],['celestial','glitched']]){
       const exit=trace.find(v=>v.id===a&&v.type==='loop:exit').ms
       const ready=trace.find(v=>v.id===b&&v.type==='dimension:ready').ms
       const reveal=trace.find(v=>v.id===b&&v.type==='loop:paint').ms
       const near=trace.filter(v=>v.gap&&v.ms>=exit-2600&&v.ms<reveal+2900)
       console.log(a,b,{spareMs:exit-ready,paintMs:reveal-exit,near})
     }
     writeFileSync(out+'/trace.json',JSON.stringify({log:trace,errors},null,1))
     assert.deepEqual(errors,[])
     break
   }
   if(fromPaper&&log.some(v=>v.type==='loop:paint'&&v.id==='ages')){
     const seam=log.find(v=>v.type==='loop:paint'&&v.id==='ages').ms-log.find(v=>v.type==='loop:exit'&&v.id==='paper').ms
     console.log('Archive exit to paint (ms)',seam)
     break
   }
   if(log.filter(v=>v.type==='loop:paint'&&v.id==='valdora').length===2){
     const gaps=log.filter(v=>v.gap)
     console.log('Over 80ms',gaps.length,'worst',gaps.sort((a,b)=>b.gap-a.gap).slice(0,4))
     assert.equal(events.filter(v=>v.type==='loop:forest').length,1)
     break
   }
   if(i===iterations-1)throw Error('Drive stalled')
 }
}finally{await browser.close()}
