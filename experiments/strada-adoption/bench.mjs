import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {writeFileSync} from 'node:fs'
import os from 'node:os'
import assert from 'node:assert/strict'

const server=await preview()
const browser=await chromium.launch({channel:'chrome'})
const report={chrome:browser.version(),cpu:os.cpus()[0].model,os:os.version(),runs:[]}
try{
  for(const height of [720,1080])for(const path of height===720?['original','limit=60','limit=30']:['limit=30','limit=60','original']){
    const width=height*16/9
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    p.on('pageerror',e=>console.error(e))
    await p.goto('http://127.0.0.1:5211/?test&native&'+path)
    await p.locator('[data-go=enter]').click()
    await p.waitForSelector('#speed')
    await p.waitForFunction(()=>window.probe().audio?.ready)
    await p.waitForTimeout(1800)
    const meta=await p.evaluate(()=>{
      const c=document.querySelector('canvas')
      window.framesLog=[]
      window.addEventListener('keydown',e=>{if(e.code==='KeyW')window.press=performance.now()})
      window.addEventListener('drive-frame',({detail:d})=>{
        if(d.input.gas===1&&window.framesLog.length<3000)window.framesLog.push({...d,end:performance.now()})
      })
      return [c.width,c.height,!!window.probe().rig,window.probe().gpu]
    })
    assert.deepEqual(meta.slice(0,3),[width,height,true])
    await p.keyboard.press('1')
    await p.keyboard.down('w')
    await p.waitForFunction(()=>window.framesLog.length&&window.framesLog.at(-1).tick-window.framesLog[0].before>=1200)
    await p.keyboard.up('w')
    const {log,press}=await p.evaluate(()=>({log:window.framesLog,press:window.press}))
    const drawn=log.filter(x=>x.draw)
    const times=drawn.slice(1).map((x,i)=>x.now-drawn[i].now).sort((a,b)=>a-b)
    const pct=q=>times[Math.ceil(times.length*q)-1]
    const ticks=log.at(-1).tick-log[0].before
    const row={height,path,gpu:meta[3],ticks,callbacks:log.length,draws:drawn.length,
      fps:1000*times.length/(drawn.at(-1).now-drawn[0].now),median:pct(.5),p95:pct(.95),p99:pct(.99),
      tickMs:log.reduce((n,x)=>n+x.cost,0)/ticks,droppedMs:log.reduce((n,x)=>n+x.dropped,0),
      sampleMs:log[0].start-press,firstTickMs:log.find(x=>x.tick>x.before).start-press,
      submitMs:drawn.find(x=>x.tick>log[0].before).end-press}
    console.log(row)
    report.runs.push(row)
    writeFileSync('results.json',JSON.stringify(report,null,2)+'\n')
    await p.close()
  }
}finally{await browser.close();server.httpServer.close()}
