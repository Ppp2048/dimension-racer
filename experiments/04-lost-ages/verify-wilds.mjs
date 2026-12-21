import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const {PRELOAD,VEHICLE,ROOT='captures/',TOUCH,FAIL,RECORD,GAME_URL='http://127.0.0.1:5196/'}=process.env
const label=TOUCH?'wilds-touch':'wilds'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  await mkdir(ROOT,{recursive:true})
  const viewport=TOUCH?{width:844,height:390}:{width:1280,height:720}
  const p=await browser.newPage({viewport,hasTouch:!!TOUCH,isMobile:!!TOUCH,recordVideo:RECORD?{dir:'captures/',size:viewport}:undefined})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,420))})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,440))}})
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await p.addInitScript(()=>window.addEventListener('message',e=>{
    if(e.data?.type?.startsWith('dimension:'))console.log('gate',e.data.type,e.data.speed??'')
  }))
  p.on('console',m=>{if(m.text().startsWith('gate'))console.log(m.text())})
  if(FAIL)await p.route(/arrival=mouth/,r=>r.fulfill({contentType:'text/html',body:'<body>Offline</body>'}))
  const snap=name=>p.screenshot({path:ROOT+label+'-'+name+'.jpg',quality:92})
  await p.goto(GAME_URL)
  await p.waitForSelector('body[data-mode=play]',{state:'attached',timeout:60000})
  assert.equal(await p.locator('iframe').count(),0)
  await p.click('#pause')
  if(PRELOAD){
    await p.click('#gate')
    await p.waitForSelector('iframe',{state:'attached'})
    await p.keyboard.press('c')
    await p.click('#pause')
  }
  if(VEHICLE)await p.selectOption('#garage',VEHICLE)
  await p.waitForSelector('#content:not([inert])')
  const selected=await p.inputValue('#garage')
  if(VEHICLE)assert.equal(selected,VEHICLE)
  await p.click(PRELOAD?'#resume':'#gate')
  const c=await p.context().newCDPSession(p)
  const gas=async down=>{
    if(!TOUCH)return down?p.keyboard.down('w'):p.keyboard.up('w')
    const b=down&&await p.locator('[data-key=ArrowUp]').boundingBox()
    await c.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:b?[{x:b.x+b.width/2,y:b.y+b.height/2}]:[]})
  }
  await gas(true)
  await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>115)
  if(PRELOAD)await gas(false)
  await snap('mouth')
  await p.waitForSelector('body[data-mode=transfer]',{state:'attached',timeout:25000})
  if(FAIL){
    await p.waitForSelector('body[data-mode=finish]',{state:'attached'})
    await gas(false)
    await p.click('#restart')
    assert.equal(await p.locator('iframe').count(),0)
    console.log('Offline recovery',await p.locator('body').getAttribute('data-mode'))
  }else{
    const frame=await (await p.locator('iframe').elementHandle()).contentFrame()
    await frame.waitForSelector('body[data-mode=play]',{state:'attached',timeout:14000})
    assert.equal(await frame.getAttribute('body','data-vehicle'),selected)
    console.log('Vehicle',selected)
    await p.waitForTimeout(720)
    await snap('arrival')
    if(PRELOAD){
      const coasting=Number(await frame.textContent('#speed strong'))
      console.log('Coasting',coasting,'km/h')
      assert.ok(coasting>0&&coasting<115)
      await gas(true)
      await frame.waitForFunction(v=>Number(document.querySelector('#speed strong').textContent)>v+5,coasting)
    }
    await frame.waitForFunction(()=>document.querySelector('#route').textContent==='Living Wilds',null,{timeout:16000})
    await p.waitForTimeout(1800)
    await snap('forest')
    const speed=Number(await frame.textContent('#speed strong'))
    console.log('Rainforest',speed,await frame.textContent('#unit'))
    assert.ok(speed>20)
    await gas(false)
    await frame.waitForFunction(v=>Number(document.querySelector('#speed strong').textContent)<v-2,speed,{timeout:12000})
    if(PRELOAD)await p.keyboard.press('m')
    else await frame.click('#radar')
    await frame.waitForSelector('#map[open]')
    assert.match(await frame.textContent('#map p'),/to finish/)
    await snap('map')
    await frame.click('#map .close')
    await frame.click('#pause')
    await frame.click('#resume')
    assert.equal(await p.locator('iframe').count(),1)
    console.log('Release, pause and resume OK')
  }
  assert.deepEqual(errors,[])
  if(p.video()){
    const video=p.video()
    await p.close()
    await video.saveAs('captures/'+label+'.webm')
  }
}finally{await browser.close()}
