import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
for(const port of (process.env.PORTS||'5198 5197 5195 5260 5196 5250').split(' ')){
 const p=await browser.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(15000)
 try{
  await p.goto('http://127.0.0.1:'+port+'/?diagnostics&'+(port==='5260'?'':'test&')+'wilds&vehicle=carbon')
  if(port==='5198'){
    await p.waitForSelector('#load',{state:'hidden',timeout:50000})
    await p.keyboard.down('w');await p.waitForTimeout(500);await p.keyboard.up('w')
    await p.keyboard.press('Escape')
  }else{
    if(['5250','5260'].includes(port))await p.click('#start')
    else await p.waitForSelector('body[data-mode=play]',{state:'attached'})
    if(port==='5250')await p.waitForFunction(()=>probe().state==='running')
    await p.click('#pause')
  }
  await p.waitForSelector('.sp-feature')
  await p.locator('.sp-feature').evaluate(async tile=>{
    const photo=new Image()
    photo.src=JSON.parse(getComputedStyle(tile).backgroundImage.split('url(').at(-1).split(')')[0])
    await photo.decode()
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  })
  await p.screenshot({path:'/tmp/pause'+port+'.jpg'})
  await p.click('.sp-feature')
  await p.waitForFunction(()=>[...document.querySelectorAll('#sp-picker img')].every(i=>i.naturalWidth))
  await p.screenshot({path:'/tmp/pick'+port+'.jpg'})
  await p.keyboard.press('Escape')
  await p.waitForSelector('#sp-picker',{state:'detached'})
  await p.click('.sp-feature')
  await p.click('[data-car=fastback]')
  if(['5198','5260','5250'].includes(port)){
    await p.waitForURL(/vehicle=fastback/)
    if(port==='5198')await p.waitForSelector('#load',{state:'hidden',timeout:50000})
  }else{
    await p.waitForSelector('#sp-picker',{state:'detached'})
    await p.click('#resume,#continue')
  }
  await p.waitForFunction(()=>document.body.dataset.vehicle==='fastback')
  assert.deepEqual(errors,[])
  console.log('PASS',port)
 }catch(e){await p.screenshot({path:'/tmp/fail'+port+'.jpg'});console.error('FAIL',port,e.message.slice(0,300),errors);process.exitCode=1}
 finally{await p.close()}
}
}finally{await browser.close()}
