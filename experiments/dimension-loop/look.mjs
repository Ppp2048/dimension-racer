import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const [label='palace',port='5270',chapter='celestial']=process.argv.slice(2)
const dir='test-results/look-'+label
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[],timings=[]
 page.on('pageerror',e=>{console.log(e.message.slice(0,260));errors.push(e.message)})
 page.on('console',m=>{
   if(m.type()==='error'){console.log(m.text().slice(0,520));errors.push(m.text())}
   if(m.text().startsWith('LONG '))timings.push(m.text())
 })
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await page.addInitScript(()=>{
   if(window===parent)return
   new PerformanceObserver(list=>{for(const e of list.getEntries()){
     if(e.duration>400)console.log('LONG '+Math.round(e.startTime)+' '+Math.round(e.duration)+' '+e.name)
   }}).observe({type:'longtask'})
   const raf=requestAnimationFrame
   let last,t=0
   window.mark=0
   window.requestAnimationFrame=cb=>raf(now=>{
     if(last!==now){
       last=now
       if(!window.loopRead?.()?.ticks||window.loopRead().s<window.mark)t+=window.mark<140?.085*1000:305
     }
     cb(t)
   })
 })
 const origin='http://127.0.0.1:'+port
 await page.route(origin+'/review',route=>route.fulfill({contentType:'text/html',body:`
   <style>iframe{position:fixed;inset:0;border:none;width:100%;height:100%}</style>
   <script>onmessage=e=>{
    if(e.origin!==location.origin||e.data.type!=='dimension:ready')return
    e.source.focus()
    e.source.postMessage({type:'dimension:enter',speed:36,gear:3,model:0,view:0,held:['KeyW'],muted:true,metric:true},location.origin)
   }</script>
   <iframe src="/${chapter}/?chapter=${chapter}&loop=1&inspect&journey=${origin}&native"></iframe>`}))
 await page.goto(origin+'/review',{waitUntil:'domcontentloaded'})
 const frame=page.frames()[1]
 await frame.waitForFunction(()=>window.loopRead?.()?.mode==='running',null,{timeout:150000}).catch(e=>{throw Error(errors[0]||e.message)})
 const stations=chapter==='celestial'?[16,74,122,215,305,488,784]:[3710,3795,3854]
 for(const at of stations){
   await frame.evaluate(s=>{window.mark=s},at)
   await frame.waitForFunction(s=>loopRead().s>=s,at,{timeout:75000})
   const state=await frame.evaluate(()=>loopRead())
   console.log('station',state.s,state.speed,state.camera.index)
   await page.screenshot({path:dir+'/'+at+'.jpg',quality:93})
   assert.equal(state.recoveries,0)
   assert.deepEqual(errors,[])
 }
 writeFileSync(dir+'/tasks.json',JSON.stringify(timings))
}finally{await b.close()}
