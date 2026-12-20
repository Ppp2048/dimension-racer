// Exercise the actual routes from the start, with faster driving timestamps.
// Check the HUD waypoint at each frame, independently of the game's trigger.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage({viewport:{width:1040,height:585}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window)
    let clock=0
    window.requestAnimationFrame=fn=>raf(()=>fn(clock+=205))
    window.plays=0
    window.gates=[]
    document.addEventListener('play',event=>{
      if(event.target.tagName==='VIDEO')window.plays++
    },true)
    document.addEventListener('DOMContentLoaded',()=>{
      const observe=()=>{
        const next=document.querySelector('#waypoint').textContent
        if(next&&!window.gates.includes(next))window.gates.push(next)
        if(document.body.dataset.finale&&!window.trigger){
          window.trigger=[next,document.querySelector('#remaining').textContent]
        }
      }
      const watch=new MutationObserver(observe)
      watch.observe(document.querySelector('#waypoint'),{childList:true})
      watch.observe(document.body,{attributes:true,attributeFilter:['data-finale']})
    })
  })
  for(const run of ['race','start','tour']){
    await page.goto(process.env.GAME_URL||'http://127.0.0.1:5197/')
    await page.click('#pause')
    if(run==='tour'){
      await page.click('#switch')
      await page.click('#car1')
      await page.click('#continue')
    }else await page.click('#'+run)
    await page.keyboard.down('w')
    const end=run==='tour'?'[data-shot=chase]':'[data-mode=finish]'
    await page.waitForSelector(end,{state:'attached',timeout:100000})
    await page.keyboard.up('w')
    if(run==='tour')await page.waitForFunction(()=>document.querySelector('video').currentTime>.5)
    const result=await page.evaluate(()=>({gates:window.gates,plays:window.plays,trigger:window.trigger}))
    console.log(run,result)
    assert.deepEqual(result.gates,['Ivory Terraces','The Fracture','Stillness','Last Gate'])
    assert.equal(result.plays,run==='tour'?1:0)
    if(run==='tour'){
      assert.equal(result.trigger[0],'Last Gate')
      assert.match(result.trigger[1],/^0\.0?9 mi$|^0\.10 mi$/)
    }else assert.equal(result.trigger,undefined)
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
