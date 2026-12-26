import assert from 'node:assert/strict'
import {chromium} from 'playwright'

// Run on a build linked to Glitched Reality. Real time keeps the animation,
// landing lockout and Web Audio on the same clock as a player's browser.
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  for(const [width,height,reduce] of [[1280,720,false],[1920,1080,false],[844,390,true]]){
    const issues=[]
    const page=await browser.newPage({viewport:{width,height},hasTouch:reduce,isMobile:reduce,
      reducedMotion:reduce?'reduce':'no-preference'})
    page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(-500))})
    page.on('pageerror',e=>issues.push(e.message))
    page.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
    await page.goto(process.env.GAME_URL||'http://127.0.0.1:5197/')
    const click=selector=>reduce?page.tap(selector):page.click(selector)
    await click('#pause')
    const frame=await (await page.locator('iframe').elementHandle()).contentFrame()
    await frame.waitForSelector('body[data-mode="standby"]',{state:'attached'})
    if(reduce){
      await click('#finale')
      await page.waitForSelector('body[data-finale]',{state:'attached'})
      await page.keyboard.press('Escape')
      await click('#finale')
    }else await click('#finale')
    await page.waitForSelector('body[data-finale]',{state:'attached'})
    const stat=await page.evaluate(async()=>{
      const gl=document.querySelector('canvas').getContext('webgl2')
      const debug=gl.getExtension('WEBGL_debug_renderer_info')
      let start=performance.now(),count=0
      while(document.body.dataset.mode==='play'&&performance.now()-start<5600){
        await new Promise(resolve=>requestAnimationFrame(resolve))
        count++
      }
      return [gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER),count,(performance.now()-start)/count]
    })
    console.log(width,height,stat)
    await frame.waitForSelector('body[data-landing]',{state:'attached'})
    await frame.waitForSelector('body[data-mode=play]:not([data-landing])',{state:'attached'})
    assert.ok((await frame.title()).includes('Glitched Reality'))
    assert.ok(Number(await frame.textContent('#speed'))>0)
    await page.keyboard.press('Escape')
    await frame.waitForSelector('#continue')
    assert.deepEqual(issues,[])
    await page.close()
  }
}finally{await browser.close()}
