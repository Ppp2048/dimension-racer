import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const port of (process.env.PORTS||'5198 5260 5250 5197 5195 5196').split(' ')){
  const p=await browser.newPage({viewport:{width:960,height:540}})
  const errors=[],received=new Set()
  p.on('response',r=>{
    const m=r.url().match(/\/([a-z]+)-([01])(?:-[^/]+)?\.wav$/)
    if(m&&r.ok())received.add(m[1]+m[2])
  })
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(12000)
  try{
    await p.goto('http://127.0.0.1:'+port+'/?diagnostics&'+(port==='5260'?'':'test&')+'wilds&vehicle=carbon')
    if(port==='5198')await p.waitForSelector('#load.done,#load[hidden]',{state:'attached',timeout:50000})
    else if(['5250','5260'].includes(port)){
      await p.click('#start')
      if(port==='5250')await p.waitForFunction(()=>probe().state==='running')
    }else await p.waitForSelector('body[data-mode=play]',{state:'attached'})
    const speed=()=>window.state?.kmh??Number((document.querySelector('#speed strong')||document.querySelector('#speed'))?.textContent)
    await p.keyboard.down('w')
    await p.waitForFunction(()=> (window.state?.kmh??Number((document.querySelector('#speed strong')||document.querySelector('#speed'))?.textContent))>12)
    await p.keyboard.up('w')
    const doc=await p.evaluate(()=>performance.timeOrigin)
    for(const id of (process.env.CARS||'fastback zonda amg daytona hybrid aventador nocturne carbon').split(' ')){
      if(port==='5198')await p.keyboard.press('Escape')
      else await p.click('#pause')
      await p.click('.sp-feature')
      const before=await p.evaluate(speed)
      await p.click('[data-car='+id+']')
      await p.waitForSelector('#sp-picker',{state:'detached'})
      assert.equal(await p.evaluate(()=>performance.timeOrigin),doc)
      assert.equal(await p.evaluate(()=>document.body.dataset.vehicle),id)
      assert.equal(await p.evaluate(speed),before)
      assert.equal(await p.locator('.sp-feature').isVisible(),true)
      if(port==='5198')await p.keyboard.press('Escape')
      else await p.click('[data-row=resume]')
      await p.keyboard.down('w')
      await p.waitForTimeout(450)
      await p.keyboard.up('w')
      assert.ok(await p.evaluate(speed)>0)
      for(let i=0;i<20&&(!received.has(id+'0')||!received.has(id+'1'));i++)await p.waitForTimeout(100)
      assert.ok(received.has(id+'0')&&received.has(id+'1'),'recordings missing '+id)
      assert.deepEqual(errors,[])
      console.log('PASS',port,id,before,await p.evaluate(speed))
    }
  }catch(e){
    console.error('FAIL',port,e.message.slice(0,180),errors.slice(0,3),[...received])
    await p.screenshot({path:'/tmp/swapfail'+port+'.jpg'})
    process.exitCode=1
  }finally{await p.close()}
 }
}finally{await browser.close()}
