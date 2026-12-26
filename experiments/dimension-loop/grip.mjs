import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

const app=await createServer({configFile:false,root:resolve(import.meta.dirname,'../..'),
  server:{host:'127.0.0.1',port:5276,strictPort:true},logLevel:'error'})
await app.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:5276/README.md')
 const data=await page.evaluate(async()=>{
   const {Session}=await import('/experiments/strada-adoption/playable/session.ts')
   const {inherit}=await import('/experiments/dimension-loop/jolt.ts')
   const results=[]
   for(const [speed,turn,gas,slide,assist] of [
     [15,1,0,false,false],[25,-1,0,false,false],[35,1,0,false,false],
     [35,-.45,1,false,false],[35,1,1,false,true],[25,1,-1,false,false],
     [25,1,0,true,false],[25,0,1,false,false],[25,0,-1,false,false]
   ]){
     const pair=[]
     for(const enabled of [false,true]){
       const session=new Session('B','pass')
       await session.init()
       const d=session.d,a=d.car
       inherit(d,null,{speed,held:[]})
       if(enabled&&!a.tourGrip)throw Error('Tour tyre profile missing')
       a.tourGrip=enabled
       let peak=0,yaw=0,impact=0,lat=0
       for(let tick=0;tick<(slide?63:100);tick++){
         const steering=tick>=24&&tick<63
         session.tick({gas,turn:steering?turn:0,slide:slide&&steering,assist,boost:false,recover:false,choice:-1})
         if(tick<24)continue
         peak=Math.max(peak,Math.atan2(a.slip,Math.abs(a.speed))*180/Math.PI)
         yaw=Math.max(yaw,Math.abs(a.pose.spin.y))
         impact=Math.max(impact,a.impact)
         lat=Math.max(lat,Math.abs(a.pose.p.x))
       }
       pair.push({enabled,peak,yaw,impact,lat,exit:a.speed,recoveries:d.recoveries})
       a.engine.dispose()
     }
     results.push({speed,turn,gas,slide,assist,pair})
   }
   return results
 })
 for(const r of data){
   const [old,now]=r.pair
   console.log(r.speed,r.turn,r.gas,r.slide?'slide':r.assist?'assisted':'manual',...r.pair.map(v=>[v.peak,v.yaw,v.lat,v.impact,v.exit].map(x=>x.toFixed(3)).join(' ')))
   assert.equal(now.recoveries+now.impact,0)
   if(!r.turn||r.slide||r.gas<0){
     assert.ok(Math.abs(now.peak-old.peak)<1e-4)
     assert.ok(Math.abs(now.exit-old.exit)<1e-4)
   }else{
     assert.ok(now.peak<old.peak)
     assert.ok(now.yaw>.08&&now.lat>.25)
   }
 }
}finally{await browser.close();await app.close()}
