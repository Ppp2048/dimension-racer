import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const errors=[]
try{
  await mkdir('captures',{recursive:true})
  for(const touch of [false,true]){
    const page=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:720},hasTouch:touch,isMobile:touch})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,230))})
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    await page.goto(process.env.GAME_URL||'http://127.0.0.1:5194/')
    await page.waitForSelector('body[data-mode=play]',{state:'attached'})
    const snap=name=>page.screenshot({path:'captures/'+name+'.jpg',quality:92})
    if(touch){
      const session=await page.context().newCDPSession(page)
      const {x,y,width,height}=await page.locator('[data-key=ArrowUp]').boundingBox()
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]})
      await page.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>10)
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await snap('touch')
      await page.tap('#pause')
      await page.tap('#restart')
      await page.setViewportSize({width:390,height:844})
      await page.waitForTimeout(450)
      await snap('portrait')
    }else{
      await snap('start')
      for(const [width,height] of [[1280,720],[1920,1080]]){
        await page.setViewportSize({width,height})
        await page.waitForTimeout(350)
        console.log(width,height,await page.evaluate(async()=>{
          const gl=document.getElementById('game').getContext('webgl2')
          const e=gl.getExtension('WEBGL_debug_renderer_info')
          const t=performance.now()
          for(let i=0;i<48;i++)await new Promise(requestAnimationFrame)
          return [gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER),Math.round((performance.now()-t)/48*10)/10]
        }))
      }
      await page.setViewportSize({width:1280,height:720})
      await page.keyboard.press('Escape')
      await page.click('#camel')
      await page.keyboard.down('w')
      await page.waitForFunction(()=>document.querySelector('#reveal').textContent==='Camel crossing')
      await page.waitForFunction(()=>parseInt(document.querySelector('#speed').textContent)<45)
      await snap('walker')
      await page.waitForFunction(()=>document.querySelector('#reveal').textContent!=='Camel crossing')
      await page.keyboard.up('w')
      await page.keyboard.press('Escape')
      await page.click('#restart')
      await page.keyboard.down('a')
      await page.keyboard.down('w')
      await page.waitForFunction(()=>document.querySelector('#sector').textContent==='Bear right')
      await snap('navigation')
      await page.keyboard.up('a')
      await page.keyboard.up('w')
      await page.keyboard.press('r')
      await page.waitForFunction(()=>document.querySelector('#sector').textContent==='')
      await page.keyboard.press('Escape')
      await page.click('#storm')
      await page.keyboard.down('w')
      await page.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>55)
      await page.keyboard.down('Space')
      await page.keyboard.down('a')
      await page.waitForFunction(()=>document.querySelector('#driveType').textContent==='Drifting')
      await snap('drift')
      for(const k of ['w','a','Space'])await page.keyboard.up(k)
      await page.keyboard.press('Escape')
      await page.click('#gate')
      await page.keyboard.down('w')
      await page.waitForSelector('body[data-mode=finish]',{state:'attached'})
      await page.keyboard.up('w')
      await snap('finish')
      await page.click('#restart')
      await page.waitForSelector('body[data-mode=play]',{state:'attached'})
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('Verified Lost Ages')
}finally{await browser.close()}
