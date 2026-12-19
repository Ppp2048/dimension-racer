// Integration smoke test for the four linked builds documented in Lost Ages.
// Advance browser timestamps to exercise the real route and third-tunnel trigger.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage({viewport:{width:1152,height:648}})
  const issues=[]
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,240))})
  page.on('pageerror',e=>issues.push(e.message))
  page.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window)
    let clock=0
    window.requestAnimationFrame=fn=>raf(()=>fn(clock+=215))
    window.visibleLoads=0
    document.addEventListener('DOMContentLoaded',()=>{
      const check=()=>{
        if(document.querySelector('#loading')?.getClientRects().length)window.visibleLoads++
      }
      check()
      new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['data-mode']})
    })
  })
  const start=process.env.GAME_URL||'http://127.0.0.1:5198/'
  await page.goto(start)
  await page.click('#pause')
  await page.click('#settings')
  await page.click('#unit')
  await page.click('#back')
  await page.click('#switch')
  await page.click('#car1')
  await page.click('#continue')
  await page.keyboard.press('m')
  await page.keyboard.down('w')

  let current=page.mainFrame()
  for(const world of ['Celestial Divide','Glitched Reality','Lost Ages']){
    const frame=await current.locator('iframe').elementHandle({timeout:15000})
    current=await frame.contentFrame()
    await current.waitForSelector('body[data-mode=play]',{state:'attached',timeout:90000})
    await current.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>0)
    assert.equal(await page.url(),start)
    assert.ok((await current.title()).includes(world))
    assert.equal(await current.evaluate(()=>window.visibleLoads),0)
    assert.equal(await current.evaluate(()=>document.hasFocus()),true)
    assert.equal(await current.textContent('#units'),'km/h')
    assert.ok(await current.locator('#sound').evaluate(e=>e.classList.contains('muted')))
    console.log('Arrived in',world)
  }
  assert.equal(new URL(current.url()).searchParams.get('car'),'1')
  await page.keyboard.up('w')
  await page.keyboard.press('Escape')
  await current.waitForSelector('#resume')
  assert.deepEqual(issues,[])
}finally{await browser.close()}
