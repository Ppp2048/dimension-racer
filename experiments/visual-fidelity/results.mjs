import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const fmt=(v,d=1)=>Number(v).toFixed(d)
const pair=a=>fmt(a[0])+' / '+fmt(a[1])
const files=['native-720','native-1080','auto-720','tuned-720']
const results=files.map(f=>JSON.parse(readFileSync(f+'.json')))
const lines=['# Measured results · Chrome on Iris Xe','',
 'One full 3.9 km controlled drive per configuration, in visible Chrome '+results[0].chrome+' on '+results[0].host+', Intel i7-1255U, 16 GB RAM and Intel Iris Xe via D3D11 ANGLE. Baseline A, seed 2048, chase camera, original audio, afternoon after rain, no capture or explicit frame limit. Fresh browser per run. The laptop ran them sequentially. Cache and power conditions can differ. These are whole-course measurements, not extended thermal tests.','',
 '| Metric | Native 720p | Native 1080p | Initial Auto 720p | Revised Auto 720p |',
 '|---|---:|---:|---:|---:|']
const row=(label,fn)=>lines.push('| '+label+' | '+results.map(fn).join(' | ')+' |')
row('Raw evidence',(_,i)=>'[JSON]('+files[i]+'.json)')
row('Presented intervals',r=>r.intervals)
row('Elapsed seconds',r=>fmt(r.seconds,2))
row('Average FPS',r=>fmt(r.fps,2))
row('Frame ms p50 / p95 / p99 / max',r=>r.frameMs.map(t=>fmt(t)).join(' / '))
row('Over 50 ms',r=>r.over50)
row('Median internal width × height',r=>r.internalW[0]+' × '+r.internalH[0])
row('Draw calls median / maximum',r=>r.calls[0]+' / '+r.calls[3])
row('Triangles median / maximum',r=>r.triangles[0]+' / '+r.triangles[3])
row('Textures / geometries peak',r=>r.textures[3]+' / '+r.geometries[3])
row('Peak sampled JS heap MiB',r=>fmt(r.heap[3]/1048576))
row('Page ready / start to driving s',r=>fmt(r.ready/1000,2)+' / '+fmt(r.startMs/1000,2))
row('Warmup within start s',r=>fmt(r.stream.warmMs/1000,2))
row('Compile and link calls total / in motion',r=>r.programCalls+' / '+r.duringRun)
row('Longest compile or link API call ms',r=>fmt(r.apiMs[3]))
row('Pending work p95 / max',r=>r.queue[1]+' / '+r.queue[3])
row('Max chunks / synchronous cache misses',r=>r.chunks[3]+' / '+r.stream.misses)
for(const [key,label] of [['shadow','Shadow'],['mirror','Wet mirror'],['reflections','Cube probe']])
 row(label+' updates · median / p95 CPU ms',r=>r.cpu[key].count+' · '+pair(r.cpu[key].ms))
row('Menu geometries / textures after exit',r=>r.returned.geometries+' / '+r.returned.textures)
const base=JSON.parse(readFileSync('../human-dimension/performance.json')).runs[0]
for(const r of results){
 assert.equal(r.headless,false)
 assert.equal(r.digest,base.digest)
 assert.equal(r.vehicle.ticks,10653)
 assert.ok(!r.returned.worker&&r.returned.retired&&!r.returned.chunks.length)
}
lines.push('',
 'Each trace matches the original Phase 5 digest excluding per-tick timing. All four finished in 10,653 fixed ticks, touching all ten edges with zero recorded impacts or recoveries. Phase 5 historically measured 31.42 and 30.47 FPS in headless Chrome. Window mode, cache and thermal conditions differ, so the difference cannot be attributed solely to rendering code.','',
 'Intervals are differences of presented animation timestamps. The samples of renderer.info, memory and queue occupancy are approximately 350 ms apart. The queue includes cached work awaiting filtering, with at most one packet in flight. The synchronous fallback count includes startup. CPU timers include WebGL submission and possible driver blocking. They are neither isolated GPU times nor additive frame costs. The per-pass summaries include the initial setup draw. Compile and link wrappers measure blocking API time, including startup. Asynchronous compiler and first-use driver stalls cannot be separated from other frame stalls.','',
 'The 17 source images would occupy approximately 332.08 MiB as RGBA8 with full mip chains. This is a calculated storage budget, not measured VRAM. It excludes binary textures, the car, generated resources and render targets. Browser texture counts and JS heap estimates cannot establish driver allocation.','',
 'The initial Auto plan targeted 30 Hz and often stayed close to native. Revised Auto requests a 45 Hz budget with the upstream resolution controller and caps internal scale at .925 and roughly 780,000 pixels subject to its floor. This permits the source scheduler to alternate reflection work when motion allows. The native option and fixed presets are independent of this adjustment. Neither adjustment changes terrain coverage or source texture resolution.')
writeFileSync('PERFORMANCE.md',lines.join('\n')+'\n')
