import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const host='http://127.0.0.1:'+(process.env.TOUR_PORT||5283)
const out='test-results/opening'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    if(self!==top)return
    window.events=[]
    addEventListener('message',e=>{
      if(e.data?.type!=='loop:motor')return
      const a=e.data.packet
      const row={rpm:a[0],gas:a[1],contact:a[4],slip:a[6],brake:a[85],gear:a[82]}
      setTimeout(()=>{const {spin,rpm,overrun}=tourAudio();events.push({...row,spin,voice:rpm,overrun})})
    })
  })
  await p.goto(host+'/?inspect&native&start=valdora&car=2')
  const f=await (await p.waitForSelector('iframe[data-active]',{timeout:120000})).contentFrame()
  await f.waitForFunction(()=>window.loopRead?.().mode==='running')
  await p.keyboard.down('w')
  await f.waitForFunction(()=>loopRead().s>=38)
  await p.keyboard.down('d')
  await p.keyboard.down('Space')
  await p.waitForTimeout(670)
  await p.keyboard.up('Space')
  await p.keyboard.up('d')
  await p.keyboard.up('w')
  await p.waitForTimeout(900)
  const rows=await p.evaluate(()=>events)
  const bus=await p.evaluate(()=>tourAudio())
  const peak=key=>rows.reduce((a,b)=>b[key]>a[key]?b:a)
  console.log('slide',peak('spin'),'lift',peak('overrun'),'gaps',bus.stats.gaps)
  writeFileSync(out+'/drift.json',JSON.stringify({bus,rows},null,2))
  assert.ok(peak('spin').spin>.12&&peak('overrun').overrun>0)
  assert.ok(rows.at(-1).spin<.03)
  assert.equal(bus.stats.gaps,0)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
