import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
// Diagnostics only. Do not insert fences or GPU queries into the normal driving loop.
async function costs(){
 const {renderer:r,scene,camera,draw}=window.book.diagnostics
 const gl=r.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 const results=[],queries=[],textures=new Set(),materials=new Set()
 scene.traverse(o=>{
   if(!o.material)return
   materials.add(o.material)
   for(const t of Object.values(o.material))if(t?.isTexture)textures.add(t)
 })
 const sky=scene.getObjectByName('Ink sky')
 const shadow=r.shadowMap,originalShadow=shadow.render,originalRender=r.renderBufferDirect
 const now=()=>performance.now()
 const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 const stats=()=>{
   let calls=0,blended=0,cast=0,shadowCalls=0,shadowTriangles=0,shadowMs=0,submitting=false
   r.renderBufferDirect=function(...args){
     calls++
     if(submitting)cast++
     else if(args[3].transparent)blended++
     return originalRender.apply(r,args)
   }
   shadow.render=function(...args){
     const t=now()
     submitting=true
     const before=r.info.render.calls,tri=r.info.render.triangles
     originalShadow.apply(shadow,args)
     shadowMs=now()-t
     shadowCalls=r.info.render.calls-before
     shadowTriangles=r.info.render.triangles-tri
     submitting=false
   }
   draw()
   r.renderBufferDirect=originalRender
   shadow.render=originalShadow
   return {calls,cast,blended,shadowCalls,shadowTriangles,shadowMs,main:{...r.info.render},resident:{...r.info.memory}}
 }
 const counts=stats()
 const variants=['full','reuse-shadow',...(sky?.visible?['no-ink']:[])]
 for(const variant of variants){
   const skyVisible=sky?.material.visible
   const active=shadow.autoUpdate
   if(variant==='reuse-shadow')shadow.autoUpdate=false
   if(variant==='no-ink')sky.material.visible=false
   const cpu=[],submit=[],interval=[],gpu=[]
   let last
   try{
     for(let i=-6;i<36;i++){
       const time=await next()
       if(i>=0)interval.push(time-last)
       last=time
       const q=i>=0&&ext?gl.createQuery():null
       if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
       let ms=0
       const base=r.render
       r.render=function(...args){const t=now();base.apply(r,args);ms=now()-t}
       const start=now()
       draw()
       const cost=now()-start
       r.render=base
       if(i>=0){cpu.push(cost);submit.push(ms)}
       if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);queries.push({q,gpu})}
     }
   }finally{
     shadow.autoUpdate=active
     if(sky)sky.material.visible=skyVisible
   }
   results.push({variant,cpu,submit,interval,gpu})
 }
 if(ext){
   for(let i=0;i<20&&queries.some(({q})=>!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE));i++)await next()
   const invalid=gl.getParameter(ext.GPU_DISJOINT_EXT)
   for(const {q,gpu} of queries){
     if(!invalid&&gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){
       const ns=gl.getQueryParameter(q,gl.QUERY_RESULT)
       if(ns>0)gpu.push(ns/1e6)
     }
     gl.deleteQuery(q)
   }
 }
 return {counts,multiDraw:r.extensions.has("WEBGL_multi_draw"),timer:!!ext,results,materials:materials.size,
   assets:[...textures].map(t=>[t.image?.width,t.image?.height,t.generateMipmaps,t.anisotropy]),
   heap:performance.memory?.usedJSHeapSize,programs:r.info.programs.length}
}

