import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const folder=process.env.BOOK_OUTPUT??'work/flight'
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage()
 await p.goto('http://127.0.0.1:5260/README.md')
 for(const cap of [0,58,45]){
   const result=await p.evaluate(async ([cap,root])=>{
     const {Session}=await import('/@fs/'+root+'/experiments/strada-adoption/playable/session.ts')
     const {bindBook}=await import('/journey.ts')
     const {recorder,launches}=await import('/ramps.ts')
     const s=new Session('B','pass'),book=bindBook(s.alpine),log=recorder(s.alpine)
     await s.init()
     let peak=0,where=0,impactAt=0
     while(!s.finished&&s.d.tick<16500){
       const input=s.preset()
       if(cap>0&&s.d.car.speed>=cap)input.gas=0
       book.step(s.d,input,x=>s.tick(x))
       const station=book.cursor(s.d).station,p=s.d.car.pose.p,r=s.alpine.rows[Math.round(station)]
       const off=Math.abs((p.x-r.p.x)*Math.cos(r.a)+(p.z-r.p.z)*Math.sin(r.a))
       if(off>peak){peak=off;where=station}
       if(!impactAt&&s.d.car.impact>0)impactAt=station
       log.record(s.d,station)
     }
     const data={peak,where,impactAt,finished:s.finished,summary:s.summary(),rows:log.rows,jumps:log.jumps,launches}
     s.d.car.engine.dispose()
     return data
   },[cap,resolve("../..").replaceAll("\\","/")])
   const reports=[]
   for(const ramp of result.launches){
     const jump=result.jumps.filter(j=>j.name===ramp.name).sort((a,b)=>b.airtime-a.airtime)[0]
     const rows=result.rows.filter(r=>Math.abs(r[1]-ramp.at)<112)
     if(!jump){console.log('No takeoff',ramp.name);continue}
     const flight=rows.filter(r=>r[0]>=jump.tick&&r[0]<jump.tick+Math.round(120*jump.airtime))
     const landed=rows.filter(r=>r[0]>=jump.tick+Math.round(120*jump.airtime))
     const clear=flight.filter(r=>r.slice(6,10).every(v=>v===0)),clearTicks=clear.length
     const endClear=clearTicks?rows.find(r=>r[0]===clear.at(-1)[0]+1):undefined
     const clearDistance=endClear?Math.hypot(endClear[14]-clear[0][14],endClear[15]-clear[0][15]):0
     const gravity=(flight.at(-1)[3]-flight[0][3])*120/(flight.length-1)
     const first=flight[0],touch=landed[0]
     const horizontal=Math.hypot(touch[14]-first[14],touch[15]-first[15])
     reports.push({...jump,horizontal,clearDistance,gravity,clearTicks,approach:rows[0][4],rise:Math.max(...flight.map(r=>r[2]))-jump.y,
       peakAboveRoad:Math.max(...flight.map(r=>r[13]))-.738,
       peakCompression:Math.max(...landed.flatMap(r=>r.slice(6,10))),maxTilt:Math.acos(Math.min(...rows.map(r=>Math.min(1,r[10]))))*180/Math.PI,
       minVy:Math.min(...flight.map(r=>r[3])),maxImpact:Math.max(...rows.map(r=>r[12])),
       peakVerticalG:Math.max(...landed.slice(1).map((r,i)=>(r[3]-landed[i][3])*120/9.81+1)),
       settled:landed.slice(-12).every(r=>r[5]===4)})
   }
   console.log(cap,result.finished,result.summary.recoveries,result.summary.impact,result.peak,result.where,result.impactAt,reports.map(r=>[r.speed,r.airtime,r.clearTicks,r.peakCompression,r.maxTilt,r.settled]))
   writeFileSync(folder+'/flight-'+cap+'.json',JSON.stringify({reports,...result}))
   assert.ok(result.finished&&!result.summary.recoveries&&!result.summary.impact&&result.peak<2)
   // First Folio had 39, 65 and 75 fully extended ticks at unrestricted speed.
   assert.equal(reports.length,3)
   for(const [i,r] of reports.entries()){
     assert.ok(Math.abs(r.gravity+9.81)<.03&&r.clearDistance>0&&r.airtime>.08)
     assert.ok(r.minVy<0&&r.vy>0&&r.settled&&r.maxTilt<10&&r.peakCompression<.42)
     assert.ok(r.clearTicks>(cap?0:[39,65,75][i]))
   }
 }
}finally{await browser.close()}
