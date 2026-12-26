import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='test-results/pit-'+(process.argv[2]||'proof')
mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,650))}})
 const capture=async name=>{await page.waitForTimeout(340);await page.screenshot({path:out+'/'+name+'.jpg',quality:95})}
 for(const id of [0,1]){
   await page.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5273)+'/?muted&car='+id)
   const f=await (await page.waitForSelector('iframe[data-active]',{timeout:120000})).contentFrame()
   await f.waitForSelector('#pit',{timeout:35000})
   await capture('front'+id)
   await page.waitForTimeout(1410)
   await capture('light'+id)
   await page.keyboard.press('h')
   await capture('lit'+id)
   await page.mouse.move(640,305)
   await page.mouse.down()
   await page.mouse.move(469,316,{steps:6})
   await page.mouse.up()
   await capture('rear'+id)
   await page.setViewportSize({width:390,height:844})
   await capture('mobile'+id)
   await page.setViewportSize({width:1280,height:720})
   await page.keyboard.press('e')
   await f.waitForSelector('#pit',{state:'detached',timeout:25000})
   await page.keyboard.down('w')
   await f.waitForFunction(()=>Number(document.querySelector('#speed strong').textContent)>5,null,{timeout:20000})
   await capture('drive'+id)
   await page.keyboard.up('w')
   console.log('Drove',id)
   assert.deepEqual(errors,[])
 }
}finally{await b.close()}
