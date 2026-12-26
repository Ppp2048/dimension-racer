import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const dir='test-results/pit-entry'
mkdirSync(dir,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 const workers=[]
 p.on('worker',w=>{if(w.url().includes('surface-worker'))workers.push(w.url())})
 await p.addInitScript(()=>{
   if(window!==top)return
   const play=AudioBufferSourceNode.prototype.start
   window.puffs=[]
   window.power=null
   window.gapMs=0
   let last
   addEventListener('message',({data})=>{
    if(data?.type!=='loop:motor')return
    const p=data.packet
    const now=performance.now()
    if(last&&p[1]>.95&&window.power?.pedal>.95)window.gapMs=Math.max(window.gapMs,now-last)
    last=now
    window.power={kmh:p[3]*65*3.6,rpm:p[0],pedal:p[1],cut:p[9],gear:p[82]}
   })
   AudioBufferSourceNode.prototype.start=function(...args){
    if(!this.loop&&this.buffer)puffs.push(this.buffer.duration)
    return play.apply(this,args)
   }
 })
 await p.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5283))
 for(let i=0;i<5;i++)await p.click('[data-car="1"]')
 await p.click('#start')
 const f=await(await p.waitForSelector('iframe[data-active]',{timeout:80000})).contentFrame()
 const start=Date.now()
 await p.keyboard.press('e')
 await f.waitForFunction(()=>document.querySelector('[data-ignite]')?.disabled)
 const queued=await f.textContent('[data-ignite]')
 if(queued.startsWith('Preparing')){
   await f.waitForFunction(()=>{
     const button=document.querySelector('[data-ignite]')
     return parseFloat(button?.style.getPropertyValue('--progress'))>0
   },null,{timeout:45000})
 }
 await f.waitForSelector('#pit',{state:'detached',timeout:85000})
 const wait=Date.now()-start
 assert.ok((await f.textContent('#config')).includes('Supra'))
 await p.keyboard.down('w')
 // 109 km/h overlaps the 2–3 upshift. A release during a cut should be silent.
 // Observe the actual powertrain instead of guessing from the rounded HUD.
 const lift=await (await p.waitForFunction(()=>{
    const s=window.power
    return s?.gear===3&&s.kmh>118&&s.cut===0&&s.pedal>.95?s:null
 },null,{timeout:55000})).jsonValue()
 await p.keyboard.up('w')
 await p.waitForTimeout(700)
 const puffs=await p.evaluate(()=>window.puffs)
 await p.screenshot({path:dir+'/driving.jpg',quality:94})
 const gapMs=await p.evaluate(()=>Math.round(window.gapMs))
 const results={queued,wait,lift,gapMs,puffs,workers:workers.length,errors}
 console.log(results)
 writeFileSync(dir+'/start.json',JSON.stringify(results,null,2))
 assert.equal(puffs.length,1)
 assert.ok(Math.abs(puffs[0]-.76)<.001)
 assert.ok(workers.length)
 assert.deepEqual(errors,[])
}finally{await b.close()}
