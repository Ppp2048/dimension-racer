import assert from 'node:assert/strict'
import {test} from 'node:test'
import {chromium} from 'playwright'

// Stub the chapters to control load timing. verify.mjs drives the real builds.
for(const split of [false,true])test((split?'separate':'shared')+' sites respect release, retry, stale senders and car changes',async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage()
    page.setDefaultTimeout(15000)
    await page.route('**/*?journey=*',route=>route.fulfill({contentType:'text/html',body:`
      <button data-key="KeyW">Gas</button>
      <script>
        const dest=new URLSearchParams(location.search).get('journey')
        window.onmessage=e=>{
          if(e.data.type==='loop:retire')document.body.dataset.retired='true'
          if(e.data.type==='loop:yield')window.blocked=e.data.hold
          if(e.data.type==='loop:release')window.release='ArrowUp'
          if(e.data.type==='dimension:enter'){window.entry=e.data;requestAnimationFrame(()=>send('loop:paint'))}
        }
        window.onkeyup=e=>{window.release=e.code}
        window.send=(type,data={})=>parent.postMessage({type,...data},dest)
        if(dest!==location.origin){
          window.onkeydown=e=>send('loop:key',{code:e.code,down:true})
          window.onkeyup=e=>send('loop:key',{code:e.code,down:false})
          window.onpointerdown=e=>send('loop:pedal',{id:e.pointerId,down:true})
          window.onpointercancel=e=>send('loop:pedal',{id:e.pointerId,down:false})
        }
      </script>`}))
    await page.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5270)+(split?'/?inspect':'/?inspect&shared'))
    async function chapter(id){
      const f=await page.waitForSelector('iframe[src*="/'+id+'/"]',{state:'attached'})
      const frame=await f.contentFrame()
      await frame.waitForFunction(()=>!!window.send)
      return frame
    }
    const start=await chapter('valdora')
    assert.equal(new URL(start.url()).hostname,split?'127.0.0.2':'127.0.0.1')
    await start.evaluate(()=>send('dimension:ready'))
    await start.waitForFunction(()=>window.entry)
    assert.equal(await start.evaluate(()=>entry.assist),false)
    await page.keyboard.down('w')
    const settled=()=>page.waitForFunction(()=>!document.body.dataset.blending)
    assert.equal(await page.locator('#veil').count(),0)
    await start.evaluate(()=>send('loop:warm',{model:99,limited:false}))
    assert.equal(await page.locator('iframe[src*="car=99"]').count(),0)
    await start.evaluate(()=>send('loop:warm',{model:0,limited:false}))
    const stale=await chapter('celestial')
    await stale.evaluate(()=>send('loop:exit',{settings:{model:1}}))
    await start.evaluate(()=>send('loop:exit',{settings:{model:1,limited:false},speed:27,gear:3}))
    await page.waitForSelector('iframe[src*="car=1"]',{state:'attached'})
    await page.keyboard.up('w')
    const failed=await chapter('celestial')
    await failed.evaluate(()=>send('dimension:failed'))
    await page.getByText('Retry').click()
    const next=await chapter('celestial')
    assert.equal(new URL(next.url()).hostname,split?'127.0.0.3':'127.0.0.1')
    await next.evaluate(()=>send('dimension:ready'))
    await next.waitForFunction(()=>window.entry)
    const entry=await next.evaluate(()=>window.entry)
    assert.deepEqual(entry.held,[])
    assert.equal(entry.model,1)
    assert.equal(entry.speed,27)
    await settled()
    await page.waitForFunction(()=>document.querySelectorAll('iframe').length===1,null,{timeout:2500})
    // The original pointer owner survives the swap just long enough to relay up.
    await next.evaluate(()=>{
      document.querySelector('button').dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,bubbles:true}))
      send('loop:exit',{settings:{model:1,limited:false},speed:28,gear:3})
    })
    const after=await chapter('glitched')
    await after.evaluate(()=>send('dimension:ready'))
    await after.waitForFunction(()=>window.entry)
    await next.waitForFunction(()=>document.body.dataset.retired==='true')
    assert.deepEqual(await after.evaluate(()=>window.entry.held),['ArrowUp'])
    await next.evaluate(()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:9}))).catch(e=>{
      if(!next.isDetached())throw e
    })
    await after.waitForFunction(()=>window.release==='ArrowUp')
    await settled()
    assert.equal(await page.locator('iframe').count(),1)
    // Slow loads leave the outgoing road fully visible, even on pause.
    const exit={settings:{model:1,limited:false},speed:42,gear:4}
    await after.evaluate(data=>send('loop:exit',data),exit)
    const paper=await chapter('paper')
    assert.equal(new URL(paper.url()).searchParams.get('flight'),'1')
    await paper.evaluate(()=>send('dimension:ready'))
    await paper.waitForFunction(()=>window.entry)
    await paper.evaluate(()=>send('loop:warm',{model:1,limited:false}))
    const ages=await chapter('ages')
    await paper.evaluate(()=>send('loop:flyby',{hold:true}))
    await ages.waitForFunction(()=>window.blocked===true)
    await paper.evaluate(()=>send('loop:flyby',{hold:false}))
    await ages.waitForFunction(()=>window.blocked===false)
    await paper.evaluate(()=>send('loop:flyby',{hold:true}))
    await ages.waitForFunction(()=>window.blocked===true)
    const archive={lateral:1.2,yaw:-.01,side:.4,steer:.1,roll:.05,turn:-.1}
    await page.evaluate(()=>{
      const animate=Element.prototype.animate
      window.archiveFades=0
      Element.prototype.animate=function(...args){
        if(this.dataset.active==='ages')window.archiveFades++
        return animate.apply(this,args)
      }
    })
    const damage={body:[0,0,.25,0],casing:[0,0,.96,0],quiet:3,corner:2}
    await paper.evaluate(data=>send('loop:exit',data),{...exit,settings:{...exit.settings,damage},archive})
    await ages.waitForFunction(()=>window.blocked===false)
    await settled()
    assert.ok(await page.locator('aside').isHidden())
    assert.equal(await page.locator('iframe[data-active]').evaluate(el=>getComputedStyle(el).opacity),'1')
    await paper.evaluate(()=>send('loop:paused',{value:true}))
    await ages.evaluate(()=>send('dimension:ready'))
    await page.waitForTimeout(180)
    assert.equal(await page.locator('iframe[data-active]').getAttribute('data-active'),'paper')
    await paper.evaluate(()=>send('loop:paused',{value:false,assist:false,muted:true,metric:false}))
    await ages.waitForFunction(()=>window.entry)
    assert.equal(await ages.evaluate(()=>entry.speed),42)
    assert.equal(await ages.evaluate(()=>entry.assist),false)
    await settled()
    assert.deepEqual(await ages.evaluate(()=>entry.archive),archive)
    assert.deepEqual(await ages.evaluate(()=>entry.damage),damage)
    assert.equal(await page.evaluate(()=>window.archiveFades),0)
    assert.equal(await page.locator('iframe').count(),1)
    await ages.evaluate(()=>{window.marker=entry;send('loop:forest')})
    await page.waitForFunction(()=>document.body.dataset.chapter==='wilds')
    assert.equal(await page.locator('iframe').count(),1)
    assert.equal(await ages.evaluate(()=>entry===window.marker),true)
    assert.equal(await page.locator('iframe[data-active]').evaluate(el=>getComputedStyle(el).opacity),'1')
    await ages.evaluate(()=>send('loop:warm',{model:1,limited:false}))
    await chapter('valdora')
    // Starting in paper reserves one idle slot, and waits for both scenes.
    await page.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5270)+'/?start=paper'+(split?'':'&shared'))
    const fresh=await chapter('paper'),staged=await chapter('ages')
    await fresh.evaluate(()=>send('dimension:ready'))
    await page.waitForFunction(()=>document.querySelector('aside small').textContent.includes('Lost Ages'))
    assert.equal(await page.locator('iframe[data-active]').count(),0)
    await staged.evaluate(()=>send('dimension:ready'))
    await fresh.waitForFunction(()=>window.entry)
    await fresh.evaluate(()=>send('loop:exit',{settings:{model:0,limited:false},speed:20,gear:3}))
    await staged.waitForFunction(()=>window.entry)
    assert.equal(await staged.evaluate(()=>entry.speed),20)
  }finally{await browser.close()}
})
