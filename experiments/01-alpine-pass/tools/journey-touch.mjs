// Start in Tunnel 03 practice to test one uninterrupted touch over all links.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
  const issues=[]
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,220))})
  page.on('pageerror',e=>issues.push(e.message))
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window)
    let clock=0
    window.requestAnimationFrame=fn=>raf(()=>fn(clock+=220))
  })
  await page.goto(process.env.GAME_URL||'http://127.0.0.1:5198/')
  await page.tap('#pause')
  await page.tap('#practice')
  const touch=await page.context().newCDPSession(page)
  const box=await page.locator('[data-key=ArrowUp]').boundingBox()
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+5,y:box.y+6}]})
  let active=page.mainFrame()
  for(const world of ['Celestial Divide','Glitched Reality','Lost Ages']){
    const frame=await active.locator('iframe').elementHandle({timeout:20000})
    active=await frame.contentFrame()
    await active.waitForSelector('body[data-mode=play]',{state:'attached',timeout:90000})
    assert.ok((await active.title()).includes(world))
    console.log('Touch arrived in',world)
  }
  await active.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>100)
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await active.waitForFunction(()=>Number(document.querySelector('#speed').textContent)<75)
  await active.tap('#pause')
  await active.tap('#camel')
  await page.setViewportSize({width:390,height:844})
  await active.waitForSelector('[data-key=ArrowUp]')
  const bounds=await active.locator('body').evaluate(el=>[el.clientWidth,el.clientHeight])
  assert.ok(bounds[0]>bounds[1])
  assert.deepEqual(issues,[])
}finally{await browser.close()}
