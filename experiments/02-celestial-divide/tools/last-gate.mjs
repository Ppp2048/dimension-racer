import assert from 'node:assert/strict'
import {chromium} from 'playwright'

// Exercise the actual production player. Only accelerate the second video
// playback. The first pass runs at the supplied frame rate, including audio.
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const url=process.env.GAME_URL||'http://127.0.0.1:5197/'
const attached={state:'attached',timeout:60000}
async function setup(width,height,touch=false,fault=''){
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,
    reducedMotion:touch?'reduce':'no-preference'})
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&fault!=='missing')issues.push(m.text().slice(-500))})
  page.on('response',r=>{if(r.status()>=400&&fault!=='missing')issues.push(r.url())})
  if(fault==='missing')await page.route('**/last-gate.mp4',r=>r.fulfill({status:404}))
  await page.addInitScript(fault=>{
    window.starts=0
    const play=HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play=function(){
      window.starts++
      if(fault==='blocked')return Promise.reject(new DOMException('blocked','NotAllowedError'))
      if(fault==='stall')return new Promise(()=>{})
      return play.call(this)
    }
    // Measure output at the two destination connections without changing
    // the game mix. Record the speed on the last playable frame.
    const connect=AudioNode.prototype.connect
    window.taps=[]
    AudioNode.prototype.connect=function(node,...other){
      if(node instanceof AudioDestinationNode){
        const meter=this.context.createAnalyser()
        connect.call(this,meter)
        window.taps.push(meter)
      }
      return connect.call(this,node,...other)
    }
    window.levels=()=>window.taps.map(m=>{
      const samples=new Float32Array(m.fftSize)
      m.getFloatTimeDomainData(samples)
      return Math.max(...samples.map(Math.abs))
    })
    document.addEventListener('DOMContentLoaded',()=>{
      new MutationObserver(()=>{
        if(document.body.dataset.finale)window.entry=Number(document.querySelector('#speed').textContent)
      }).observe(document.body,{attributes:true,attributeFilter:['data-finale']})
    })
  },fault)
  await page.goto(url)
  const click=id=>touch?page.tap(id):page.click(id)
  await click('#pause')
  const next=await (await page.locator('iframe').elementHandle()).contentFrame()
  await next.waitForSelector('body[data-mode=standby]',attached)
  const start=async key=>{
    await click('#finale')
    await page.keyboard.down(key)
    await page.waitForSelector('body[data-finale]',attached)
    await page.keyboard.up(key)
  }
  const land=async()=>{
    await next.waitForSelector('[data-landing]',attached)
    await next.waitForSelector('body[data-mode=play]:not([data-landing])',attached)
    assert.match(await next.title(),/Glitched Reality/)
    const before=Number(await next.textContent('#speed'))
    await page.keyboard.down('w')
    await next.waitForFunction(v=>Number(document.querySelector('#speed').textContent)>v+3,before,{timeout:4500})
    await page.keyboard.up('w')
    await page.keyboard.press('Escape')
    await next.waitForSelector('#continue')
    assert.deepEqual(issues,[])
    console.log('landing and controls OK',width,height,fault,await page.evaluate(()=>({mph:window.entry,starts:window.starts})))
    await page.close()
  }
  return {page,click,start,land}
}
try{
  if(!process.env.FAILURES_ONLY)for(const touch of [false,true]){
    const {page,click,start,land}=await setup(touch?844:1920,touch?390:1080,touch)
    await start(touch?'s':'w')
    await page.waitForFunction(()=>document.querySelector('video').currentTime>1)
    const spec=await page.evaluate(()=>{
      const v=document.querySelector('video')
      return [v.videoWidth,v.videoHeight,getComputedStyle(v).objectFit,v.playsInline,window.starts]
    })
    assert.deepEqual(spec,[848,480,'contain',true,1])
    const levels=await page.evaluate(()=>window.levels())
    assert.ok(levels[0]<.001&&levels[1]>.0001,JSON.stringify(levels))
    await page.keyboard.press('m')
    await page.waitForTimeout(240)
    const mute=await page.evaluate(()=>window.levels())
    assert.ok(mute.every(x=>x<.001))
    console.log('film and mute levels',levels,mute)
    await page.keyboard.press('m')
    await click('#pause')
    const t=await page.evaluate(()=>document.querySelector('video').currentTime)
    await page.waitForTimeout(350)
    assert.ok(await page.evaluate(t=>{const v=document.querySelector('video');return v.paused&&Math.abs(v.currentTime-t)<.05},t))
    await click('#continue')
    if(touch){
      await page.setViewportSize({width:390,height:844})
      await page.waitForFunction(()=>document.querySelector('video').clientWidth>document.querySelector('video').clientHeight)
      await page.evaluate(()=>document.querySelector('video').playbackRate=4)
    }
    await page.waitForFunction(t=>document.querySelector('video').currentTime>t+.18,t)
    for(const shot of ['zeus','throw','impact','portal']){
      await page.waitForSelector('[data-shot='+shot+']',attached)
      console.log(shot,await page.evaluate(()=>document.querySelector('video').currentTime))
    }
    assert.equal(await page.evaluate(()=>window.starts),2) // one initial play plus resume
    await land()
  }
  for(const fault of ['missing','blocked','stall','restart']){
    const {page,click,start,land}=await setup(1152,648,false,fault)
    await start('w')
    if(fault==='restart'){
      await page.waitForFunction(()=>document.querySelector('video').currentTime>.5)
      await click('#pause')
      await click('#restart')
      await page.waitForFunction(()=>!document.body.dataset.finale&&document.querySelector('video').paused&&document.querySelector('video').currentTime===0)
      await click('#pause')
      await start('s')
      await page.waitForSelector('[data-shot=chase]',attached)
      await click('#pause')
      await click('#skip')
    }
    await page.waitForSelector('[data-shot=fallback]',attached)
    await land()
  }
}finally{await browser.close()}
