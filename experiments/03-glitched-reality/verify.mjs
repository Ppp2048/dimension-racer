import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const errors=[]
try{
  await mkdir('captures',{recursive:true})
  for(const phone of [false,true]){
    const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone,isMobile:phone})
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    await page.goto(process.env.GAME_URL||'http://127.0.0.1:5193/')
    await page.waitForSelector('body[data-mode=play]',{state:'attached',timeout:45000})
    const snap=(name)=>page.screenshot({path:'captures/'+name+'.jpg',quality:92})
    await snap(phone?'touch':'start')
    if(phone){
      const session=await page.context().newCDPSession(page)
      const {x,y,width,height}=await page.locator('[data-key=ArrowUp]').boundingBox()
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]})
      await page.waitForFunction(()=>+document.querySelector('#speed').textContent>5)
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await page.setViewportSize({width:844,height:390})
      await page.waitForTimeout(300)
      await snap('landscape')
      await page.tap('#pause')
      await page.tap('#route')
      await snap('phone-route')
    }else{
      console.log(await page.evaluate(()=>{
        const gl=document.querySelector('#game').getContext('webgl2')
        const ext=gl.getExtension('WEBGL_debug_renderer_info')
        return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
      }))
      for(const [width,height] of [[1280,720],[1920,1080]]){
        await page.setViewportSize({width,height})
        await page.waitForTimeout(400)
        const ms=await page.evaluate(async()=>{
          const t=performance.now()
          for(let i=0;i<48;i++)await new Promise(requestAnimationFrame)
          return Math.round((performance.now()-t)/48*10)/10
        })
        console.log(width,height,ms,'ms per animation frame')
      }
      await page.setViewportSize({width:1280,height:720})
      await page.keyboard.down('w')
      await page.waitForFunction(()=>+document.querySelector('#speed').textContent>8)
      await page.keyboard.up('w')
      await page.keyboard.press('Escape')
      await page.click('#route')
      await page.hover('#point4')
      await snap('map')
      await page.click('#point6')
      await page.keyboard.down('w')
      await page.waitForFunction(()=>document.querySelector('#reveal').textContent.includes('capture'))
      await page.keyboard.up('w')
      await page.keyboard.down('s')
      await snap('pull')
      await page.waitForSelector('body[data-mode=finish]',{state:'attached'})
      await page.keyboard.up('s')
      await snap('finish')
      await page.click('#continue')
      await page.waitForSelector('body[data-mode=play]',{state:'attached'})
      assert.equal(await page.locator('#speed').textContent(),'0')
    }
    await page.close()
  }
}finally{
  await browser.close()
  console.log('Errors',errors)
}
assert.deepEqual(errors,[])
