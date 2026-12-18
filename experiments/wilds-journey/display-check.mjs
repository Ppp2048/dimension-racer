// Separate Auto display proof. Screenshots and frame timings never share a run.
import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
const dir=process.argv[2]||'work/display'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await page.goto('http://127.0.0.1:5250/?wilds&test')
 await page.waitForFunction(()=>window.probe?.().readyAt)
 await page.selectOption('#backend','off')
 await page.selectOption('#sky','afternoon')
 await page.selectOption('#weather','1')
 await page.click('#start')
 await page.waitForFunction(()=>probe().state==='running',undefined,{timeout:100000})
 await page.keyboard.down('w')
 for(const at of [145,219,365]){
   await page.waitForFunction(at=>probe().region.station>=at,at,{timeout:45000})
   const {size,resolve,output,station}=await page.evaluate(()=>probe().region)
   console.log({station,size,resolve,output})
   assert.deepEqual(output,[1920,1080])
   assert.ok(size[0]<=resolve[0]&&resolve[0]<=output[0])
   await page.screenshot({path:dir+'/auto-'+at+'.jpg',quality:94})
 }
 await page.keyboard.up('w')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
