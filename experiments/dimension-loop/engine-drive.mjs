// Native-size, real-time check of the selected Tour motor and cockpit.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const host='http://127.0.0.1:'+(process.env.TOUR_PORT||5282)
const dir='test-results/car-sound'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const rows=[]
 for(const [width,height] of [[1280,720],[1920,1080]]){
   const p=await browser.newPage({viewport:{width,height}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.goto(host+'/?inspect&native&start=valdora&car=2')
   const f=await (await p.waitForSelector('iframe[data-active]',{timeout:120000})).contentFrame()
   await f.waitForFunction(()=>window.loopRead?.().mode==='running')
   for(let i=0;i<4;i++)await p.keyboard.press('c')
   await p.keyboard.down('w')
   await f.waitForFunction(()=>loopRead().s>=20)
   const before=await p.evaluate(()=>tourAudio())
   const {times,state,dimensions}=await f.evaluate(()=>new Promise(resolve=>{
     const marks=[],sizes=new Set()
     // HUD clock is written once per submitted draw in the linked driver.
     const watch=new MutationObserver(()=>{
       const t=document.timeline.currentTime
       marks.push(t)
       sizes.add(loopRead().render.size.join('x'))
       if(t-marks[0]>=5000){
         watch.disconnect()
         resolve({state:loopRead(),times:marks.slice(1).map((n,i)=>n-marks[i]),dimensions:[...sizes]})
       }
     })
     watch.observe(document.querySelector('#clock'),{childList:true})
   }))
   await p.keyboard.up('w')
   const bus=await p.evaluate(()=>tourAudio())
   assert.equal(bus.state,'running')
   assert.equal(bus.profile,'carbon')
   assert.equal(bus.rates.length,2)
   assert.ok(bus.stats.blocks>before.stats.blocks&&bus.gain>0)
   assert.equal(bus.stats.gaps,0)
   assert.equal(state.camera.index,4)
   assert.equal(state.recoveries,0)
   assert.deepEqual(dimensions,[width+'x'+height])
   assert.deepEqual(errors,[])
   await p.screenshot({path:dir+'/cockpit-'+height+'.jpg',quality:94})
   const sorted=times.slice().sort((a,b)=>a-b)
   const pct=n=>+sorted[Math.ceil(n*times.length)-1].toFixed(1)
   const row={browser:browser.version(),gpu:state.gpu,dimensions,frames:times.length,end:state.s,
     fps:+(1000*times.length/times.reduce((a,b)=>a+b)).toFixed(2),median:pct(.5),p95:pct(.95),max:pct(1),bus}
   rows.push({...row,times})
   console.log(row)
   await p.close()
 }
 writeFileSync(dir+'/native.json',JSON.stringify(rows,null,2))
}finally{await browser.close()}
