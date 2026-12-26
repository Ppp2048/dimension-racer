import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {engines} from './engines.mjs'
import {chapters,labels} from './chapters.mjs'

const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5273)
const folder='test-results/swap'
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const targets=process.argv.slice(2)
try{
 for(const [id] of chapters){
   if(targets.length&&!targets.includes(id))continue
   const p=await browser.newPage({viewport:{width:1280,height:720}})
   const errors=[]
   await p.addInitScript(()=>{
     window.events=[]
     for(const type of ['blur','focus','keydown','visibilitychange'])window.addEventListener(type,e=>{
       window.events.push([type,e.code||'',Math.round(performance.now()),window.loopRead?.().mode])
     })
   })
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL ERROR/.test(m.text()))errors.push(m.text().slice(0,300))})
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   try{
     await p.goto(base+'/?inspect&muted&start='+id)
     const f=await (await p.waitForSelector('iframe[data-active]',{timeout:160000})).contentFrame()
     const read=()=>f.evaluate(()=>loopRead())
     const menu=f.locator('#tourMenu')
     const screenshot=tag=>p.screenshot({path:folder+'/'+id+'-'+tag+'.jpg',quality:95})
     async function swap(model,shot=false){
       await p.keyboard.press('Escape')
       await menu.waitFor({timeout:15000})
       const a=await read()
       assert.equal(a.mode,'paused')
       await menu.getByRole('button',{name:/Change car/}).click()
       assert.equal(await menu.locator('[data-car]').count(),labels.length)
       assert.ok(await menu.locator('[data-car="'+a.model+'"]').isDisabled())
       if(shot){await p.mouse.move(1090,342);await screenshot('menu')}
       // Capture in the close event before another RAF can run physics.
       await f.evaluate(()=>document.querySelector('#tourMenu').addEventListener('close',()=>{
         window.atSwap=loopRead()
       },{capture:true,once:true}))
       await menu.locator('[data-car="'+model+'"]').click()
       await menu.waitFor({state:'detached',timeout:20000})
       const b=await f.evaluate(()=>window.atSwap)
       for(const k of ['ticks','position','rotation','speed','s','gear','damage','recoveries','assist','scuffs'])
         assert.deepEqual(b[k],a[k],k)
       assert.equal(b.model,model)
       assert.equal(b.camera.index,a.camera.index)
       assert.equal(b.rig.lit,a.rig.lit)
       assert.notEqual(b.rig.triangles,a.rig.triangles)
       await f.waitForFunction(t=>loopRead().ticks>t+3,a.ticks,{timeout:8000})
       assert.equal(await p.evaluate(()=>window.tourAudio().profile),engines[model])
       assert.deepEqual(errors,[])
       console.log(id,'swap',a.model,'->',model,'station',a.s.toFixed(1),'speed',a.speed.toFixed(2),'tick',a.ticks)
     }
     await f.waitForFunction(()=>window.loopRead?.().ticks>6)
     await p.mouse.click(600,370)
     await f.waitForFunction(()=>document.hasFocus()&&['driving','running'].includes(loopRead().mode),null,{timeout:6000})
     await p.keyboard.press('l')
     await swap({valdora:3,celestial:7,glitched:4,paper:2,ages:6,wilds:9}[id],true)
     await screenshot('changed')
     await p.keyboard.down('w')
     const at=id==='paper'?247:id==='wilds'?151:42
     await f.waitForFunction(s=>loopRead().s>s&&loopRead().speed>14&&!loopRead().locked,at,{timeout:60000})
     await p.keyboard.up('w')
     assert.equal((await read()).scuffs?.segments??0,0,'straight')
     const tick=(await read()).ticks
     await p.keyboard.down('Space')
     await p.keyboard.down('a')
     await f.waitForFunction(t=>loopRead().ticks>=t+66,tick)
     await p.keyboard.up('a')
     await p.keyboard.up('Space')
     const drift=await read()
     console.log(id,'scuffs',drift.scuffs,drift.speed.toFixed(2))
     await screenshot('drift')
     if(['ages','glitched'].includes(id))assert.ok(!drift.scuffs?.segments)
     else assert.ok(drift.scuffs?.segments>0&&drift.scuffs.visible)
     await p.keyboard.down('b')
     await p.waitForTimeout(270)
     await screenshot('back')
     await p.keyboard.up('b')
     for(let i=0;i<4;i++)await p.keyboard.press('c')
     await swap(0)
     await screenshot('cockpit')
     assert.deepEqual(errors,[])
   }catch(e){
     console.error(id,errors.slice(0,3),e.stack.slice(0,550),await p.frames()[1]?.evaluate(()=>[document.hasFocus(),window.loopRead?.().mode,window.events]).catch(()=>null))
     await p.screenshot({path:folder+'/'+id+'-error.jpg'})
     process.exitCode=1
   }finally{await p.close()}
 }
}finally{await browser.close()}
