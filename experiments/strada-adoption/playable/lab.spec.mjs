import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const baseline=JSON.parse(readFileSync(new URL('../physics/results.json',import.meta.url)))
const digest=r=>createHash('sha256').update(JSON.stringify([r.rows.map(row=>row.slice(0,-1)),r.edges])).digest('hex')
const errors=[]
test.beforeEach(async({page})=>{
  errors.length=0
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    window.contexts=[]
    const Context=window.AudioContext
    window.AudioContext=class extends Context {
      constructor(...args){super(...args);contexts.push(this)}
    }
  })
})
test.afterEach(()=>expect(errors).toEqual([]))
async function open(page,suffix=''){
  await page.goto('/?test'+suffix)
  await page.waitForFunction(()=>window.probe?.().readyAt)
  expect(await page.evaluate(()=>[probe().vehicle,contexts.length])).toEqual([true,0])
}
const read=page=>page.evaluate(()=>readRun().run)
const wait=(page,tick)=>page.waitForFunction(t=>probe().tick>=t,tick)

test('same spawns and Stage 2 results on all test sections, including wall and both loops',async({page})=>{
  await open(page)
  const rows=baseline.runs.filter(r=>['A','B'].includes(r.id))
  const starts={}
  for(const r of rows){
    const actual=await page.evaluate(async({id,fixture,ticks})=>{
      const s=new window.Session(id,fixture)
      await s.init()
      try{
        const {p,q,velocity}=s.d.car.pose
        const spawn=[...p.toArray(),...q.toArray(),...velocity.toArray()]
        for(let i=0;i<ticks;i++)s.tick(s.preset())
        return {spawn,...s.summary(),end:s.d.car.speed,edges:new Set(s.edges).size,
          finite:s.rows.every(row=>row.every(Number.isFinite)),junctions:s.d.junctions}
      }finally{s.d.car.engine.dispose()}
    },r)
    starts[r.fixture]??=actual.spawn
    expect(actual.spawn).toEqual(starts[r.fixture])
    expect(actual.finite).toBe(true)
    expect(actual.recoveries).toBe(r.resets)
    expect(actual.end).toBeCloseTo(r.finalSpeed,5)
    expect(actual.peakYaw).toBeCloseTo(r.peakYaw,5)
    expect(actual.impact).toBeCloseTo(r.impact,5)
    if(r.crossings){
      expect(actual.junctions).toBe(r.crossings.length)
      expect(actual.edges).toBeGreaterThan(7)
    }
  }
})

test('manual A, export, replay as B, restart and compare matching commands',async({page})=>{
  await open(page)
  await page.selectOption('#section','flat')
  await page.selectOption('#backend','off')
  await page.click('#start')
  await wait(page,5)
  await page.keyboard.down('w');await wait(page,150)
  await page.keyboard.down('a');await wait(page,180)
  await page.keyboard.up('a');await page.keyboard.up('w')
  await page.keyboard.down('s');await wait(page,230)
  await page.keyboard.up('s');await page.keyboard.press('Escape')
  const a=await read(page)
  expect(a.summary.peakKmh).toBeGreaterThan(0)
  expect(a.summary.peakYaw).toBeGreaterThan(0)
  expect(a.summary.brakeM).toBeGreaterThan(0)
  expect(a.rows[0].length).toEqual(a.columns.length)
  const download=page.waitForEvent('download')
  await page.click('#saveA')
  const path=await (await download).path()
  expect(JSON.parse(readFileSync(path)).inputs).toEqual(a.inputs)
  await page.click('#home')
  await page.setInputFiles('#file',path)
  await expect(page.locator('#source')).toHaveValue('file')
  await page.click('[data-mode=B]');await page.click('#start')
  await page.waitForFunction(()=>probe().state==='finished')
  const b=await read(page)
  expect(b.inputs).toEqual(a.inputs)
  expect(b.summary.peakYaw).not.toEqual(a.summary.peakYaw)
  await expect(page.locator('#match')).toContainText('Matched')
  await page.click('#againA')
  await page.waitForFunction(()=>probe().mode==='A'&&probe().state==='finished')
  expect(digest(await read(page))).toBe(digest(a))
  expect(await page.evaluate(()=>contexts.length)).toBe(0)
})

