// Exercise the real linked courses and Jolt bodies, including the Sphinx splice.
import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const app=await createServer({configFile:false,root:resolve(import.meta.dirname,'../..'),
 server:{host:'127.0.0.1',port:5276,strictPort:true},logLevel:'error'})
await app.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
  const results=[]
  console.log('chapter mode metres recoveries outside maxOffsetM tiltDeg airTicks impact exitMps')
  for(const chapter of ['ages','glitched','celestial','valdora','paper','wilds']){
    const page=await browser.newPage()
    await page.goto('http://127.0.0.1:5276/README.md?loop=1&chapter='+(chapter==='wilds'?'ages':chapter))
    const rows=await page.evaluate(async chapter=>{
      const {Session}=await import('/experiments/strada-adoption/playable/session.ts')
      const {inherit}=await import('/experiments/dimension-loop/jolt.ts')
      const {fitRoad,station,end}=await import('/experiments/dimension-loop/roads.ts')
      const {sample}=await import('/experiments/strada-adoption/playable/pass/route.ts')
      const {installRidge}=await import('/experiments/wilds-journey/ridge.ts')
      const {bindJourney}=await import('/experiments/wilds-journey/journey.ts')
      const {rows}=await import('/experiments/wilds-journey/work/env/chart.js')
      const {bindBook}=await import('/experiments/04-unfinished-world/journey.ts')
      const {bindRegion,cursor}=await import('/experiments/human-dimension/layout.ts')
      const {Entry}=await import('/experiments/wilds-journey/entry.ts')
      const {join}=await import('/experiments/dimension-loop/passage.ts')
      const result=[]
      for(const mode of ['manual','weave','rail','brake']){
        const session=new Session('B','pass'),pass=session.alpine
        const forest=chapter==='wilds'||chapter==='ages'
        const book=chapter==='paper'?bindBook(pass,true):null
        const entry=new Entry()
        if(forest){installRidge(pass,rows);bindJourney(pass.road)}
        if(chapter==='valdora')bindRegion(pass.road)
        else if(!book)fitRoad(pass)
        await session.init()
        const d=session.d,a=d.car
        inherit(d,null,{speed:83,held:[]})
        const route=()=>chapter==='valdora'?cursor(d):book?book.cursor(d).station:station(d)
        const goal=chapter==='wilds'?join+3090:book?3840:end
        let peak=0,tilt=0,air=0,longest=0,impact=0,beyond=0,steer=0,worst=0
        let start=0,stepsBack=0
        while(route()<goal&&d.tick<48000&&!d.recoveries){
          const s=route()
          if(!start&&s>(chapter==='ages'?445:chapter==='wilds'?join+255:book?2660:145))start=d.tick
          const t=start?d.tick-start:-1
          const input=session.preset()
          input.assist=mode!=='manual'
          if(mode==='weave'&&t>=0&&t<1200)input.turn=Math.sign(Math.sin(t*.025))
          if(mode==='rail'&&t>=0&&t<315)input.turn=-1
          if(mode==='brake'&&t>=0&&t<80){input.turn=1;input.slide=t>=34;input.gas=-1}
          if(book)book.step(d,input,x=>session.tick(x))
          else if(forest)entry.step(d,input,x=>session.tick(x))
          else session.tick(input)
          const {p,q}=a.pose,r=sample(d.lane,d.s)
          if(chapter==='glitched'&&route()<s-.05)stepsBack++
          const x=Math.abs((p.x-r.p.x)*Math.cos(r.a)+(p.z-r.p.z)*Math.sin(r.a))
          if(x>peak){peak=x;worst=s}
          // Check the chassis footprint, not just its centre.
          const heading=a.yaw+r.a
          const radius=.91*Math.abs(Math.cos(heading))+2*Math.abs(Math.sin(heading))
          if(x+radius>(d.lane.halfAt?.(d.s)??d.lane.road.width*.5)+.01)beyond++
          tilt=Math.max(tilt,Math.acos(Math.max(-1,1-2*(q.x*q.x+q.z*q.z)))*180/Math.PI)
          air=a.contact?0:air+1
          longest=Math.max(longest,air);steer=Math.max(steer,Math.abs(a.steer))
          impact=Math.max(impact,a.impact)
        }
        result.push({chapter,mode,metres:Math.floor(route()),complete:route()>=goal,rec:d.recoveries,
          stepsBack,peak,worst:Math.round(worst),beyond,tilt,air:longest,impact,steer,exit:a.speed})
        a.engine.dispose()
      }
      return result
    },chapter)
    for(const r of rows)console.log(r.chapter,r.mode,r.metres,r.rec,r.beyond,...[r.peak,r.tilt,r.air,r.impact,r.exit].map(v=>+v.toFixed(2)))
    results.push(...rows)
    await page.close()
  }
  for(const r of results){
    if(r.chapter==='glitched')assert.equal(r.stepsBack,0,JSON.stringify(r))
    if(r.chapter==='ages')assert.ok(r.air<12,JSON.stringify(r))
    if(r.chapter==='paper')assert.ok(r.air>12,JSON.stringify(r))
    if(r.chapter==='valdora')assert.ok(r.exit<=49.1,JSON.stringify(r))
    assert.ok(r.complete&&r.rec===0&&r.beyond===0&&r.tilt<40&&r.exit>20,JSON.stringify(r))
  }
}finally{await browser.close();await app.close()}
