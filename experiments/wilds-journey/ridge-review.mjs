// Fixed road-relative comparisons and detail frames. Drive evidence uses play.mjs.
import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const dir=process.argv[2]||'work/ridge-review'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-480))})
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
const cameras=[222,1183,1890,2320,2460,2500,2570,2670,2700,2750,2800,2860,3030]
  .map(d=>[String(d),d,[d,0,2.25],[d+33,0,1.85],58])
cameras.push(
  ['river',2474,[2474,0,2.25],[2495,39,19],65],
  ['sun',2676,[2676,0,3.1],[2698,0,11.5],38],
  ['joints',2707,[2707,1.3,2.8],[2708,6.5,3.51],65],
  ['corbels',2706,[2706,0,2.2],[2718,2.4,4.48],70],
  ['valley',2751,[2751,-1,4],[2780,24,12],70],
  ['city',2771,[2771,-2,6.2],[2798,42,21],70],
  ['aerial',2773,[2773,-6,18.3],[2798,42,24],72],
  ['steps',2785,[2785,1,2.25],[2806,39,19],65])
try{
 await page.goto('http://127.0.0.1:5250/?wilds&test&studio&native')
 await page.waitForFunction(()=>window.probe?.().readyAt)
 await page.selectOption('#backend','off')
 await page.click('#start')
 await page.waitForFunction(()=>window.studioReady,undefined,{timeout:90000})
 for(const camera of cameras){
   const uri=await page.evaluate(([,d,eye,target,fov])=>{
      window.animateStudy(48.56)
      for(let i=0;i<2;i++)window.scenic(d,'afternoon',0,eye,target,fov)
      return document.querySelector('canvas').toDataURL('image/jpeg',.96)
   },camera)
   assert.deepEqual(errors,[])
   writeFileSync(dir+'/'+camera[0]+'.jpg',Buffer.from(uri.split(',')[1],'base64'))
 }
}finally{await browser.close()}
