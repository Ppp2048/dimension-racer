// Run against TOUR_STATS=test only. Real creator counts are never used for QA.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5285)
const out='test-results/plays-preview'
assert.equal((await fetch(base)).headers.get('X-Tour-Stats'),'test','requires an isolated test collector')
assert.ok(existsSync(out+'/dashboard.html'))
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage()
 const results=[],errors=[],uploads=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))})
 p.on('response',r=>{
   if(r.status()>=400)errors.push([r.url(),r.status()])
   if(r.url()===base+'/tour-stats'&&r.status()===204)uploads.push([r.request().headers()['x-tour-count'],r.request().postData()])
 })
 for(const width of [1280,1920]){
   const height=width*9/16
   await p.setViewportSize({width,height})
   await p.goto(base)
   await p.click('#settings')
   assert.equal(await p.locator('#shareStats').count(),0)
   await p.screenshot({path:out+'/settings.jpg'})
   assert.deepEqual(uploads.at(-1),['open',null])
   await p.keyboard.press('Escape')
   await p.click('#start')
   const f=await (await p.waitForSelector('iframe[data-active]',{timeout:125000})).contentFrame()
   assert.ok(new URL(f.url()).searchParams.has('play'))
   const before=uploads.at(-1)
   assert.deepEqual(before,['open',null])
   await p.keyboard.press('e')
   await f.waitForSelector('#pit',{state:'detached',timeout:120000})
   await p.keyboard.down('w')
   await f.waitForFunction(()=>Number(document.querySelector('#speed strong').textContent)>30,null,{timeout:45000})
   const result=await f.evaluate(async()=>{
     const dial=document.querySelector('.tour-dial'),gear=dial.querySelector('em'),style=getComputedStyle(gear)
     const gl=document.querySelector('canvas').getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info')
     const gaps=[],gears=new Set()
     const start=performance.now()
     let last
     do{
       const t=await new Promise(requestAnimationFrame)
       if(last)gaps.push(t-last)
       last=t
       gears.add(gear.textContent)
     }while(last-start<4500)
     gaps.sort((a,b)=>a-b)
     return {viewport:[innerWidth,innerHeight],gpu:debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
       frames:gaps.length,callbackHz:Math.round(1000*gaps.length/gaps.reduce((a,b)=>a+b,0)),
       p95:Math.round(gaps[Math.floor(gaps.length*.95)]),longest:Math.round(gaps.at(-1)),
       diameter:dial.getBoundingClientRect().width,gears:[...gears],
       box:[style.borderWidth,style.boxShadow,style.backgroundColor]}
   })
   await p.screenshot({path:out+'/driving-'+width+'.jpg',quality:96})
   await p.keyboard.up('w')
   await p.keyboard.press('Escape')
   await p.waitForTimeout(1150)
   const last=uploads.at(-1)
   console.log(result,errors,'counts',uploads)
   assert.deepEqual(result.box,['0px','none','rgba(0, 0, 0, 0)'])
   assert.ok(result.gears.length>=2)
   assert.deepEqual(last,['play',null])
   results.push(result)
 }
 assert.deepEqual(uploads,[['open',null],['play',null],['open',null],['play',null]])
 await p.goto(pathToFileURL(resolve(out,'dashboard.html')).href)
 await p.setViewportSize({width:1320,height:950})
 await p.screenshot({path:out+'/report.png',fullPage:true})
 assert.equal(await p.locator('section').count(),2)
 assert.ok(Number(await p.textContent('#plays'))>=2)
 await p.setViewportSize({width:375,height:736})
 await p.screenshot({path:out+'/mobile.png',fullPage:true})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),375)
 assert.deepEqual(errors,[])
 writeFileSync(out+'/review.json',JSON.stringify({chrome:browser.version(),results,errors},null,2))
}finally{await browser.close()}
