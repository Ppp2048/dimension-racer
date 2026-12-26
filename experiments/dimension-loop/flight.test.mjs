// Use the actual Tour host. A click here is a real autoplay gesture.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {labels} from './chapters.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const clip=process.argv.includes('--local-voice')
const native=process.argv.includes('--1080')
const dir='test-results/flight-'+(native?'1080':'720')
const viewport=native?{width:1920,height:1080}:{width:1280,height:720}
const results=[]
mkdirSync(dir,{recursive:true})
try{
 const cars=process.argv.includes('--fleet')?[...labels.keys()]:[0]
 for(const model of cars){
   const p=await browser.newPage({viewport})
   const errors=[],voices=[]
   p.on('response',r=>{if(r.url().includes('wake-up-to-reality')&&r.url().endsWith('.mp3'))voices.push(r.status())})
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
   p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,400))}})
   await p.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5273)+'/?start=paper&inspect&flight=preview&car='+model+(native?'&native':''))
   const f=await (await p.waitForSelector('iframe[data-active]',{timeout:100000})).contentFrame()
   await f.evaluate(()=>{
     window.intervals=[]
     let last=0
     function sample(now){
       const t=loopRead().flight?.progress
       if(t>0&&t<1){
         if(last)intervals.push(now-last)
         last=now
       }
       if(t<1)requestAnimationFrame(sample)
     }
     requestAnimationFrame(sample)
   })
   await f.getByRole('button',{name:'Play space flight'}).click()
   for(const [id,mark] of Object.entries(model?{cruise:.37,road:1}:{pull:.13,cruise:.37,turn:.51,ink:.67,landing:.80,road:1})){
     await f.waitForFunction(t=>loopRead()?.flight?.progress>=t,mark,{timeout:15000})
     const state=await f.evaluate(()=>loopRead())
     assert.equal(state.model,model)
     if(id==='road')console.log('Car',model,state.flight,'ticks',state.ticks)
     await p.screenshot({path:dir+'/'+(model?model+'-':'')+id+'.jpg',quality:94})
     if(id==='cruise')assert.equal(state.ticks,0)
     if(id==='road'){
       assert.equal(state.flight.played,clip)
       assert.ok(state.ticks>0)
       assert.equal(await f.evaluate(()=>document.querySelector('canvas').style.filter),'')
     }
   }
   await f.waitForFunction(()=>loopRead().s>60)
   assert.deepEqual(voices,clip?[200]:[])
   assert.deepEqual(errors,[])
   const {times,size}=await f.evaluate(()=>({times:intervals,size:loopRead().render.size}))
   assert.deepEqual(size,[viewport.width,viewport.height])
   assert.ok(times.length>1)
   times.sort((a,b)=>a-b)
   results.push({name:labels[model],size,frames:times.length,meanFps:+(1000*times.length/times.reduce((a,b)=>a+b,0)).toFixed(2),
     p95:+times[Math.floor(times.length*.95)].toFixed(1),errors})
   writeFileSync(dir+'/samples.json',JSON.stringify({browser:browser.version(),results},null,2))
   await p.close()
 }
}finally{await browser.close()}
