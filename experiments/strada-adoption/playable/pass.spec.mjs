import {test,expect} from '@playwright/test'
import {createHash} from 'node:crypto'
test.setTimeout(180000)
test('all camera selections, speed labels and controls leave the replay unchanged',async({page})=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  let digest
  for(const imperial of [false,true]){
    await page.goto('/?native&test&limit='+(imperial?30:0))
    await page.waitForFunction(()=>window.probe?.().readyAt)
    await expect(page.locator('#section')).toHaveValue('pass')
    await expect(page.locator('#units')).toHaveValue('km/h')
    if(imperial)await page.selectOption('#units','mph')
    await page.selectOption('#view','0')
    await page.selectOption('#backend','off')
    const input={gas:1,turn:0,choice:-1,recover:false,assist:true,slide:false,boost:false}
    const trace={section:'pass',inputs:Array(3000).fill(input)}
    await page.setInputFiles('#file',{name:'trace.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(trace))})
    await expect(page.locator('#source')).toHaveValue('file')
    await page.click('#start')
    await page.waitForFunction(()=>probe().tick>40)
    await expect(page.locator('#unit')).toHaveText(imperial?'mph':'km/h')
    await page.waitForFunction(imperial=>{
      const r=readRun().run.rows.at(-1)
      return r&&Number(document.querySelector('#speed strong').textContent)===Math.round(Math.abs(r[0])*3.6*(imperial?.621371:1))
    },imperial)
    for(let i=0;i<5;i++){
      if(i)await page.keyboard.press('c')
      await page.waitForFunction(i=>probe().camera.index===i&&probe().camera.glass===(i!==4),i)
      const forward=await page.evaluate(()=>probe().camera.dir)
      for(const [key,sign] of [['q',-1],['e',1]]){
        await page.keyboard.down(key)
        await page.waitForFunction(s=>probe().camera.angle*s>1,sign)
        const lateral=await page.evaluate(()=>probe().camera.dir)
        expect(sign*(lateral[0]-forward[0])).toBeGreaterThan(.3)
        await page.keyboard.up(key)
        await page.waitForFunction(()=>probe().camera.angle===0)
      }
    }
    await page.keyboard.press('c')
    await page.waitForFunction(()=>probe().camera.index===0)
    await page.keyboard.down('b')
    await page.waitForFunction(()=>probe().camera.rear)
    await page.keyboard.up('b')
    await page.waitForFunction(()=>!probe().camera.rear)
    await page.waitForFunction(()=>probe().state==='finished',null,{timeout:60000})
    const run=await page.evaluate(()=>readRun().run)
    expect(run.inputs).toEqual(trace.inputs)
    const state=createHash('sha256').update(JSON.stringify(run.rows.map(r=>r.slice(0,-1)))).digest('hex')
    digest??=state
    expect(state).toBe(digest)
    await expect(page.locator('#table')).toContainText(imperial?'Peak mph':'Peak km/h')
    await expect(page.locator('#table')).toContainText(imperial?'offset · ft':'offset · m')
  }
  expect(errors).toEqual([])
})
test('different tracks, durations and backends are clearly invalid and both traces export',async({page})=>{
  await page.goto('/?test')
  await page.waitForFunction(()=>window.probe?.().readyAt)
  for(const [id,section,backend,t] of [['A','flat','off',80],['B','dry','original',190]]){
    await page.selectOption('#backend',backend)
    await page.selectOption('#section',section)
    await page.click('[data-mode='+id+']')
    await page.click('#start')
    await page.waitForFunction(([id,t])=>probe().state==='running'&&probe().mode===id&&probe().tick>t,[id,t])
    await page.keyboard.press('Escape')
    if(id==='A')await page.click('#home')
  }
  await expect(page.locator('#match')).toContainText('NOT COMPARABLE')
  for(const reason of ['section','ticks','audio'])await expect(page.locator('#match')).toContainText(reason)
  for(const id of ['A','B']){
    const pending=page.waitForEvent('download')
    await page.click('#save'+id)
    const file=await pending, chunks=[]
    for await(const bytes of await file.createReadStream())chunks.push(bytes)
    const r=JSON.parse(Buffer.concat(chunks).toString())
    expect(r.mode).toBe(id)
    expect(r.rows.length).toBe(r.inputs.length)
    expect(r.display.speedUnit).toBe('km/h')
  }
})
