import {chromium} from '@playwright/test'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-700))})
page.on('pageerror',e=>errors.push(e.message))
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
const dir=process.argv[2]||'work/chase'
fs.mkdirSync(dir,{recursive:true})
await page.exposeFunction('saveCanvas',(name,data)=>fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64')))
try{
 await page.goto('http://127.0.0.1:5250/?wilds&test&native')
 await page.waitForFunction(()=>window.probe?.().readyAt,undefined,{timeout:60000})
 await page.selectOption('#backend','off')
 await page.click('#start')
 await page.waitForFunction(()=>probe().state!=='loading',undefined,{timeout:120000})
 assert.equal(await page.evaluate(()=>probe().state),'running')
 await page.keyboard.down('w')
 await page.evaluate(ridge=>{
    // Capture the WebGL backbuffer synchronously before compositing. The HUD
    // is a separate DOM layer. This path never moves the car or camera.
    const shots=[[66,'mouth'],[99,'reveal'],[132,'falls'],[169,'arch'],[232,'grove'],
      [370,'temple'],[544,'lake'],[571,'crossing'],[600,'near'],[649,'view'],[918,'mist'],[1142,'shrines'],[1418,'guardians'],
      [1436,'gate'],[1651,'aqueduct'],[1768,'lion-temple'],[1780,'city'],[1830,'ruins'],[1950,'switchback'],[2362,'rapids'],[2644,'causeway'],
      [3038,'approach'],[3065,'activation'],[3083,'entry'],[3091,'through'],[3101,'flare'],[3114,'wake'],[3132,'afterglow'],[3200,'valdora'],[3280,'street'],[3414,'outskirts']]
    if(ridge){
      const sites=[222,600,1183,1890,2220,2270,2310,2350,2395,2410,2425,2440,2450,2460,2470,2480,2490,2500,2510,2520,2540,2557,2567,2577,2587,2600,2620,2640,2655,2665,2674,2681,2687,2694,2700,2708,2715,2721,2729,2737,2743,2749,2756,2762,2769,2776,2783,2790,2800,2810,2820,2830,2840,2850,2875,2898,2930,2980,3038,3065,3083,3091,3101,3114,3200]
      shots.splice(0,shots.length,...sites.map(d=>[d,d===3091?'through':String(d)]))
    }
    window.proofLog=[]
    const canvas=document.querySelector('canvas')
    let last=0,pressed=0
    // Drive a short conflicting chord at the sampled input boundary. A JPEG
    // readback can stall the next frame, so release before the survey seam.
    window.addEventListener('entrySample',({detail:tick})=>{
      const down=!pressed
      if(pressed<0||tick===pressed)return
      for(const code of ['KeyS','KeyD','Space','ShiftLeft'])
        window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
      proofLog.push([down?'pressed':'released',tick])
      pressed=down?tick:-1
    })
    // requestAnimationFrame runs in subscription order. Hook the next render
    // callback to capture only complete frames, including the short lock.
    const raf=window.requestAnimationFrame.bind(window)
    // In survey mode advance the presentation clock by a controlled interval.
    // All physics ticks still run. Never use this capture for performance.
    let stamp,looking=false
    window.requestAnimationFrame=fn=>raf(t=>{
       if(ridge&&window.frameName!==undefined&&fn.name!==window.frameName)return fn(t)
       fn(stamp??t)
       if(fn.name!==window.frameName&&window.frameName!==undefined)return
       const p=probe()
       if(p.state!=='running'||p.tick===last)return
       last=p.tick
       if(window.frameName===undefined)window.frameName=fn.name
       const s=p.region.station
       if(ridge){
         stamp=(stamp??t)+1000/(s>2380&&s<2900||s>3030&&s<3140?30:8)
         const right=s>=2452&&s<2500||s>=2551&&s<2580||s>=2765&&s<2820
         if(right!==looking){
           window.dispatchEvent(new KeyboardEvent(right?'keydown':'keyup',{code:'KeyE',bubbles:true}))
           looking=right
         }
       }
       // Sampling continues even when presentation is skipped.
       if(!shots.length||s<shots[0][0])return
       const [,id]=shots.shift()
       proofLog.push([id,s,p.tick,p.entry.locked,p.region.edge,...(ridge?[p.camera.angle]:[])])
       saveCanvas(id,canvas.toDataURL('image/jpeg',.95))
    })
 },process.argv.includes('--ridge'))
 await page.waitForFunction(()=>probe().state!=='running',undefined,{timeout:210000,polling:200})
 await page.keyboard.up('w')
 const result=await page.evaluate(()=>{
   const {run}=readRun(),{entry,state,vehicle}=probe()
   const start=entry.start,lock=run.inputs.slice(start,start+72)
   return {state,vehicle,entry,shots:proofLog,summary:run.summary,first:run.inputs[start-1],
      blocked:lock.filter(x=>!x.turn&&!x.slide&&!x.boost&&!x.recover&&x.gas>=0&&x.assist).length,
      resumed:run.inputs[start+72],edges:[...new Set(run.edges)],
      speeds:[start-1,start+23,start+71,start+84].map(i=>run.rows[i]?.[0])}
 })
 console.log(result)
 fs.writeFileSync(process.argv[3]||'work/chase.json',JSON.stringify({...result,errors},null,2)+'\n')
 assert.equal(result.state,'finished')
 assert.ok(result.vehicle&&result.entry.fired&&!result.entry.locked)
 assert.equal(result.blocked,72)
 assert.equal(result.resumed.gas,1)
 assert.equal(result.resumed.slide,false)
 assert.equal(result.resumed.turn,0)
 assert.equal(result.summary.impact,0)
 assert.equal(result.summary.recoveries,0)
 const down=result.shots.find(s=>s[0]==='pressed')[1]
 const up=result.shots.find(s=>s[0]==='released')[1]
 assert.ok(down>=result.entry.start&&up>down&&up<result.entry.start+72)
 assert.ok(result.shots.some(s=>s[0]==='through'&&s[3]))
 assert.deepEqual(errors,[])
}finally{console.log('Errors',errors.slice(0,3));await browser.close()}
