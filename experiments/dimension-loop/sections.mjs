// Replay a real Jolt entry in isolation. Only fast-forward the run up to the measured sector.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const [label,port='5272',...ids]=process.argv.slice(2)
const base='http://127.0.0.1:'+port
const out='test-results/sections-'+label
mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const results=[]
const shots={
  silk:[3680,3728,3780,3860,3878],
  pearl:[14,34,64,86,134,180],
  ion:[2904,2942,2964,2997],
  white:[14,32,61,90,130,172],
  prism:[3866],
  span:[557,620,3118],
  atlas:[508,766,1280,1990],
  court:[251,1148,1386,1910,2790],
  folds:[1100,3550],
  sand:[360,450,510,680,722,882,990,1050,1400],
  well:[2350,2550,2660,2710,2750,2780,2800,2820,2834],
  archive:[2330,2868,3230,3485,3560,3610,3640,3660,3680,3696,3708,3723,3760,3790,3820,3836],
  dragon:[1790,1850,1890,1910,1926,1939,1950,1960,1970,1985,2010,2060],
  bore:[2910,2965,2988,3002,3034,3039,3042,3060,3070,3076,3080,3083,3085,3090,3099,3103,3130,3155,3185,3195,3200,3206,3210,3215,3220,3226,3232,3237,3241,3245,3250,3280,3310,3330,3360,3420],
  valdora:[3740,3790,3830,3870],
  marble:[675,682,700,768,825,882,890],
  celestial:[16,42,85,2910,2940,2964,2974,2987,2996],
  glitched:[14,26,40,60,153,285,320,342],
  paper:[3500,3630,3680,3705,3720,3750,3796,3819,3835],
  ages:[14,32,52,75,95,109,120,151]
}
const sectors={
  crypt:['paper',3650,3835], release:['ages',17,166],
  meridian:['celestial',650,925], rainbow:['valdora',3590,3870], storm:['celestial',2790,2998],
  horizon:['glitched',2560,2825], dragon:['paper',1780,2090],
  dunes:['ages',400,730], bore:['ages',2920,3400], canopy:['wilds',240,560]
}
try{
 for(const id of ids){
  const key=id.split('-')[0].replace(/(720|1080)$/,'')
  const marks=shots[id]
  const sector=sectors[key]??sectors[key.startsWith('bore')?'bore':key.startsWith('dragon')?'dragon':'']
  const chapter=sector?.[0]??({silk:'valdora',pearl:'celestial',ion:'celestial',white:'glitched',prism:'valdora',span:'valdora',atlas:'celestial',court:'ages',folds:'paper',marble:'celestial',sand:'ages',archive:'paper',well:'glitched'}[id]??id)
  const range=sector?.slice(1)
  if(!marks&&!range)throw Error('Unknown sector '+id)
  const native=id.includes('native')||id.startsWith('bore')&&!marks
  const page=await b.newPage({viewport:id.endsWith("1080")?{width:1920,height:1080}:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,400));errors.push(m.text())}})
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url())})
  await page.addInitScript(({marks,range})=>{
    if(window===parent)return
    let t=0,last,measuring=false
    window.samples=[];window.sizes=new Set()
    window.goal=marks?.[0]
    const raf=window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame=cb=>raf(now=>{
      if(now!==last){
        const state=window.loopRead?.();const s=state?.chain??state?.s??0
        if(marks){
          if(s<goal)t+=s<goal-88?1050:s<goal-18?230:70
        }else if(s<range[0])t+=780
        else{
          if(measuring&&s<range[1]){samples.push([s,now-last]);sizes.add(loopRead().render.size.join("x"))}
          measuring=true
          t+=Math.min(1600,now-last)
        }
        last=now
      }
      cb(t)
    })
  },{marks,range})
  const arrival=chapter==='paper'?'rift':chapter==='ages'?'paper':chapter==='wilds'?'mouth':'crossing'
  await page.route(base+'/sector',route=>route.fulfill({contentType:'text/html',body:`
   <style>iframe{position:fixed;inset:0;border:none;width:100%;height:100%}</style>
   <script>onmessage=e=>{
    if(e.origin!==location.origin||e.data.type!=='dimension:ready')return
    e.source.focus()
    e.source.postMessage({type:'dimension:enter',speed:36,gear:3,model:0,view:0,held:['KeyW'],muted:true,metric:true},location.origin)
   }</script>
   <iframe src="/${chapter}/?chapter=${chapter}${native?'&native':''}${chapter==='wilds'?'&wilds=1':''}&arrival=${arrival}&loop=1&inspect&journey=${base}"></iframe>`}))
  await page.goto(base+'/sector',{waitUntil:'domcontentloaded'})
  const frame=page.frames()[1]
  await frame.waitForFunction(()=>['driving','running'].includes(window.loopRead?.()?.mode),null,{timeout:155000})
  if(marks){
    for(const at of marks){
      await frame.evaluate(s=>window.goal=s,at)
      await frame.waitForFunction(s=>(loopRead().chain??loopRead().s)>=s,at,{timeout:90000})
      const state=await frame.evaluate(()=>loopRead())
      assert.equal(state.recoveries,0)
      console.log(chapter,at,state.s.toFixed(2))
      await page.screenshot({path:out+'/'+chapter+'-'+at+'.jpg',quality:93})
      if(id==='prism'){
        const center={x:526,y:128,width:228,height:196}
        const a=await page.screenshot({clip:center})
        await page.waitForTimeout(340)
        await page.screenshot({path:out+'/later.jpg',quality:93})
        const b=await page.screenshot({clip:center})
        assert.equal(await frame.evaluate(()=>loopRead().s),state.s)
        assert.ok(!a.equals(b),'Frozen Bifrost')
      }
    }
  }else{
    await frame.waitForFunction(s=>(loopRead().chain??loopRead().s)>=s,range[1],{timeout:110000})
    const {samples,state,sizes}=await frame.evaluate(()=>({samples:window.samples,state:loopRead(),sizes:[...window.sizes]}))
    const times=samples.map(t=>t[1]).sort((a,b)=>a-b)
    assert.ok(times.length>10,id)
    if(native)assert.deepEqual(sizes,[id.endsWith("1080")?"1920x1080":"1280x720"])
    const total=times.reduce((s,t)=>s+t,0)
    const pct=v=>+times[Math.ceil(v*times.length)-1].toFixed(1)
    const stats={id,chapter,range,sizes,browser:b.version(),gpu:state.gpu,size:state.render.size,frames:times.length,
      fps:+(times.length*1000/total).toFixed(2),median:pct(.5),p95:pct(.95),max:pct(1)}
    console.log(stats)
    results.push({...stats,samples})
    assert.equal(state.recoveries,0)
    writeFileSync(out+'/times.json',JSON.stringify(results,null,2))
  }
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await b.close()}
