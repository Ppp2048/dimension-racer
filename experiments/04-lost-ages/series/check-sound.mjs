import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 const results=await page.evaluate(async src=>{
   const {ids,engine}=await import(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))
   const checks=[]
   for(const id of ids){
     const ctx=new OfflineAudioContext(1,44100,44100)
     const voice=engine(ctx,ctx.destination,id)
     voice.update({rpm:3600,power:.75,speed:25,slip:.1})
     const rendered=await ctx.startRendering()
     const waveform=rendered.getChannelData(0)
     const power=waveform.reduce((acc,s)=>acc+s*s,0)/waveform.length
     checks.push([id,Math.sqrt(power),Math.max(...waveform)])
   }
   return checks
 },['recordings.js','dynamics.js','sound.js'].map(name=>readFileSync(new URL(name,import.meta.url),'utf8').replace(/^import .*$/gm,'')).join('\n'))
 console.log(results)
 assert.ok(results.every(([,rms,peak])=>rms>.005&&peak<1))
 assert.equal(new Set(results.map(([,rms])=>rms.toFixed(5))).size,8)
}finally{await browser.close()}
