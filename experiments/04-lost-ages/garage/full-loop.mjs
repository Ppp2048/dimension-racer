// Browser-native transitions. The short mode uses in-game checkpoints and
// accelerated rendering timestamps, without replacing portal or physics code.
// Run with REALTIME=1 to use wall clock. FULL=1 uses no checkpoint menus or
// injected start position and needs manual steering in headed Chrome.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {fleet} from './fleet.js'
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(fleet)
const swaps=process.env.SWAPS==='1'
const {OUT='captures/full-loop',REALTIME,FULL}=process.env
const cruise=process.env.CRUISE==='1'
const fast=!REALTIME&&!FULL
const browser=await chromium.launch({channel:'chrome',headless:!FULL,args:['--enable-gpu','--ignore-gpu-blocklist']})
for(let id of ids){
 assert.ok(Object.hasOwn(fleet,id))
 const root=OUT+'/'+id
 mkdirSync(root,{recursive:true})
 const p=await browser.newPage({viewport:{width:800,height:450}})
 const issues=[],cars=[],entries=[]
 const timer=setInterval(async()=>{const f=p.frames().at(-1);if(f)log('progress',await f.evaluate(()=>[location.port,Math.round(window.state?.d),document.body.dataset.mode,document.querySelector('progress')?.value,document.querySelector('#speed')?.textContent,document.querySelector('#route')?.textContent]).catch(()=>null))},10000)
 const start=Date.now()
 const log=(...args)=>console.log(id,Math.round((Date.now()-start)/1000),...args)
 p.on('pageerror',e=>{log('exception',e.message);issues.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){issues.push(m.text().slice(0,120));log('console',issues.at(-1))}})
 p.on('response',r=>{
   const url=new URL(r.url())
   if((url.pathname.endsWith('/'+id+'.glb')||(url.port==='5260'&&url.pathname.startsWith('/assets/'+id+'-')&&url.pathname.endsWith('.glb')))&&r.ok()&&!url.searchParams.has('import'))cars.push(url.port)
   if(r.status()>=400)issues.push([r.status(),url.pathname])
 })
 const snapshot=tag=>p.screenshot({path:root+'/'+tag+'.jpg',quality:84,timeout:10000}).catch(e=>log('screenshot',e.message.slice(0,80)))
 const next=async(parent,port,selector='body[data-mode=play]')=>{
   const f=await (await parent.waitForSelector('iframe',{state:'attached',timeout:FULL?600000:180000})).contentFrame()
   await f.waitForSelector(selector,{state:selector==='#hud'?'visible':'attached',timeout:120000})
   const url=new URL(f.url())
   const actual=await f.getAttribute('body','data-vehicle')
   const speed=await f.evaluate(()=>Number(document.querySelector('#speed strong,#speed:not(:has(strong))')?.textContent))
   log(port,'entered',actual,speed)
   assert.equal(actual,id)
   entries.push({port,actual,speed})
   assert.equal(url.port,port)
   assert.equal(url.searchParams.get('vehicle')?.replace('strada-v1','porsche')||'porsche',id) // The worlds leave out, or rename, their own built-in car. The line above checks the car on screen.
   await snapshot(port)
   return f
 }
 try{
  if(fast)await p.addInitScript(cruiseTiming=>{
    if(location.port==='5197')document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')e.target.playbackRate=8},true)
    const interval=({...(cruiseTiming?{'5198':75,'5197':85}:{}),'5195':107,'5260':560,'5196':84,'5250':560})[location.port]
    if(!interval)return
    const request=window.requestAnimationFrame.bind(window)
    let last,clock
    window.requestAnimationFrame=callback=>request(t=>{
      if(t!==last){clock=last===undefined?t:clock+interval;last=t}
      callback(clock)
    })
  },cruise)
  const select=async(frame,target)=>{
    if(!swaps)return
    const here=await frame.evaluate(()=>performance.timeOrigin)
    await frame.click('.sp-feature',{timeout:6000})
    await frame.click('[data-car='+target+']')
    await frame.waitForSelector('#sp-picker',{state:'detached',timeout:9000})
    assert.equal(await frame.getAttribute('body','data-vehicle'),target)
    assert.equal(await frame.evaluate(()=>performance.timeOrigin),here)
    log('swapped to',target)
    id=target
  }
  await p.goto('http://127.0.0.1:5198/?diagnostics&vehicle='+id)
  await p.waitForFunction(()=>window.ready,null,{timeout:60000})
  assert.equal(await p.evaluate(()=>(app.game.car.series?.key||'porsche')),id)
  if(!FULL&&!cruise)await p.evaluate(()=>{app.prefs.traffic=false;app.restart(7160,'drive')})
  if(swaps){
    await p.keyboard.down('w')
    await p.waitForTimeout(450)
    await p.keyboard.up('w')
    await p.keyboard.press('Escape')
    await select(p,'fastback')
    await p.keyboard.press('Escape')
  }
  if(cruise){
   await p.keyboard.press('v')
   await p.waitForFunction(()=>state.autopilot)
  }else await p.keyboard.down('w')
  await p.waitForFunction(()=>state.d>=7352,null,{timeout:FULL||cruise?900000:60000})
  log('tunnel 3')
  await p.keyboard.up('w')
  const sky=await next(p,'5197')
  const skip=async(f,button)=>{
    if(!FULL&&!cruise){
      await p.waitForTimeout(1000)
      await f.click('#pause')
      await select(f,({finale:'amg',practice:'daytona',gate:'aventador'})[button])
      await f.click('.sp-jumps button:text-is("'+({finale:'Last Gate',practice:'Approach black hole',gate:'Pharaoh’s mouth'})[button]+'")');log(button)
    }
    await p.keyboard.down('w')
  }
  await skip(sky,'finale')
  const glitch=await next(sky,'5195')
  await p.keyboard.up('w')
  await skip(glitch,'practice')
  const paper=await next(glitch,'5260','#hud')
  if(swaps){
    await p.keyboard.up('w')
    await paper.click('#pause')
    await select(paper,'zonda')
    await paper.click('[data-row=resume]')
  }
  await p.keyboard.down('w')
  const sand=await next(paper,'5196')
  await p.keyboard.up('w')
  await skip(sand,'gate')
  const jungle=await next(sand,'5250')
  if(swaps){
    await p.keyboard.up('w')
    await jungle.click('#pause')
    await select(jungle,'hybrid')
    await jungle.click('[data-row=resume]')
  }
  await p.keyboard.down('w')
  await jungle.waitForFunction(()=>document.querySelector('#route').textContent==='Living Wilds',null,{timeout:30000})
  log('forest')
  await p.waitForEvent('framenavigated',{predicate:f=>f===p.mainFrame()&&new URL(f.url()).port==='5198',timeout:180000})
  await p.waitForFunction(()=>window.ready,null,{timeout:60000})
  assert.equal(await p.evaluate(()=>(app.game.car.series?.key||'porsche')),id)
  await p.keyboard.up('w')
  await p.keyboard.down('w')
  await p.waitForFunction(()=>state.kmh>8,null,{timeout:16000})
  const returnedKmh=await p.evaluate(()=>state.kmh)
  await snapshot('returned')
  if(!swaps)assert.deepEqual(cars,['5198','5197','5195','5260','5196','5250','5198'].filter(port=>id!=='porsche'||port!=='5197')) // Alpine hands its own Porsche to Celestial.
  assert.deepEqual(issues,[])
  const mode=cruise?(fast?'cruise accelerated':'cruise realtime'):fast?'accelerated checkpoints':FULL?'manual':'checkpoints'
  const results={id,mode,swaps,cars,entries,returnedKmh,seconds:(Date.now()-start)/1000}
  writeFileSync(root+'/pass.json',JSON.stringify(results,null,2)+'\n')
  log('PASS',mode,returnedKmh)
 }catch(e){
  log('FAIL',e.message.slice(0,430),cars,issues)
  for(const f of p.frames())log(f.url().slice(0,140),await f.evaluate(()=>[document.body.dataset.mode,document.body.innerText.slice(0,128),document.querySelector('progress')?.value]).catch(()=>null))
  await snapshot('failure')
  process.exitCode=1
 }finally{clearInterval(timer);await p.close()}
}
await browser.close()
