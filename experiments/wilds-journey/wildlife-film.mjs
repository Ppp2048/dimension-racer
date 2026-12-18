// Optional offline proof. Uses the installed FFmpeg and actual WebGL frames.
// Simulation time advances by 1/24 s per frame. This is not a throughput test.
import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir=process.argv[2]||'work/flight'
const frames=dir+'/frames'
mkdirSync(frames,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
try{
 await p.goto('http://127.0.0.1:5250/?wilds&test&studio&native')
 await p.waitForFunction(()=>window.probe?.().readyAt)
 await p.selectOption('#backend','off')
 await p.click('#start')
 await p.waitForFunction(()=>window.studioReady,undefined,{timeout:100000})
 for(let i=0;i<168;i++){
   const data=await p.evaluate(i=>{
     const t=i/24
     let d=1179+t*6.4,eye=[d,0,2.1],target=[d+44,0,3.2],fov=58
     if(i>=60&&i<108){
        d=253; eye=[d,-1.3,4.9];target=[264,0,6.3];fov=47
     }else if(i>=108){
        d=201+(t-4.5)*10;eye=[d,0,2.6];target=[d+46,0,4.5]
     }
     window.animateStudy(i>=60&&i<108?t-2.5:t)
     window.scenic(d,'afternoon',1,eye,target,fov)
     return document.querySelector('canvas').toDataURL('image/jpeg',.96)
   },i)
   assert.deepEqual(errors,[])
   const buf=Buffer.from(data.split(',')[1],'base64')
   assert.ok(buf.length>12000)
   writeFileSync(frames+'/'+String(i).padStart(3,'0')+'.jpg',buf)
 }
}finally{await b.close()}
const encoder=spawnSync('ffmpeg',['-loglevel','error','-n','-framerate','24','-i',frames+'/%03d.jpg',
 '-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-threads','3','-movflags','+faststart',
 process.argv[3]||dir+'/wildlife.mp4'],{stdio:'inherit'})
assert.equal(encoder.status,0)
