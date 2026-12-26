// Record just the existing game canvas. Synthetic frame timestamps keep
// synchronous WebGL readbacks out of the animation clock. Never benchmark here.
import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const output=process.argv[2]||'work/tyre-spray.mp4'
const dir='work/tyre-frames'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
const length=96
try{
 for(const [pass,weather] of ['3','1'].entries()){
   const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
   const errors=[],rows=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-420))})
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await page.exposeFunction('recordSpray',(data,tick,d,spray)=>{
     const id=String(pass*length+rows.length).padStart(3,'0')
     const jpeg=Buffer.from(data.split(',')[1],'base64')
     writeFileSync(dir+'/'+id+'.jpg',jpeg)
     rows.push([tick,d,spray.bounces,spray.grains,jpeg.length])
   })
   await page.goto('http://127.0.0.1:5250/?wilds&test&native')
   await page.waitForFunction(()=>window.probe?.().readyAt,undefined,{timeout:60000})
   await page.selectOption('#backend','off')
   await page.selectOption('#sky','afternoon')
   await page.selectOption('#weather',weather)
   await page.click('#start')
   await page.waitForFunction(()=>probe().state==='running',undefined,{timeout:90000})
   await page.keyboard.down('w')
   if(pass){
     await page.waitForFunction(()=>probe().region.station>=87)
     await page.keyboard.up('w')
   }
   await page.waitForFunction(()=>probe().region.station>=119)
   await page.evaluate(({length,start})=>{
     const raf=window.requestAnimationFrame.bind(window)
     const canvas=document.querySelector('canvas')
     let stamp,frame,count=0
     window.requestAnimationFrame=fn=>raf(t=>{
        if(frame&&fn!==frame)return fn(t)
        const before=probe().tick
        fn(stamp??t)
        const q=probe()
        if(q.tick===before)return
        frame=fn
        stamp=(stamp??t)+1000/48
        if(q.region.station<start||count>=length)return
        const save=window.recordSpray(canvas.toDataURL('image/jpeg',.96),q.tick,q.region.station,q.region.spray)
        if(++count===length)save.then(()=>{window.recorded=true})
     })
   },{length,start:pass?140:147})
   await page.waitForFunction(()=>window.recorded,undefined,{polling:100,timeout:60000})
   await page.keyboard.up('w')
   await page.close()
   console.log(weather,rows[0],rows.at(-1))
   assert.deepEqual(errors,[])
   assert.equal(rows.length,length)
   assert.ok(rows.every((r,i)=>r[4]>28000&&(!i||[2,3].includes(r[0]-rows[i-1][0]))))
   assert.ok(rows.at(-1)[2]>rows[0][2])
 }
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-framerate','24','-i',dir+'/%03d.jpg','-frames:v',String(2*length),
 '-pix_fmt','yuv420p','-c:v','libx264','-crf','17','-threads','3','-movflags','+faststart','-n',output])
