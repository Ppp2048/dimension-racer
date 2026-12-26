// Drive into the actual Celestial guard in the shipped Tour. No state injection.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const out='test-results/tour-contact'
mkdirSync(out,{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
 for(const model of process.argv.includes('--paper')?[]:[0,1]){
   const turn=model?'d':'a'
   await p.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5273)+'/?start=celestial&manual&inspect&car='+model)
   const f=await (await p.waitForSelector('iframe[data-active]',{timeout:120000})).contentFrame()
   await p.keyboard.down('w')
   await f.waitForFunction(()=>loopRead().speed>33,null,{timeout:30000})
   await p.keyboard.down(turn)
   await f.waitForSelector('#service:visible',{timeout:10000})
   await p.keyboard.up(turn)
   await f.waitForFunction(()=>document.querySelector('#service strong')?.textContent.includes('Flat'),null,{timeout:10000})
   const status=await f.locator('#service strong').textContent()
   console.log(model,status)
   assert.match(status,model?/right/i:/left/i)
   assert.ok((await f.locator('#service').boundingBox()).width<285)
   await p.waitForTimeout(120)
   await p.screenshot({path:out+'/hit-'+model+'.jpg',quality:93})
   if(model===0)await p.keyboard.press('r')
   else await f.click('#service button')
   await f.waitForSelector('#service',{state:'hidden',timeout:2000})
   assert.equal(await f.evaluate(()=>loopRead().damage),undefined)
   await p.keyboard.up('w')
 }
 // The paper driver has its own key handler. Transfer a known damaged
 // casing through the same host protocol and check the default exit.
 const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5273)
 const audio=[]
 p.on('request',r=>{if(/(?:welcome|racing-intro|wake-up-to-reality).*mp3/.test(r.url()))audio.push(r.url())})
 await p.route(base+'/repair',route=>route.fulfill({contentType:'text/html',body:`
   <script>onmessage=e=>{
     if(e.origin!==location.origin||e.data.type!=='dimension:ready')return
     e.source.focus()
     e.source.postMessage({type:'dimension:enter',model:0,speed:27,gear:3,muted:true,
       held:[],metric:true,view:0,limited:false,damage:{body:[0,.4,0,0],
       casing:[0,1,0,0],quiet:0,corner:1}},location.origin)
   }</script>
   <iframe width="1100" height="600" src="/paper/?arrival=rift&loop&inspect&journey=${base}"></iframe>`}))
 await p.goto(base+'/repair',{waitUntil:'domcontentloaded'})
 const paper=await (await p.waitForSelector('iframe[src*="/paper/"]')).contentFrame()
 await paper.waitForFunction(()=>window.loopRead?.().mode==='driving',null,{timeout:100000}).catch(e=>{console.error(errors);throw e})
 assert.deepEqual(errors,[])
 await paper.waitForSelector('#service:visible',{timeout:3500})
 assert.equal(await paper.evaluate(()=>loopRead().damage.corner),1)
 assert.equal(await paper.evaluate(()=>loopRead().flight),undefined)
 assert.deepEqual(audio,[])
 await p.keyboard.press('r')
 await paper.waitForSelector('#service',{state:'hidden',timeout:2000})
 assert.equal(await paper.evaluate(()=>loopRead().damage),undefined)
 console.log('R cleared transferred rear-left damage in paper, no flight or narration requested')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
