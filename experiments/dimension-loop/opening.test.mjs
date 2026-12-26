import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const server='http://127.0.0.1:'+(process.env.TOUR_PORT||5283)
const out='test-results/skyline-menu'
mkdirSync(out,{recursive:true})
const asset=server+'/skyline.mp4'
const head=await fetch(asset,{method:'HEAD'})
assert.equal(head.headers.get('content-type'),'video/mp4')
const size=Number(head.headers.get('content-length'))
for(const range of ['0-31','-32',(size-32)+'-',size+'-']){
  const r=await fetch(asset,{headers:{Range:'bytes='+range}})
  assert.equal(r.status,range===size+'-'?416:206)
  if(r.status===206)assert.equal((await r.arrayBuffer()).byteLength,32)
}
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  const errors=[]
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(server)
  await page.waitForSelector('#start')
  assert.equal(await page.locator('#opening').getAttribute('src'),null)
  assert.ok(await page.locator('#grid').evaluate(el=>getComputedStyle(el).backgroundImage.includes('skyline.jpg')))
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.reload()
  await page.waitForSelector('body.showreel #opening')
  await page.waitForFunction(()=>opening.currentTime>.15)
  assert.deepEqual(await page.evaluate(()=>[opening.duration,opening.muted,opening.loop,opening.videoWidth]),[12,true,true,1600])
  const snap=name=>page.screenshot({path:out+'/'+name+'.jpg',quality:93})
  await snap('title')
  await page.evaluate(()=>{opening.currentTime=6.85})
  await page.waitForFunction(()=>!opening.seeking&&opening.currentTime>6.9)
  await snap('tunnel')
  await page.setViewportSize({width:390,height:844})
  await page.waitForFunction(()=>opening.videoWidth===720&&opening.readyState>=3&&!opening.seeking&&opening.currentTime>6.5)
  const fullBleed=()=>page.evaluate(()=>{
    const b=opening.getBoundingClientRect()
    return b.left===0&&b.top===0&&b.width===innerWidth&&b.height===innerHeight&&getComputedStyle(opening).objectFit==='cover'
  })
  assert.ok(await fullBleed())
  await snap('portrait')
  await page.evaluate(()=>{opening.currentTime=0})
  await page.waitForFunction(()=>!opening.seeking&&opening.currentTime<1)
  await snap('portrait-skyline')
  await page.setViewportSize({width:1920,height:1080})
  await page.waitForFunction(()=>opening.videoWidth===1600&&opening.readyState>=3&&!opening.seeking)
  assert.ok(await fullBleed())
  await page.evaluate(()=>{opening.currentTime=11.55})
  await page.waitForFunction(()=>opening.currentTime<1&&!opening.paused,null,{timeout:3000})
  await snap('loop')
  // Delay only the first document to observe real loading without imposing a wait in the Tour.
  let ready
  const wait=new Promise(ok=>{ready=ok})
  await page.route(/\/valdora\//,async r=>{
    if(r.request().resourceType()==='document')await wait
    await r.continue()
  })
  await page.evaluate(()=>{window.original=opening;opening.currentTime=3.1})
  await page.waitForFunction(()=>!opening.seeking&&opening.readyState>=3&&opening.currentTime>=3.1)
  await page.click('#start')
  await page.waitForSelector('.garage-load .film-title')
  const before=await page.evaluate(()=>opening.currentTime)
  await page.waitForFunction(t=>opening.currentTime>t+.25,before,{timeout:3000})
  assert.ok(before>3&&await page.evaluate(()=>original===opening&&!opening.paused))
  await snap('opening-garage')
  ready()
  await page.waitForSelector('iframe[data-active]',{timeout:135000})
  assert.ok(await page.evaluate(()=>!document.querySelector('#opening')&&original.paused&&!original.hasAttribute('src')&&!document.body.classList.contains('showreel')))
  assert.deepEqual(errors,[])
  const direct=await browser.newPage()
  direct.on('pageerror',e=>errors.push(e.message))
  await direct.goto(server+'/?car=0',{waitUntil:'domcontentloaded'})
  await direct.waitForSelector('body.showreel aside')
  assert.deepEqual(errors,[])
  console.log('Chrome',browser.version(),'loop, seek, reduced motion, live loading, cleanup and direct launch passed')
}finally{await browser.close()}
