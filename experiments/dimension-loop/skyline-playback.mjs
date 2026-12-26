// Sample playback on the actual menu. PlaybackQuality counts video
// frames reaching the browser compositor, not 3D driving or scanout.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const server='http://127.0.0.1:'+(process.env.TOUR_PORT||5283)
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const results=[]
 for(const [width,height] of [[1280,720],[1920,1080],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await page.goto(server)
   await page.waitForFunction(()=>document.body.classList.contains('showreel')&&opening.currentTime>.35)
   const start=await page.evaluate(()=>{
     const v=document.querySelector('video')
     window.q0=v.getVideoPlaybackQuality()
     window.t0=performance.now()
     return v.currentTime
   })
   await page.waitForTimeout(12100)
   const result=await page.evaluate(()=>{
     const v=document.querySelector('video'),q=v.getVideoPlaybackQuality()
     const elapsed=(performance.now()-window.t0)/1000
     const frames=q.totalVideoFrames-q0.totalVideoFrames,drops=q.droppedVideoFrames-q0.droppedVideoFrames
     return {film:v.getAttribute('src'),elapsed,frames,drops,fps:(frames-drops)/elapsed,time:v.currentTime}
   })
   results.push({width,height,start,...result})
   console.log(results.at(-1))
   assert.equal(result.film,width<height?'/skyline-portrait.mp4':'/skyline.mp4')
   assert.ok(result.frames>300)
   assert.deepEqual(errors,[])
   await page.close()
 }
 mkdirSync('test-results/skyline-menu',{recursive:true})
 writeFileSync('test-results/skyline-menu/playback.json',JSON.stringify({chrome:browser.version(),results},null,2))
}finally{await browser.close()}