const mode=process.argv[2]??'drive',height=Number(process.argv[3]||720)
const home=process.env.BOOK_URL??'http://127.0.0.1:5260/'
const out=process.env.BOOK_OUTPUT??'work/check'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:!['profile','cost'].includes(mode),args:['--window-position=0,0','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
try{
 const p=await browser.newPage({viewport:{width:height*16/9,height}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,1400));errors.push(m.text())}})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const snap=async id=>p.screenshot({path:out+'/'+id+'.jpg',quality:91})
 const report=()=>p.evaluate(()=>window.book.report())
 if(mode==='rift'){
   await p.goto('http://127.0.0.1:5193/')
   await p.waitForFunction(()=>document.body.dataset.mode==='play',null,{timeout:45000})
   await p.keyboard.press('Escape')
   await p.getByText('Approach black hole',{exact:true}).click({timeout:30000})
   await p.keyboard.down('w')
   await p.waitForTimeout(2800)
   await snap('00-approach')
   await p.waitForURL(/arrival=rift/,{timeout:60000})
   await p.keyboard.up('w')
   console.log('Transfer URL',p.url())
   await p.waitForFunction(()=>document.querySelector('#title')?.textContent.includes('Unfinished'),null,{timeout:45000})
   await p.waitForFunction(()=>Number(document.querySelector('progress').value)>124)
   await snap('00-arrival')
   console.log('Tour handoff',p.url())
 }else if(mode==='repeat'){
   const visits=[]
   for(let i=0;i<2;i++){
     await p.goto(home+'?test&arrival=rift&limited=1&metric=0&muted=1&visit='+i)
     await p.waitForFunction(()=>window.book?.report().state==='driving')
     const start=await report()
     assert.equal(start.dimension,'unfinished-world')
     assert.equal(start.events.length,1)
     await p.evaluate(()=>window.book.inspect(148))
     assert.equal(await p.locator('#unit').textContent(),'mph')
     for(const v of ['Wide','Hood','Bumper','Cockpit','Chase']){
       await p.keyboard.press('c')
       const frame=await p.evaluate(()=>window.book.advance(4))
       assert.equal(frame.camera,v)
       if(i===0&&v==='Cockpit')await snap('02b-cockpit')
     }
     const end=await p.evaluate(()=>window.book.inspect(3880))
     assert.equal(end.events.length,2)
     assert.ok(end.finished)
     visits.push({start,end})
   }
   assert.deepEqual(visits[0].end.memory,visits[1].end.memory)
   writeFileSync(out+'/repeat.json',JSON.stringify(visits,null,2))
   console.log('Two rift arrivals, five cameras, retained units, both exits and stable end resource counts')
 }else if(mode==='controls'){
   await p.goto(home)
   await p.locator('#start').click()
   await p.keyboard.down('w')
   await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>22)
   await p.keyboard.up('w')
   for(const view of ['Wide','Hood','Bumper','Cockpit','Chase']){
     await p.keyboard.press('c')
     await p.waitForFunction(v=>document.querySelector('#cycle').textContent.startsWith(v),view)
   }
   await p.keyboard.press('m')
   await p.locator('dialog[open]').waitFor()
   await p.keyboard.press('Escape')
   await p.setViewportSize({width:700,height:420})
   await p.waitForFunction(()=>document.querySelector('canvas').width===700)
   await p.keyboard.press('f')
   await p.waitForFunction(()=>document.querySelector('#data').textContent.includes('Manual'))
   console.log('Live keyboard, cameras, map, pause, resize and assist passed')
 }else{
   await p.goto(home+'?test&muted=1'+(mode==='fallback'?'&instanced':''))
   await p.waitForFunction(()=>window.book,null,{timeout:45000})
   console.log('Ready',browser.version(),(await report()).gpu)
   await snap('cover')
   await p.locator('#start').click()
   const {graph,kit}=await p.evaluate(()=>({graph:window.book.graph,kit:window.book.kit}))
   assert.equal(kit.length,26)
   for(const id of ['Lancet','Conservatory','Manor','Terrace','Dragon','Clockgate'])assert.ok(kit.includes(id))
   const nodes=new Map(graph.nodes.map(n=>[n.id,n.position]))
   assert.equal(graph.edges.filter(e=>e.kind==='portal').length,2)
   const bends=[]
   let lastHeading
   for(const e of graph.edges){
     if(e.kind==='portal'){assert.deepEqual(nodes.get(e.from),nodes.get(e.to));continue}
     assert.equal(e.width,10.8)
     assert.deepEqual(e.centerline[0],nodes.get(e.from))
     assert.deepEqual(e.centerline.at(-1),nodes.get(e.to))
     let prev
     for(const r of e.centerline){
       if(prev)assert.ok(Math.abs(Math.hypot(r.x-prev.x,r.y-prev.y,r.z-prev.z)-1)<1e-6)
       if(prev){
         const heading=Math.atan2(r.x-prev.x,prev.z-r.z)
         if(lastHeading!==undefined){
            const delta=heading-lastHeading
            if(Math.abs(delta)>.00001&&Math.sign(delta)!==bends.at(-1))bends.push(Math.sign(delta))
         }
         lastHeading=heading
       }
       prev=r
     }
   }
   assert.equal(bends.length,10)
   const inspect=s=>p.evaluate(x=>window.book.inspect(x),s)
   if(mode==='ink'){
     // Compare the original scene to the sky alone changing at fixed vehicle poses.
     const snapshots=[]
     for(const s of [550,678,895,1390,1611,1940,2280,3050]){
       await inspect(s)
       const {counts:ink,frames}=await p.evaluate(capture=>{
         const {renderer,scene,camera}=window.book.diagnostics
         const sky=scene.getObjectByName('Ink sky')
         const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
         const top=Math.floor(h*.44),size=w*top*4,clock=sky.material.uniforms.clock
         const read=()=>{
           renderer.render(scene,camera)
           const data=new Uint8Array(size)
           gl.readPixels(0,h-top,w,top,gl.RGBA,gl.UNSIGNED_BYTE,data)
           return data
         }
         const time=clock.value
         sky.material.visible=false
         const baseline=read()
         sky.material.visible=true
         const counts=[],frames=[]
         let previous=baseline
         for(const dt of [0,.46,1.02,1.65,2.26,3.12]){
           clock.value=time+dt
           const a=read()
           if(capture)frames.push(renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1])
           let changed=0,different=0
           for(let i=0;i<size;i+=4){
             if(baseline[i]-a[i]>10)changed++
             if(Math.abs(previous[i]-a[i])>10)different++
           }
           counts.push([dt,changed,different])
           previous=a
         }
         clock.value=time
         renderer.render(scene,camera)
         return {counts,frames}
       },s===550)
       frames.forEach((jpg,i)=>writeFileSync(out+'/ink-'+s+'-'+i+'.jpg',Buffer.from(jpg,'base64')))
       console.log(s,ink.map(a=>a[1]))
       snapshots.push({s,ink})
       if(s===1940)assert.ok(ink.every(a=>a[1]===0))
       else if(height===1080)assert.ok(ink.slice(1).some(a=>a[1]>500&&a[2]>500))
     }
     assert.ok(snapshots.filter(r=>r.ink.some(a=>a[1]>300)).length>=4)
     writeFileSync(out+'/ink.json',JSON.stringify(snapshots))
   }else if(mode==='cost'){
     const samples=[]
     for(const s of [550,895,1390,1940,2280,3050,3670]){
       await inspect(s)
       const result=await p.evaluate(costs)
       samples.push({s,...result})
       const mean=a=>a.length?+(a.reduce((u,v)=>u+v,0)/a.length).toFixed(2):null
       console.log(s,result.counts.main.calls,result.counts.shadowCalls,result.results.map(r=>[r.variant,mean(r.cpu),mean(r.submit),mean(r.gpu),mean(r.interval)]))
     }
     writeFileSync(out+'/cost-'+height+'.json',JSON.stringify(samples))
   }else if(mode==='profile'){
     const log={version:browser.version(),runs:[]}
     for(const s of [610,1360,2150,2750,3020]){
       const before=await inspect(s)
       const {times,cost,end}=await p.evaluate(()=>window.book.benchmark(100))
       const fps=times.length*1000/times.reduce((a,b)=>a+b)
       const sorted=[...times].sort((a,b)=>a-b)
       const values={s,fps,median:sorted[49],p95:sorted[94],stepMs:cost.reduce((a,b)=>a+b)/cost.length/2}
       console.log(values,end.calls,end.triangles)
       log.runs.push({...values,before,end,times})
     }
     writeFileSync(out+'/native-'+height+'.json',JSON.stringify(log,null,2))
   }else{
     const data=[]
     for(const [s,id] of [[37,"01-rift"],[138,"02-page"],[211,"03-tools"],[251,"04-graphite"],[284,"05-nib"],[318,"06-wheels"],[410,"07-chassis"],[448,"08-drawing"],[550,"09-panels"],[605,"10-pen"],[614,"10a-wipe"],[673,"10b-sky"],[710,"10c-branch"],[749,"11-ink"],[907,"12-paint"],[1148,"13-paper"],[1312,"14-terrace"],[1337,"14a-lancet"],[1375,"14b-mansion"],[1418,"14c-bend"],[1446,"15-crescent"],[1530,"15a-street"],[1646,"16-toys"],[1699,"17-ball"],[1711,"17a-tumble"],[1765,"18-boat"],[1889,"19-flight"],[1920,"20-wings"],[1944,"20a-sweep"],[1954,"20b-flight"],[1965,"21-cross"],[2027,"22-return"],[2225,"23-city"],[2326,"23a-square"],[2390,"24-bells"],[2663,"25-runup"],[2693,"25a-lip"],[2721,"26-liftoff"],[2733,"27-air"],[2778,"28-land"],[3071,"29-fan"],[3513,"30-bindery"],[3526,"30a-peak"],[3568,"30b-land"],[3646,"31-avenue"],[3773,"32-clock"],[3818,"33-gate"],[3880,"34-end"]]){
       const r=await inspect(s)
       console.log(id,r.station.toFixed(2),r.tick,r.calls,r.triangles)
       assert.ok(r.station>=s-.1)
       data.push(r)
       await snap(id)
       if([138,318,410,550,614,749,2733,3071,3513,3526].includes(s)){
         await p.evaluate(()=>window.book.proof())
         await snap(id+'-side')
       }
     }
     const stats=await p.evaluate(()=>window.book.summary())
     console.log(stats,data.at(-1).events)
     writeFileSync(out+'/drive.json',JSON.stringify({stats,data},null,2))
     const at=s=>data.find(row=>Math.abs(s-row.station)<.99)
     assert.deepEqual(at(138).build,{wheels:0,chassis:0,shell:0})
     assert.ok(at(318).build.wheels>.9&&at(318).build.chassis<.05&&at(318).build.shell===0)
     assert.ok(at(410).build.chassis>.7&&at(410).build.shell===0)
     assert.ok(at(550).build.shell>0&&at(614).build.shell>at(550).build.shell)
     assert.deepEqual(at(749).build,{wheels:1,chassis:1,shell:1})
     for(const r of data.slice(2,11)){
        const prev=data[data.indexOf(r)-1]
        assert.ok(r.tick>prev.tick&&r.speed>0&&r.rig.axle.length===4)
        assert.notDeepEqual(r.rig.spin,prev.rig.spin)
     }
     assert.ok(at(211).props.tools.every(t=>t.hit<0&&t.y>0))
     assert.ok(at(251).props.tools[0].burst&&at(284).props.tools[1].burst)
     assert.ok(at(410).props.tools.every(t=>t.hit>0&&t.y<0&&!t.burst))
     assert.ok(at(410).props.strokes[0]>0&&at(448).props.strokes[0]>at(410).props.strokes[0])
     assert.ok(at(1646).props.ball[0]<at(1699).props.ball[0]&&at(1765).props.ball[0]>4)
     assert.notDeepEqual(at(1646).props.spin,at(1699).props.spin)
     assert.ok(at(1920).encounter.x<0&&at(2027).encounter.x>0)
     assert.ok(at(1965).encounter.above>6&&Math.abs(at(1965).encounter.x)<.5)
     assert.notEqual(at(1920).encounter.wing,at(1965).encounter.wing)
     assert.notEqual(at(1920).encounter.tail,at(1965).encounter.tail)
     assert.ok(at(1965).encounter.blend===1&&at(2027).encounter.blend===0)
     for(const s of [2733,3071,3513])assert.equal(at(s).contact,0)
     assert.equal(at(2778).contact,4)
     assert.equal(at(3568).contact,4)
     assert.equal(data.at(-1).events.length,2)
     assert.equal(data.at(-1).dimension,'lost-ages')
     assert.equal(stats.recoveries,0)
     assert.equal(stats.impact,0)
     assert.ok(stats.maxGrade<.05&&stats.maxBend<.002)
     assert.equal(data.at(-1).locks,144)
     assert.equal(data.at(-1).finished,true)
     const memory=await p.evaluate(()=>window.book.replayScenery())
     writeFileSync(out+'/resources.json',JSON.stringify(memory,null,2))
     for(const counts of memory)assert.deepEqual(counts,memory[0])
     assert.ok(stats.maxOffset<2)
     // Test only the boundary contract. The collaborator's destination never loads.
     const local=new URL('handoff-check',home)
     await p.route(local.href+'*',route=>route.fulfill({status:200,contentType:'text/plain',body:'arrival received'}))
     await p.evaluate(dest=>window.book.handoff(dest),local.href)
     await p.waitForURL(local.href+'*')
     assert.deepEqual(Object.fromEntries(new URL(p.url()).searchParams),{arrival:'paper',muted:'1',metric:'1',limited:'0',car:'0'})
     console.log('Isolated handoff passed')
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
