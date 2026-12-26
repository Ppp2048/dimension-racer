import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cpus} from 'node:os'
import {chapters} from './chapters.mjs'
const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5270)
const args=process.argv.slice(2)
const headless=!args.includes('--headed')
const order=[[720,true],[1080,true],[1080,false]]
if(args.includes('--reverse'))order.reverse()
const [label='survey',seconds='10',...selection]=args.filter(a=>a!=='--headed'&&a!=='--reverse')
assert.ok(Number.isFinite(+seconds)&&+seconds>0)
const folder='test-results/performance-'+label
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless,args:['--enable-gpu','--ignore-gpu-blocklist']})
const results={browser:browser.version(),headless,cpu:cpus()[0].model,results:[]}
try{
 for(const id of selection.length?selection:['valdora']){
  for(const [height,native] of order){
    const width=height*16/9
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    // Start one real chapter in isolation so each sample has the same 13 m spawn and initial speed.
    const chapter=chapters.find(c=>c[0]===id)
    const params=new URLSearchParams({journey:base,chapter:id,loop:1,inspect:1,car:0,limited:0})
    if(native)params.set('native','1')
    if(id==='wilds')params.set('wilds','1')
    if(chapter[3])params.set('arrival',chapter[3])
    await page.route(base+'/bench',route=>route.fulfill({contentType:'text/html',body:`
      <style>iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style>
      <script>onmessage=e=>{
        if(e.origin!==location.origin||e.data.type!=='dimension:ready')return
        e.source.focus()
        e.source.postMessage({type:'dimension:enter',speed:0,gear:1,view:0,model:0,held:[],metric:true,limited:false,muted:true},location.origin)
      }</script>
      <iframe src="/${id}/?${params}"></iframe>`}))
    await page.goto(base+'/bench',{waitUntil:'domcontentloaded'})
    const frame=page.frames().find(f=>f!==page.mainFrame())
    await frame.waitForLoadState('domcontentloaded')
    await frame.waitForFunction(()=>['driving','running'].includes(window.loopRead?.()?.mode),null,{timeout:150000})
    await page.waitForTimeout(1400)
    if(await frame.evaluate(()=>loopRead().mode==='paused'))await frame.locator('#tourMenu button').first().click()
    const initial=await frame.evaluate(()=>loopRead())
    const key=id+'-'+height+(native?'-native':'-auto')
    if(id==='valdora'&&height===720)await page.screenshot({path:folder+'/spawn.jpg'})
    if(await frame.evaluate(()=>loopRead().mode==='paused'))await frame.locator('#tourMenu button').first().click()
    await frame.evaluate(()=>window.focus())
    await page.keyboard.down('w')
    await page.waitForTimeout(2500)
    await frame.waitForFunction(()=>loopRead().speed>1,null,{timeout:15000})
    const sample=await frame.evaluate(async duration=>{
      const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      const start=await tick(),first=loopRead(),times=[],sizes=new Set()
      if(!['driving','running'].includes(first.mode))throw Error('Stopped before sample at '+first.s+' m')
      let last=start
      while(last-start<duration){
        const now=await tick()
        times.push(now-last)
        last=now
        if(times.length%20===1)sizes.add(loopRead().render.size.join('x'))
      }
      const end=loopRead()
      if(!['driving','running'].includes(end.mode))throw Error('Stopped during sample at '+end.s+' m')
      times.sort((a,b)=>a-b)
      const p=f=>+times[Math.ceil(f*times.length)-1].toFixed(2)
      return {seconds:+((last-start)/1000).toFixed(3),frames:times.length,fps:+(times.length*1000/(last-start)).toFixed(2),
        median:p(.5),p95:p(.95),p99:p(.99),over50ms:times.filter(t=>t>50.1).length,
        start:first.s,end:end.s,ticks:end.ticks-first.ticks,recoveries:end.recoveries,sizes:[...sizes]}
    },Number(seconds)*1000)
    await page.keyboard.up('w')
    await page.screenshot({path:folder+'/'+key+'.jpg'})
    const row={id,width,height,native,gpu:initial.gpu,spawn:initial.s,...sample,errors}
    console.log(key,JSON.stringify(row))
    await page.close()
    assert.deepEqual(errors,[])
    assert.ok(sample.end>sample.start+5)
    assert.ok(Math.abs(sample.ticks-sample.seconds*120)<4,'Paused or interrupted sample')
    assert.equal(sample.recoveries,0)
    if(native)assert.deepEqual(sample.sizes,[width+'x'+height])
    results.results.push(row)
    writeFileSync(folder+'/measurements.json',JSON.stringify(results,null,2)+'\n')
  }
 }
}finally{await browser.close()}
