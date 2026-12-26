import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chapters} from './chapters.mjs'
import {engines} from './engines.mjs'
const car=Number(process.env.TOUR_CAR)||0

const [label='tour',rate='1250',count='6',port='5270',first='valdora']=process.argv.slice(2)
const folder='test-results/travel-'+label
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const realtime=Number(rate)===0
const optics=process.argv.includes('--portals')
const thunder=process.argv.includes('--thunder')
const viewport=process.argv.includes('--1080')?{width:1920,height:1080}:realtime||optics?{width:1280,height:720}:{width:800,height:450}
const page=await browser.newPage({viewport})
const errors=[],tasks=[],strikes=[]
page.on('console',m=>{if(m.text().startsWith('STRIKE '))strikes.push(m.text())})
page.on('console',m=>{if(m.text().startsWith('LONG '))tasks.push(m.text())})
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))})
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await page.addInitScript(({step,optics})=>{
 const raf=window.requestAnimationFrame.bind(window)
 if(window!==parent){
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     if(this.buffer&&[1.2,2.45].some(length=>Math.abs(this.buffer.duration-length)<.0001)){
       const data=this.buffer.getChannelData(0)
       if(this.context.state==='running'&&data.some(v=>Math.abs(v)>.035))console.log('STRIKE '+location.pathname)
     }
     return start.apply(this,args)
   }
 }
 if(self===top){
   window.events=[]
   window.sectors={}
   window.transits=[]
   if(optics){
     let previous='',last=0
     function sample(now){
       const canvas=document.querySelector('iframe[data-active]')
       const id=document.querySelector('iframe[data-active]')?.dataset.active
       const alpha=canvas?Number(getComputedStyle(canvas).opacity):0
       if(id){
         if(previous&&previous!==id)
           transits.push({previous,id,alpha,phase:document.body.dataset.blending,opaque:[...document.querySelectorAll('iframe')].some(f=>getComputedStyle(f).opacity==='1'),loading:!document.querySelector('aside').hidden})
         if(alpha<1)transits.push({id,alpha,dt:now-last,loading:!document.querySelector('aside').hidden})
         previous=id;last=now
       }
       raf(sample)
     }
     raf(sample)
   }
   const log=(type,id)=>events.push([type,id,Math.round(performance.now())])
   addEventListener('message',e=>{
     const f=Array.from(document.querySelectorAll('iframe')).find(f=>f.contentWindow===e.source)
     if(e.data?.type==='loop:motor'){
       if(e.data.gain>0&&!window.live){
         window.live=true
         log('sound requested',f?.dataset.active)
       }
       return
     }
     if(!f||!(/^(dimension:|loop:)/.test(e.data?.type))||e.data.type==='loop:light')return
     const id=f.dataset.active||new URL(f.src).pathname.split('/')[1]
     if(e.data.type==='loop:forest')log('driving','wilds')
     if(e.data.type==='loop:sector'){sectors[id]=e.data.ms;return}
     if(e.data.type==='loop:peak'){f.dataset.peak=e.data.ms;return}
     if(e.data.type==='loop:driving'){log('driving',id);return}
     if(e.data.type==='loop:exit')events.push(['longest frame ms',id,Number(f.dataset.peak)||0])
     log(e.data.type,id)
   })
   const watch=new MutationObserver(ms=>{
     for(const m of ms)for(const node of m.addedNodes)if(node.tagName==='IFRAME')log('request',new URL(node.src).pathname.split('/')[1])
   })
   watch.observe(document,{subtree:true,childList:true})

 }else{
   let t=0,last,started=false,peak=0
   const dest=new URLSearchParams(location.search).get('journey')
   const relay=(type,ms)=>parent.postMessage({type,ms},dest)
   const range=step?null:({valdora:[1100,1480],celestial:[42,430],glitched:[2560,2825],paper:[3440,3836]})[location.pathname.split('/')[1]]
   const times=[],sizes=new Set()
   let done=false
   new PerformanceObserver(entries=>{
     for(const e of entries.getEntries())if(e.duration>180)
       console.log('LONG '+location.pathname+' '+Math.round(performance.timeOrigin+e.startTime)+' '+Math.round(e.duration)+' '+e.name)
   }).observe({type:'longtask'})
   window.requestAnimationFrame=cb=>raf(now=>{
     if(now!==last){
       if(started&&range&&!done){
         const state=window.loopRead(),s=state.s
         if(s>=range[1]){
           done=true
           relay('loop:sector',{range,times,sizes:[...sizes],recoveries:state.recoveries})
         }else if(s>=range[0]){
           times.push(+(now-last).toFixed(2));sizes.add(state.render.size.join('x'))
         }
       }
       if(started&&last&&now-last>peak){
         peak=now-last
         relay('loop:peak',Math.round(peak))
       }
       // Keep real rAF intervals through the approach and arrival. Speed up only
       // the middle of the chapter. The host animation clock is never changed.
       const state=optics&&window.loopRead?.()
       const end=({valdora:3880,celestial:3000,glitched:2825,paper:3840,ages:3090})[location.pathname.split('/')[1]]
       const gate=step&&state&&(state.s>end-200||state.s<110&&state.speed>1||state.chain>2920&&state.chain<3380)
       t+=(gate||optics&&location.pathname==='/glitched/'&&state?.s<190&&state?.speed>0)&&last?Math.min(1500,now-last):step;last=now
     }
     cb(step?t:now)
     if(!started&&window.loopRead?.()?.ticks>0){
       started=true;relay('loop:driving')
     }
   })
 }
},{step:Number(rate),optics})
try{
 let lastBlock=0
 const audio=[]
 const start=chapters.findIndex(c=>c[0]===first)
 assert.ok(start>=0)
 await page.goto('http://127.0.0.1:'+port+'/?inspect&assist&'+(thunder?'':'muted&')+'start='+first+'&car='+car+(process.argv.includes('--1080')?'&native':''))
 let desert
 for(let i=0;i<=+count;i++){
   const id=chapters[(start+i)%chapters.length][0]
   await page.waitForFunction(({id,i})=>{
     if(!document.querySelector('aside button').hidden)throw Error('Failed to load '+id)
     const f=document.querySelector('iframe[data-active]')
     return f?.dataset.active===id&&events.filter(e=>e[0]==='driving').length>i
   },{id,i},{timeout:210000})
   const log=await page.evaluate(()=>events)
   const frame=await (await page.waitForSelector('iframe[data-active]')).contentFrame()
   const state=await frame.evaluate(()=>window.loopRead())
   if(optics&&i&&id!=='wilds'){
     assert.equal(await page.locator('#veil').count(),0)
     await page.waitForTimeout(220)
     await page.screenshot({path:folder+'/into-'+id+'.jpg',quality:94})
     await page.waitForFunction(()=>!document.body.dataset.blending)
     await page.screenshot({path:folder+'/after-'+id+'.jpg',quality:94})
     assert.ok(state.speed>0)
   }
   if(thunder&&i){
     const bus=await page.evaluate(()=>window.tourAudio?.())
     console.log('Motor',id,bus)
     assert.equal(bus.profile,engines[car])
     if(car>=2){
       assert.equal(bus.rates.length,2)
     }
     assert.equal(bus.state,'running')
     assert.ok(bus.stats.blocks>lastBlock&&bus.gain>0)
     assert.equal(bus.stats.gaps,0)
     audio.push({id,...bus})
     lastBlock=bus.stats.blocks
     if(id==='paper')assert.ok(state.flight?.played)
   }
   if(id==='ages')desert={frame,ticks:state.ticks}
   if(id==='wilds'&&desert){
     assert.ok(frame===desert.frame,'Sphinx spawned another frame')
     assert.ok(state.ticks>desert.ticks&&state.chain>=3330)
     assert.ok(!log.some(([type,name])=>type==='loop:exit'&&name==='ages'||type==='request'&&name==='wilds'))
     assert.equal(await page.locator('#veil').count(),0)
   }
   console.log(id,Math.round(state.s),state.mode,JSON.stringify(log.slice(-4)))
   writeFileSync(folder+'/timings.json',JSON.stringify({stepMs:+rate,viewport,version:browser.version(),gpu:state.gpu,log,errors,tasks},null,2))
   assert.equal(state.recoveries,0)
   assert.deepEqual(errors,[])
   if(!i){
     assert.equal(state.camera.index,0)
     if(first==='valdora')assert.ok(Math.abs(state.s-13)<.1)
     else assert.ok(state.s>=0&&state.s<20)
     await page.keyboard.down('w')
     if((optics||realtime)&&first==='valdora'){
       await frame.waitForFunction(()=>{
         if(window.loopRead().mode==='paused')throw Error('Drive paused at '+window.loopRead().s)
         return window.loopRead().s>=3755
       },null,{timeout:200000})
       await page.screenshot({path:folder+'/bridge.jpg',quality:93})
       if(optics){
         await frame.waitForFunction(()=>window.loopRead().s>=3840)
         await page.screenshot({path:folder+'/strands.jpg',quality:94})
       }
     }
   }
   if(realtime&&first==='glitched'&&id==='ages'){
     const sectors=await page.evaluate(()=>window.sectors)
     for(const name of ['glitched','paper']){
       assert.ok(sectors[name]?.times.length>0)
       assert.equal(sectors[name].recoveries,0)
     }
     writeFileSync(folder+'/sectors.json',JSON.stringify(sectors,null,2))
     await frame.waitForFunction(()=>window.loopRead().s>=82,null,{timeout:25000})
     await page.screenshot({path:folder+'/arrival.jpg',quality:93})
   }
   if(optics&&id==='glitched'&&i>0){
     for(const mark of [44,85,126,164]){
       await frame.waitForFunction(s=>loopRead().s>=s,mark,{timeout:25000})
       await page.screenshot({path:folder+'/arc-'+mark+'.jpg',quality:95})
     }
   }
   if(optics&&id==='paper'&&i<+count){
     await frame.waitForFunction(()=>loopRead().s>3670,null,{timeout:180000})
     await page.screenshot({path:folder+'/cutting.jpg',quality:94})
     await frame.waitForFunction(()=>loopRead().s>3792,null,{timeout:18000})
     await page.screenshot({path:folder+'/vault.jpg',quality:94})
   }
   if(id==='celestial'){
     if(realtime){
       await frame.waitForFunction(()=>window.loopRead().s>=45,null,{timeout:12000})
       await page.screenshot({path:folder+'/arrival.jpg',quality:93})
     }
     await frame.waitForFunction(s=>window.loopRead()?.s>s,realtime?440:180,{timeout:60000})
     if(realtime){
       const sectors=await page.evaluate(()=>sectors)
       if(first==='valdora')for(const name of ['valdora','celestial']){
         assert.ok(sectors[name]?.times.length>0)
         assert.equal(sectors[name].recoveries,0)
       }
       writeFileSync(folder+'/sectors.json',JSON.stringify(sectors,null,2))
     }
     await page.screenshot({path:folder+'/divide.jpg'})
     if(optics&&i<+count){
       await frame.waitForFunction(()=>loopRead().s>2966,null,{timeout:180000})
       await page.screenshot({path:folder+'/storm.jpg',quality:94})
       if(thunder){
         const bus=await page.evaluate(()=>window.tourAudio())
         assert.equal(bus.state,'running')
         assert.ok(bus.stats.blocks>lastBlock&&bus.gain>0)
         lastBlock=bus.stats.blocks
         audio.push({id,...bus})
       }
     }
   }
 }
 console.log('Thunder',strikes)
 if(thunder){
   assert.deepEqual(strikes,['STRIKE /celestial/','STRIKE /glitched/'])
   writeFileSync(folder+'/audio.json',JSON.stringify({audio,strikes},null,2))
 }
 else assert.deepEqual(strikes,[])
 if(optics){
   const trace=await page.evaluate(()=>transits)
   writeFileSync(folder+'/transits.json',JSON.stringify(trace,null,2))
   const changes=trace.filter(t=>t.previous)
   console.log(changes)
   assert.equal(changes.length,+count)
   assert.ok(trace.every(t=>!t.loading))
   assert.ok(changes.every(t=>t.opaque&&(t.id==='wilds'?!t.phase:!!t.phase)))
 }
}finally{await browser.close()}
