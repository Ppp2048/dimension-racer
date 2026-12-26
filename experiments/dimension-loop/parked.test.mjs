// Park away from the launch grid. Check that a missing GLB, cancellation,
// keyboard selection and the already warming next chapter preserve the drive.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'

const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5273),folder='test-results/swap'
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const results=[]
 for(const height of [720,1080]){
   const width=height*16/9
   const p=await browser.newPage({viewport:{width,height}})
   const errors=[]
   let inject=false
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'&&!(inject&&m.text().includes('ERR_FAILED')))errors.push(m.text().slice(0,250))})
   await p.goto(base+'/?inspect&native&start=valdora&car=1&muted')
   const f=await (await p.waitForSelector('iframe[data-active]',{timeout:140000})).contentFrame()
   const menu=f.locator('#tourMenu')
   await f.waitForFunction(()=>window.loopRead?.().ticks>15)
   await p.mouse.click(600,320)
   await p.keyboard.down('w')
   await f.waitForFunction(()=>loopRead().s>=20)
   const timings=await f.evaluate(()=>new Promise(resolve=>{
     const frames=[]
     const watch=new MutationObserver(()=>{
       frames.push(document.timeline.currentTime)
       if(frames.at(-1)-frames[0]>=4500){
         watch.disconnect()
         resolve({frames,size:loopRead().render.size,gpu:loopRead().gpu})
       }
     })
     watch.observe(document.querySelector('#clock'),{childList:true})
   }))
   assert.deepEqual(timings.size,[width,height])
   await f.waitForFunction(()=>loopRead().s>116)
   await p.keyboard.up('w')
   await p.keyboard.down('s')
   await f.waitForFunction(()=>loopRead().speed<.65)
   await p.keyboard.up('s')
   await p.keyboard.press('Escape')
   await menu.waitFor()
   const original=await f.evaluate(()=>loopRead())
   assert.ok(original.s>116&&Math.abs(original.speed)<1.2,'must park on the road')
   const next=await (await p.waitForSelector('iframe:not([data-active])',{state:'attached'})).contentFrame()
   await next.waitForFunction(()=>window.loopRead?.().model===1,null,{timeout:150000})
   const choose=()=>menu.getByRole('button',{name:/Change car/}).click()
   await choose()
   await p.keyboard.press('Escape')
   await choose()
   if(height===720){
     inject=true
     await p.route(/nocturne-.*\.glb/,route=>route.abort(),{times:1})
     await menu.locator('[data-car="5"]').click()
     await menu.getByText(/Car unavailable/).waitFor({timeout:8000})
     inject=false
     assert.equal(await f.evaluate(()=>loopRead().model),1)
   }
   await f.evaluate(()=>document.querySelector('#tourMenu').addEventListener('close',()=>{
     window.parked=loopRead()
   },{capture:true,once:true}))
   const id=height===720?5:8
   await menu.locator('[data-car="'+id+'"]').focus()
   const start=performance.now()
   await p.keyboard.press('Enter')
   await menu.waitFor({state:'detached',timeout:45000})
   const after=await f.evaluate(()=>window.parked)
   const elapsed=Math.round(performance.now()-start)
   for(const field of ['s','ticks','rotation','position','speed','recoveries','gear','damage'])assert.deepEqual(original[field],after[field],field)
   assert.equal(after.model,id)
   await next.waitForFunction(id=>loopRead().model===id,id,{timeout:45000})
   assert.ok(!next.isDetached())
   await f.waitForFunction(t=>loopRead().ticks>t+10,after.ticks)
   assert.deepEqual(errors,[])
   const frames=timings.frames
   const ms=frames.slice(1).map((x,i)=>x-frames[i]).sort((a,b)=>a-b)
   const row={browser:browser.version(),gpu:timings.gpu,width,height,model:id,s:original.s,speed:original.speed,elapsed,
     frames:ms.length,fps:1000*ms.length/(frames.at(-1)-frames[0]),median:ms[Math.floor(.5*ms.length)],p95:ms[Math.floor(.95*ms.length)]}
   results.push(row)
   console.log(row)
   writeFileSync(folder+'/parked.json',JSON.stringify(results,null,2))
   await p.close()
 }
}finally{await browser.close()}
