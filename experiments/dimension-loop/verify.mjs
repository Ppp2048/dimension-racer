import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chapters} from './chapters.mjs'

const model=Number(process.argv[2]||0)
const bridgeOnly=process.argv.includes('--bridge')
const tunnel=process.argv.includes('--tunnel')
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const page=await browser.newPage({viewport:bridgeOnly||tunnel?{width:960,height:540}:{width:600,height:338}})
const errors=[]
page.on('pageerror',err=>{errors.push(err.message);console.error(err.stack?.slice(0,400))})
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,260));console.error(errors.at(-1))}})
page.on('response',r=>{if(r.status()>=400){errors.push(r.url());console.error(r.status(),r.url())}})
const stops={valdora:3660,celestial:2920,glitched:2660,paper:1800,ages:2840,wilds:260}
await page.addInitScript(({bridgeOnly,stops,tunnel})=>{
  if(self===top){
    addEventListener('message',event=>{
      if(event.data?.type==='loop:exit'&&event.source===document.querySelector('iframe[data-active="paper"]')?.contentWindow){
        window.archiveExit=event.data
      }
    })
    return
  }
  // Fast-forward presentation timestamps only. No graph or physics state edits.
  const raf=requestAnimationFrame
  let t=0,last
  window.requestAnimationFrame=cb=>raf(now=>{
    if(now!==last){
      last=now
      // Hold the last straight for a clean camera check before crossing.
      const state=window.loopRead?.()
      const station=state?.s??0
      const id=location.pathname.split('/')[1]
      const world=id==='ages'&&state?.edge&&!state.edge.startsWith('lost-ages/')?'wilds':id
      const hold=!bridgeOnly&&station>stops[world]&&!window.captured?.[world]
      // For matched captures approach the last and first metre without
      // overshooting. Leave the simulation clock alone outside these probes.
      const near=tunnel&&(id==='paper'&&station>3800||id==='ages'&&station<16)
      const sample=near&&(id==='paper'?station>=3839:station>=13.5)&&!window.seamShot
      t+=hold||sample?0:near?12:!bridgeOnly?650:station>=3790?0:station>=3610?150:1450
    }
    cb(t)
  })
},{bridgeOnly,stops,tunnel})
const out='test-results/'+(bridgeOnly?'bridge-':'jolt-tour-')+model
mkdirSync(out,{recursive:true})
try{
  await page.goto('http://127.0.0.1:'+(process.env.TOUR_PORT||5270)+'/?inspect=1&assist&muted=1&car='+model+(process.argv.includes('--flight')?'&flight=1':'&flight=0'))
  const seams=new Map()
  let last,deadline=Date.now()+180000,snap=false,best=-100,i=0
  while(i<=chapters.length){
    assert.equal(errors.length,0,errors[0])
    assert.ok(Date.now()<deadline,'Stopped at '+last+' '+best)
    if(await page.locator('aside button').isVisible())throw Error(await page.locator('aside').innerText())
    const handle=await page.$('iframe[data-active]')
    const frame=await handle?.contentFrame()
    const row=await frame?.evaluate(()=>{
      const state=window.loopRead?.()
      const chapter=location.pathname.split('/')[1]
      const id=chapter==='ages'&&state?.edge&&!state.edge.startsWith('lost-ages/')?'wilds':chapter
      return state&&['play','running','driving'].includes(state.mode)?{id,...state}:null
    }).catch(e=>{if(!frame.isDetached())throw e})
    await handle?.dispose()
    if(row){
      const {s,speed,id,rig}=row
      assert.equal(row.model,model)
      assert.equal(row.damage,undefined,'Unexpected assisted damage at '+id+' '+s)
      if(last!==id){
        assert.equal(id,chapters[i%chapters.length][0])
        console.log('enter',id,model,s,speed)
        last=id;snap=false;best=-100
        if(i++===0){
          assert.ok(Math.abs(s-13)<.1)
          assert.equal(row.camera.index,0)
          await page.keyboard.down('w')
        }
        else assert.ok(speed>0,'No incoming speed')
        if(id==='paper')assert.equal(!!row.flight,process.argv.includes('--flight'))
        if(id==='ages'){
          const exit=await page.evaluate(()=>window.archiveExit)
          assert.ok(exit?.archive,'Missing archive continuation')
          for(const key of ['lateral','yaw','side','steer','roll','turn'])assert.ok(Number.isFinite(exit.archive[key]),key)
          console.log('Archive exit',exit.speed,exit.gear,exit.archive.lateral)
        }
        if(i>chapters.length)break
      }
      assert.ok(row.recoveries===0,JSON.stringify(row))
      assert.ok(Number.isFinite(speed)&&Number.isFinite(s))
      if(tunnel&&!seams.has(id)&&(id==='paper'&&s>=3839||id==='ages'&&s>=13.5)){
        await page.waitForFunction(()=>!document.body.dataset.blending)
        assert.equal(await page.locator('iframe[data-active]').evaluate(el=>el.getAnimations().length),0)
        await page.screenshot({path:out+'/bore-'+id+'.jpg',quality:95})
        seams.set(id,{s,speed})
        await frame.evaluate(()=>window.seamShot=true)
      }
      if(s>best+30){best=s;deadline=Date.now()+180000}
      if(!snap&&s>(bridgeOnly?3789:stops[id])){
        snap=true
        console.log(id,s,Math.round(speed),row.x??'',rig?.triangles??'')
        if(rig){
          assert.equal(rig.axle.length,4)
          assert.ok(rig.axle.every(x=>Number.isFinite(x)&&x>0&&x<1))
          assert.ok(rig.steer.every(Number.isFinite))
          assert.ok(rig.triangles>1000)
          assert.ok(rig.spin.every(x=>Number.isFinite(x)&&x!==0))
        }
        await page.screenshot({path:out+'/'+id+'.jpg'})
        await frame.evaluate(id=>{(window.captured??={})[id]=true},id)
        if(bridgeOnly){
          assert.ok(rig)
          assert.deepEqual(errors,[])
          break
        }
      }
    }
    await page.waitForTimeout(75)
  }
  if(!bridgeOnly){
    await page.screenshot({path:out+'/return.jpg'})
    await page.keyboard.up('w')
    await page.keyboard.down('a')
    const returned=await (await page.waitForSelector('iframe[data-active]')).contentFrame()
    await returned.waitForFunction(()=>Math.abs(window.loopRead().steer)>.002)
    await page.keyboard.up('a')
    await page.keyboard.down('s')
    await returned.waitForFunction(()=>window.loopRead().speed<5)
    await page.keyboard.up('s')
    // Starting preloads at 110 m can already have mounted Celestial while
    // braking. Require one driver, no previous world and only its successor.
    await page.waitForFunction(()=>!document.body.dataset.blending)
    const residents=await page.locator('iframe').evaluateAll(frames=>frames.map(f=>({
      path:new URL(f.src).pathname,active:f.dataset.active,hidden:f.getAttribute('aria-hidden'),
      car:new URL(f.src).searchParams.get('car')
    })))
    assert.equal(residents.filter(f=>f.active).length,1)
    assert.equal(residents[0].active,'valdora')
    assert.ok(residents.length<=2)
    if(residents.length===2){
      assert.equal(residents[1].path,'/celestial/')
      assert.equal(residents[1].hidden,'true')
      assert.equal(residents[1].car,String(model))
    }
    for(const [width,height] of [[1280,720],[1920,1080]]){
      await page.setViewportSize({width,height})
      await page.waitForTimeout(500)
      const canvas=page.frameLocator('iframe[data-active]').locator('canvas')
      console.log('Valdora viewport',width,height,'buffer',await canvas.evaluate(el=>[el.width,el.height]))
      await page.screenshot({path:out+'/size-'+height+'.jpg'})
    }
    assert.deepEqual(errors,[])
    if(tunnel){
      console.log('Archive seam',Object.fromEntries(seams))
      assert.ok(seams.get('paper').s<3840&&seams.get('ages').s<15)
      assert.ok(Math.abs(seams.get('paper').speed-seams.get('ages').speed)<2,'Speed jump in archive')
    }
    console.log('Round trip completed')
  }
} catch(e){
  const active=await page.$('iframe[data-active]')
  const frame=await active?.contentFrame()
  console.log(frame?.url(),await frame?.evaluate(()=>window.loopRead?.()).catch(()=>null))
  await page.screenshot({path:out+'/error.jpg'})
  throw e
} finally {await browser.close()}
