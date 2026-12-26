import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {labels} from './chapters.mjs'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const dir='test-results/pit-'+(process.argv[2]||'run')
mkdirSync(dir,{recursive:true})
try{
 for(const [width,height] of [[1280,720],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
  await page.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5283))
  await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.8)
  await page.evaluate(()=>{
   const movie=document.querySelector('video')
   const q=movie.getVideoPlaybackQuality(),start=performance.now()
   let last=start,gap=0
   function frame(now){gap=Math.max(gap,now-last);last=now;movie.requestVideoFrameCallback(frame)}
   movie.requestVideoFrameCallback(frame)
   addEventListener('message',e=>{
    if(e.data?.type!=='loop:garage')return
    const end=movie.getVideoPlaybackQuality(),now=performance.now()
    window.loadStats={elapsed:Math.round(now-start),frames:end.totalVideoFrames-q.totalVideoFrames,dropped:end.droppedVideoFrames-q.droppedVideoFrames,videoGap:Math.round(Math.max(gap,now-last))}
   },true)
   document.querySelector('#start').click()
  })
  const f=await(await page.waitForSelector('iframe[data-active="valdora"]',{timeout:150000})).contentFrame()
  const load=await page.evaluate(()=>window.loadStats)
  console.log(width,load)
  await f.waitForSelector('#pit')
  const timings=[]
  for(const i of [1,2,3,4,5,6,7,8,9,0,9,0]){
   await page.waitForTimeout(700)
   const result=await f.evaluate(([i,title])=>new Promise((resolve,reject)=>{
    const label=document.querySelector('#pit h2')
    const start=performance.now()
    let gap=0,last=start,ready=false
    document.querySelectorAll('.fleet button')[i].click()
    function tick(){
     const now=performance.now()
     gap=Math.max(gap,now-last);last=now
     if(ready)return resolve({i,ms:Math.round(now-start),gap:Math.round(gap)})
     if(now-start>20000)return reject(Error('Timeout '+label.textContent+' for '+title))
     ready=label.textContent===title
     requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
   }),[i,labels[i]])
   timings.push(result)
   console.log(result)
  }
  if(process.argv[2]!=='before'){
   for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight')
   await f.waitForFunction(title=>document.querySelector('#pit h2')?.textContent===title,labels[3])
  }
  await page.screenshot({path:dir+'/'+width+'.jpg',quality:90})
  const gpu=await f.evaluate(()=>{const g=document.querySelector('canvas').getContext('webgl2');return g?.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
  writeFileSync(dir+'/'+width+'.json',JSON.stringify({chrome:browser.version(),gpu,width,height,load,timings,errors},null,2))
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close()}
