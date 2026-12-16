import {test,expect} from '@playwright/test'

test('Porsche input, transitions, real skipped draws and focus cleanup',async({page:p})=>{
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    window.pad={mapping:'standard',index:0,connected:true,axes:[0],buttons:Array.from({length:17},()=>({value:0}))}
    Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]})
    window.historyFrames=[]
    window.addEventListener('drive-frame',e=>{
      window.last=e.detail.input
      window.historyFrames.push(e.detail)
    })
  })
  await p.goto('/?test&limit=30')
  await p.locator('[data-go=enter]').click()
  await p.waitForFunction(()=>window.last)
  expect(await p.evaluate(()=>!!window.probe().rig)).toBe(true)
  const check=(key,value)=>p.waitForFunction(([k,v])=>Math.abs(Number(window.last[k])-v)<.001,[key,value])
  await p.keyboard.down('w');await p.keyboard.down('ArrowUp')
  await p.keyboard.up('w');await check('gas',1)
  await p.keyboard.up('ArrowUp');await check('gas',0)
  await p.evaluate(()=>{window.pad.axes[0]=.549;window.pad.buttons[7].value=.549;window.pad.buttons[3].value=1})
  await check('turn',-.5);await check('gas',.5)
  await p.waitForTimeout(300)
  await expect(p.locator('body')).toHaveClass(/cockpit/)
  await p.evaluate(()=>{window.pad.buttons[3].value=0})
  await p.waitForTimeout(250)
  await p.evaluate(()=>{window.pad.buttons[3].value=1})
  await expect(p.locator('body')).not.toHaveClass(/cockpit/)
  await p.keyboard.down('Shift');await check('boost',1)
  await p.evaluate(()=>{window.pad.connected=false})
  await check('turn',0);await check('gas',0);await check('boost',0)
  await p.keyboard.up('Shift')
  const c=await p.context().newCDPSession(p)
  const point=async(key,id)=>{
    const b=await p.locator('[data-key='+key+']').boundingBox()
    return {x:b.x+b.width/2,y:b.y+b.height/2,id}
  }
  const left=await point('KeyA',1),go=await point('KeyW',2),brake=await point('KeyS',2)
  const touch=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  await touch('touchStart',left);await touch('touchStart',left,go)
  await check('gas',1);await check('turn',1)
  await touch('touchMove',left,brake);await check('gas',-1);await check('turn',1)
  await touch('touchCancel');await check('gas',0);await check('turn',0)
  for(const event of ['blur','visibilitychange']){
    await p.keyboard.down('a');await check('turn',1)
    await p.evaluate(event=>{
      if(event==='blur')window.dispatchEvent(new Event(event))
      else{
        Object.defineProperty(document,'hidden',{value:true,configurable:true})
        document.dispatchEvent(new Event(event))
        delete document.hidden
        document.dispatchEvent(new Event(event))
      }
    },event)
    await p.locator('[data-go=race]').click()
    await check('turn',0);await p.keyboard.up('a')
  }
  await p.keyboard.press('r')
  await p.keyboard.press('3')
  await p.keyboard.down('w')
  await p.waitForFunction(()=>window.probe().world==='lost-ages')
  await check('gas',0);await p.keyboard.up('w')
  expect(await p.evaluate(()=>window.historyFrames.some(f=>!f.draw&&f.tick>f.before))).toBe(true)
  expect(errors).toEqual([])
})
