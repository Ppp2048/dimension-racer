import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir=process.argv[2]||'work/spray'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const weather of ['1','3']){
   const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
   page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(-470))}})
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await page.goto('http://127.0.0.1:5250/?wilds&test')
   await page.waitForFunction(()=>window.probe?.().readyAt,undefined,{timeout:60000})
   await page.selectOption('#backend','off')
   await page.selectOption('#sky','afternoon')
   await page.selectOption('#weather',weather)
   await page.click('#start')
   await page.waitForFunction(()=>probe().state==='running',undefined,{timeout:90000})
   const mode=weather==='1'?'wet':'dry'
   await page.keyboard.down('w')
   const data=[]
   for(const at of [45,146,190,213,229,247,285,338,413,654]){
     await page.waitForFunction(s=>probe().region.station>=s,at,{timeout:30000})
     const sample=await page.evaluate(()=>{
       const {station,spray,size,output}=probe().region
       return {station,spray,size,output}
     })
     data.push(sample)
     console.log(mode,Math.floor(sample.station),sample.spray.grains,sample.spray.plumes,sample.spray.bounces)
     await page.screenshot({path:dir+'/'+mode+'-'+at+'.jpg',quality:96})
     assert.deepEqual(errors,[])
   }
   await page.keyboard.up('w')
   writeFileSync(dir+'/'+mode+'.json',JSON.stringify(data,null,2))
   assert.equal(data[0].spray.grains,0)
   assert.ok(data.some(s=>s.spray.grains>20&&s.spray.plumes>0))
   assert.ok(data.at(-1).spray.emitted.every(x=>x>0))
   assert.ok(data.at(-1).spray.bounces>0)
   assert.equal(data.at(-1).spray.grains,0)
   assert.equal(data.at(-1).spray.plumes,0)
   await page.close()
 }
}finally{await browser.close()}
