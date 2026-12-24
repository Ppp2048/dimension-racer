import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const id=process.env.VEHICLE||'carbon'
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const failures=[],requests=[]
  p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error'){failures.push(m.text());console.error(m.text().slice(0,350))}})
  p.on('response',r=>{
    if(r.status()>=400)failures.push(r.url())
    if(new URL(r.url()).pathname.endsWith('/'+id+'.glb'))requests.push(r.url())
  })
  const shot=tag=>p.screenshot({path:'temp/series-proof/'+id+'-'+tag+'.jpg',quality:94})
  await p.goto('http://127.0.0.1:5198/?diagnostics&vehicle='+id)
  await p.waitForFunction(()=>window.ready,null,{timeout:55000})
  assert.equal(await p.evaluate(()=>app.game.car.series?.key),id)
  await p.evaluate(()=>{app.prefs.traffic=false;app.restart(7090,'drive')})
  await p.keyboard.down('w')
  await p.waitForFunction(()=>state.d>7120)
  await shot('alpine')
  console.log('Alpine motion',await p.evaluate(()=>[state.kmh,app.game.car.getObjectByName('WheelFL').rotation.x]))
  await p.waitForFunction(()=>state.d>=7352,null,{timeout:60000})
  await p.keyboard.up('w')
  const next=async parent=>{
    await parent.waitForSelector('iframe',{state:'attached',timeout:45000})
    const f=await (await parent.locator('iframe').elementHandle()).contentFrame()
    await f.waitForSelector('body[data-mode=play]',{state:'attached',timeout:55000})
    assert.equal(new URL(f.url()).searchParams.get('vehicle'),id)
    await p.waitForTimeout(850)
    console.log(f.url(),await f.textContent('#speed'))
    return f
  }
  const sky=await next(p)
  await shot('celestial')
  await sky.click('#pause')
  await sky.click('#finale')
  const rift=await next(sky)
  await shot('glitch')
  await rift.click('#pause')
  console.log('Arrival',await rift.textContent('#identity'),requests)
  assert.equal(requests.length,3)
  assert.deepEqual(failures,[])
}finally{await browser.close()}
