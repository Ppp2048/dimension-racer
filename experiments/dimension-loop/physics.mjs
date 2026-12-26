import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

const app=await createServer({configFile:false,root:resolve(import.meta.dirname,'../..'),
  server:{host:'127.0.0.1',port:5274,strictPort:true},logLevel:'error'})
await app.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:5274/README.md')
 const audio=await page.evaluate(async()=>{
   const {TyreSound}=await import('/experiments/dimension-loop/tyre-sound.ts')
   const measure=async (speed,pops,muted=false)=>{
     const offline=new OfflineAudioContext(1,48000,48000)
     const context={state:'running',sampleRate:48000,currentTime:0,destination:offline.destination,
       createBuffer:offline.createBuffer.bind(offline),createBufferSource:offline.createBufferSource.bind(offline),
       createGain:offline.createGain.bind(offline)}
     const driver=new TyreSound()
     driver.update({context,mode:'worklet',volumes:{master:80,effects:80},muted},pops,true,speed)
     const a=(await offline.startRendering()).getChannelData(0)
     const rms=(start,end)=>Math.sqrt(a.slice(start,end).reduce((sum,v)=>sum+v*v,0)/(end-start))
     return {peak:a.reduce((m,n)=>Math.max(m,Math.abs(n)),0),start:rms(0,9600),tail:rms(38400,48000)}
   }
   return [await measure(0,1),await measure(30,0),await measure(0,0),await measure(30,1,true)]
 })
 console.log('Offline air, rolling, stopped, muted',audio)
 assert.ok(audio[0].start>.005&&audio[0].tail<.002&&audio[1].tail>.005&&audio.every(a=>a.peak<1))
 assert.equal(audio[2].peak+audio[3].peak,0)
 const storms=await page.evaluate(async()=>{
   const {wind}=await import('/experiments/04-lost-ages/src/wind.js')
   return [false,true].map(tour=>{
     const nodes=[]
     wind({userData:{tour},add:m=>nodes.push(m)},null,true)
     return nodes.filter(o=>o.geometry.attributes.grain).length
   })
 })
 console.log('Storm cores (standalone, Tour)',storms)
 assert.deepEqual(storms,[14,12])
 const results=[]
 for(const chapter of ['celestial','glitched','ages']){
   for(const speed of [0,83]){
     const data=await page.evaluate(async ({chapter,speed})=>{
       history.replaceState(null,'','?chapter='+chapter)
       const {Session}=await import('/experiments/strada-adoption/playable/session.ts')
       const {inherit}=await import('/experiments/dimension-loop/jolt.ts')
       const {fitRoad,station,end}=await import('/experiments/dimension-loop/roads.ts?'+chapter)
       const session=new Session('B','pass')
       fitRoad(session.alpine)
       if(chapter==='glitched'){
         const {surface,walls,lanes}=session.alpine.road
         if(!lanes.every(l=>l.road.width===14.5))throw Error('Narrow lane')
         for(const [points,stride,edge] of [[surface,72,57],[walls,36,18]]){
           for(let i=0;i<points.length;i+=stride){
             const width=Math.hypot(points[i]-points[i+edge],points[i+2]-points[i+edge+2])
             if(Math.abs(width-14.5)>.01)throw Error('Glitched span '+width)
           }
         }
       }
       await session.init()
       const d=session.d
       inherit(d,null,{speed,held:[]})
       let maxOffset=0,maxImpact=0,air=0,airMax=0,first=null
       while(station(d)<end&&d.tick<26000&&!d.recoveries){
         session.tick(session.preset())
         const at=station(d),p=d.car.pose.p,r=session.alpine.rows[Math.round(at)]
         maxOffset=Math.max(maxOffset,Math.abs((p.x-r.p.x)*Math.cos(r.a)+(p.z-r.p.z)*Math.sin(r.a)))
         maxImpact=Math.max(maxImpact,d.car.impact)
         if(d.car.impact>.5&&first===null)first=at
         air=d.car.contact?0:air+1
         airMax=Math.max(airMax,air)
       }
       const {condition}=await import('/experiments/dimension-loop/damage.ts')
       if(condition(d).revision)throw Error('False damage in '+chapter)
       const row={chapter,speed,limit:d.course.start.limit[13],ticks:d.tick,end:station(d),complete:station(d)>=end,exit:d.car.speed,rec:d.recoveries,maxOffset,maxImpact,first,airMax}
       d.car.engine.dispose()
       return row
     },{chapter,speed})
     console.log(JSON.stringify(data))
     assert.equal(data.maxImpact,0)
     results.push(data)
   }
 }
 assert.ok(results.every(d=>d.complete&&!d.rec&&d.maxOffset<5.35&&d.exit>0))
 // Verify a real manual impact on both sides. Use the same fixed tick input
 // stream as the contact-free test, with a sustained steering command.
 for(const chapter of ['celestial','glitched','ages'])for(const turn of [-1,1]){
   const hit=await page.evaluate(async ({turn,chapter})=>{
     history.replaceState(null,'','?chapter='+chapter)
     const {Session}=await import('/experiments/strada-adoption/playable/session.ts')
     const {inherit}=await import('/experiments/dimension-loop/jolt.ts')
     const {condition}=await import('/experiments/dimension-loop/damage.ts')
     const {fitRoad}=await import('/experiments/dimension-loop/roads.ts?'+chapter)
     const session=new Session('B','pass')
     fitRoad(session.alpine)
     await session.init()
     const d=session.d
     inherit(d,null,{speed:48,held:[]})
     for(let i=0;i<540;i++)session.tick({...session.preset(),assist:false,turn:i<80?0:turn})
     d.car.engine.dispose()
     const w=condition(d)
     return {corner:w.corner,pops:w.pops,rec:d.recoveries,damage:w.body[w.corner],revision:w.revision}
   },{turn,chapter})
   console.log('Rail',chapter,turn,hit)
   if(chapter!=='celestial'){
     assert.equal(hit.revision,0)
     assert.equal(hit.corner,-1)
     assert.equal(hit.pops,0)
     continue
   }
   assert.equal(hit.corner,turn===1?3:2)
   assert.equal(hit.rec,0)
   assert.ok(hit.damage>0)
   // The road bends left. Only the higher normal-speed impact bursts a tyre here.
   assert.equal(hit.pops,turn===1?1:0)
 }
 // The joined drive must traverse both turns and continue far beyond the
 // old handoff without a second inherit(), vehicle spawn or reset.
 for(const speed of [0,83]){
   const report=await page.evaluate(async speed=>{
     history.replaceState(null,'','?chapter=ages&loop=1')
     const {Session}=await import('/experiments/strada-adoption/playable/session.ts')
     const {fitRoad,station}=await import('/experiments/dimension-loop/roads.ts?seam')
     const {mouth,join,width}=await import('/experiments/dimension-loop/passage.ts')
     const {installRidge}=await import('/experiments/wilds-journey/ridge.ts')
     const {bindJourney}=await import('/experiments/wilds-journey/journey.ts')
     const {rows}=await import('/experiments/wilds-journey/work/env/chart.js')
     const {inherit}=await import('/experiments/dimension-loop/jolt.ts')
     const session=new Session('B','pass'),pass=session.alpine
     installRidge(pass,rows)
     bindJourney(pass.road)
     fitRoad(pass)
     const lanes=pass.road.lanes
     // Verify the actual Jolt wall vertices, including every taper metre.
     const walls=pass.road.walls
     for(let s=0;s<mouth;s++){
       const i=s*36
       const span=Math.hypot(walls[i]-walls[i+18],walls[i+2]-walls[i+20])
       if(Math.abs(span-2*width(s-mouth))>.002)throw Error('Dune wall mismatch at '+s)
       if((s<140||s>mouth-115)&&Math.abs(span-10.7)>.002)throw Error('Opening shifted')
       if(s>=240&&s<=mouth-230&&Math.abs(span-14)>.002)throw Error('Dune width')
     }
     let seam=0
     for(let i=1;i<lanes.length;i++){
       const a=lanes[i-1],b=lanes[i]
       if(pass.road.exits(a.road.to)[0]!==b)throw Error('Unreachable '+b.road.id)
       seam=Math.max(seam,a.at(a.length).distanceTo(b.at(0)))
     }
     await session.init()
     const d=session.d,body=d.car.engine
     inherit(d,null,{speed,held:[]})
     let step=0,impact=0,air=0,minimum=Infinity,turn=0,offset=0,previous=station(d),back=0
     const last=d.car.pose.p.clone()
     while(station(d)<join+230&&d.tick<28000&&!session.finished&&!d.recoveries){
       session.tick(session.preset())
       const s=station(d),p=d.car.pose.p
       if(s>mouth-50){
         step=Math.max(step,last.distanceTo(p))
         back=Math.max(back,previous-s)
         if(!d.car.contact)air++
         minimum=Math.min(minimum,d.car.speed)
         impact=Math.max(impact,d.car.impact)
         turn=Math.max(turn,Math.abs(d.car.steer))
         if(s<=join){
           const r=pass.rows[Math.round(s)]
           offset=Math.max(offset,Math.abs((p.x-r.p.x)*Math.cos(r.a)+(p.z-r.p.z)*Math.sin(r.a)))
         }
       }
       previous=s
       last.copy(p)
     }
     const r={speed,step,back,impact,air,minimum,turn,offset,seam,ticks:d.tick,rec:d.recoveries,end:station(d),lane:d.lane.road.id,same:body===d.car.engine}
     body.dispose()
     return r
   },speed)
   console.log('Sphinx',JSON.stringify(report))
   assert.ok(report.same&&report.lane.startsWith('living-wilds/')&&report.end>=3470)
   assert.ok(report.seam<1e-5&&report.step<.8&&report.back<.001&&report.minimum>1)
   assert.ok(report.turn>.01&&report.offset<4.5)
   assert.equal(report.impact+report.air+report.rec,0)
 }
}finally{await browser.close();await app.close()}