test('worklet response, volumes, suspension, resume, release and return to menu',async({page})=>{
  await open(page)
  await page.selectOption('#section','flat')
  await page.click('#start')
  await page.waitForFunction(()=>probe().audio.stats.peak>0)
  const idle=await page.evaluate(()=>probe().audio.stats.rpm)
  await page.keyboard.down('w')
  await page.waitForFunction(()=>probe().audio.packet[82]>=2)
  const signal=await page.evaluate(()=>probe().audio)
  expect(signal.stats.rpm).toBeGreaterThan(idle)
  expect(signal.packet[1]).toBeGreaterThan(0)
  expect(signal.packet[2]).toBeGreaterThan(0)
  await page.keyboard.down('a');await page.keyboard.down('Space')
  await page.waitForFunction(()=>probe().audio.packet[6]>0)
  await page.keyboard.up('a');await page.keyboard.up('Space');await page.keyboard.up('w')
  await page.keyboard.down('s');await page.waitForFunction(()=>probe().audio.packet[85]>0)
  await page.keyboard.up('s')
  await page.keyboard.press('v');await page.waitForFunction(()=>probe().audio.gain<.01)
  await page.keyboard.press('v')
  await page.click('#pause')
  await page.waitForFunction(()=>probe().audio.state==='suspended')
  await page.click('#panel .mix')
  await page.locator('#sliders input').evaluateAll(list=>list.forEach((el,i)=>{
    el.value=String(10+i*10);el.dispatchEvent(new Event('input'))
  }))
  await page.click('#mixer .close');await page.click('#resume')
  await page.waitForFunction(()=>probe().audio.state==='running'&&probe().audio.gain<.09&&probe().audio.packet[15]<.3)
  const gains=await page.evaluate(()=>probe().audio.packet.slice(15,18))
  expect(gains.map(x=>Math.round(100*x))).toEqual([20,40,30])
  await page.evaluate(()=>contexts[0].suspend())
  await page.click('#pause');await page.click('#resume')
  await page.waitForFunction(()=>probe().audio.state==='running')
  await page.keyboard.press('m');await expect(page.locator('#map')).toBeVisible()
  await page.click('#map .close')
  await page.click('#pause');await page.click('#home')
  await page.waitForFunction(()=>contexts.every(c=>c.state==='closed'))
})

test('module rejection and missing API use original mixer and release contexts',async({page})=>{
  for(const failure of ['blocked','absent']){
    await page.addInitScript(kind=>{
      if(kind==='blocked')AudioWorklet.prototype.addModule=async()=>{throw Error('test module failure')}
      else window.AudioWorkletNode=undefined
    },failure)
    await open(page)
    await page.click('#start')
    await page.waitForFunction(()=>probe().audio.legacy?.ready)
    await page.keyboard.down('w')
    await page.waitForFunction(()=>probe().audio.legacy.gains.road>0)
    await page.keyboard.up('w')
    expect(await page.evaluate(()=>probe().audio.error)).toBeTruthy()
    await page.click('#pause');await page.click('#againB')
    await page.waitForFunction(()=>probe().mode==='B'&&probe().audio.legacy?.ready)
    expect(await page.evaluate(()=>contexts.filter(c=>c.state!=='closed').length)).toBe(1)
    await page.click('#pause');await page.click('#home')
    await page.waitForFunction(()=>contexts.every(c=>c.state==='closed'))
  }
})

test('same fixed ticks and telemetry with every audio backend and distinct render limits',async({page})=>{
  for(const id of ['A','B']){
    let ref
    for(const [mode,cap] of [['off',0],['worklet',30],['original',60]]){
      await open(page,'&limit='+cap)
      await page.click('[data-mode='+id+']')
      await page.selectOption('#section','pulse');await page.selectOption('#source','preset')
      await page.selectOption('#backend',mode)
      await page.click('#start')
      await page.waitForFunction(()=>probe().state==='finished')
      const run=await read(page)
      expect(run.audio).toBe(mode)
      expect(run.rows).toHaveLength(480)
      if(cap===30)expect(await page.evaluate(()=>readRun().frames.some(f=>!f[4]))).toBe(true)
      ref??=digest(run)
      expect(digest(run)).toEqual(ref)
      await page.click('#home')
    }
  }
})
