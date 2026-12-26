// Keep timing and browser lifecycle instrumentation aligned with Phase 6.
import fs from 'node:fs'
const test=process.argv.includes('lifecycle')?'lifecycle':'drive'
const baseline=process.argv.includes('earth')
let code=fs.readFileSync('../visual-fidelity/'+test+'.mjs','utf8')
  .replace('5240/?test','5250/?test'+(baseline?'':'&wilds'))
if(!baseline&&test==='drive'){
 // Retain a short fragment identifier for any program first linked on the road.
 code=code.replace('performance.now()-t,method]',`performance.now()-t,method,
     window.started&&method==='compileShader'?this.getShaderSource(args[0])?.slice(-144):null]`)
   .replace('programCalls:compiles.length,',`lateShaders:compiles.filter(c=>c[0]>=started&&c[3]).map(c=>[Math.round(c[0]-started),c[3]]),programCalls:compiles.length,`)
 const at=code.indexOf('assert.equal(digest,')
 const end=code.indexOf('if(!adaptive)',at)
 if(at<0||end<0)throw Error('Drive harness changed')
 code=code.slice(0,at)+`
   const edges=[...new Set(run.edges)]
   assert.equal(edges.length,11)
   assert.equal(edges[0],'lost-ages/mouth')
   assert.equal(edges[1],'living-wilds/pass-0')
   assert.equal(edges.at(-1),'human/pass-9')
   assert.equal(run.summary.recoveries,0)
   const crossings=[edges[1],edges.at(-1)].map(id=>{
     const tick=run.edges.indexOf(id)
     const [a,b]=run.rows.slice(tick-1,tick+1)
     const delta=Math.hypot(...b.slice(16,19).map((v,i)=>v-a[16+i]))
     assert.ok(delta<.85&&b[0]>0&&Math.abs(b[0]-a[0])<1)
     return {id,tick,delta,speed:b[0]}
   })
   const around=draws.filter(f=>f[1]>=crossings[1].tick-120&&f[1]<=crossings[1].tick+240)
   const gaps=dt.map((ms,i)=>({ms,tick:draws[i][1],next:draws[i+1][1]}))
   // Associate rendered intervals with the last physics sample presented.
   // Keep capture, measurement and the simulated time base independent.
   const {edges:chart}=await import('./env/chart.js')
   const starts=new Map(chart.map(e=>[e.id,e.start]))
   const station=i=>starts.get(run.edges[i])+run.rows[i][14]
   const segment=(a,b)=>{
     const ticks=run.rows.filter((_,i)=>station(i)>=a&&station(i)<b)
     const ms=gaps.filter(g=>g.tick&&station(g.tick-1)>=a&&station(g.tick-1)<b).map(g=>g.ms)
     assert.ok(ticks.length&&ms.length)
     return {from:a,to:b,ticks:ticks.length,intervals:ms.length,
       fps:1000*ms.length/ms.reduce((s,x)=>s+x,0),frameMs:quantiles(ms),
       minContacts:Math.min(...ticks.map(t=>t[7])),maxOffset:Math.max(...ticks.map(t=>Math.abs(t[3]))),
       minKmh:3.6*Math.min(...ticks.map(t=>t[0])),maxImpact:Math.max(...ticks.map(t=>t[13]))}
   }
   report.ridge=segment(2210,2970)
   report.passage=segment(2698,2740)
   assert.equal(report.ridge.maxImpact,0)
   Object.assign(report,{edges,crossings,portalTicks:around.map(f=>f[1]),
     worstGaps:gaps.sort((a,b)=>b.ms-a.ms).slice(0,8),
     portalFrameMs:quantiles(gaps.filter(x=>x.next>=crossings[1].tick-120&&x.tick<=crossings[1].tick+240).map(x=>x.ms))})
   assert.ok(meta.region.chunks.every(c=>c.startsWith('living-wilds/2048/')))
   `+code.slice(end)
 code=code.replace(/\[\[54,'launch'.*?\]\]/,"[[43,'tunnel',0],[106,'falls',0],[319,'procession',0],[591,'bridge',0],[901,'creek',2],[1153,'forest',0],[1404,'avenue',0],[1741,'citadel',1],[2329,'rapid',0],[2998,'portal',0],[3200,'valdora',0]]")
}
fs.writeFileSync('work/'+test+'.mjs',code)
await import('./work/'+test+'.mjs')
