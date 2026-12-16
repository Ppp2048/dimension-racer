import fs from 'node:fs'
const read=f=>JSON.parse(fs.readFileSync(f)),out=[]
for(const id of Object.keys(read('inventory.json'))){
 const d=id+'/v2/',r=d+'review/'
 if(!fs.existsSync(r+'Web.json'))continue
 const inv=read(r+'inventory.json'),web=read(r+'Web.json')
 console.log(id,web.browser,web.gpu,web.errors,web[1080].instanceCount)
 out.push('## ['+id+']('+d+'Refined.shared.blend)','','[Preview](http://127.0.0.1:5192/experiments/refinement/'+d+') · [Compressed GLB]('+d+'Web.glb) · [Interchange]('+d+'Exchange.glb) · [Art script]('+d+'art.py) · [Materials and animations]('+r+'inventory.json) · [Clearance]('+r+'route.txt) · [WebGPU view]('+r+'gpu.png)','',
 '| Asset | MB | Triangles | Maps MiB¹ | GLB ms | Ready ms | JS heap MiB | 1080p FPS / ms / p95 ms | 720p FPS / ms | Draws² | Errors |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
 for(const name of ['Before','Exchange','Web']){
  const v=inv[name],m=read(r+name+'.json'),a=m[1080],b=m[720],mb=x=>(x/1048576).toFixed(1)
  const tex=a.maps.filter(m=>!(id==='living-wilds'&&!m.name&&m.width===1024&&m.height===512)).reduce((sum,t)=>sum+(t.mipBytes||t.width*t.height*4*4/3),0)
  if(!a.advanced||!b.advanced||m.errors.length||a.maps.some(t=>!t.width||!t.height)||a.clips.length!==(v.animations||[]).length)throw Error(id+name)
  out.push('| ['+name+']('+r+name+'.json) | '+[(v.bytes/1e6).toFixed(2),v.triangles,mb(tex),Math.round(a.loadMs),m.readyMs,mb(a.heap),[a.fps,a.avg,a.p95].map(n=>n.toFixed(2)).join(' / '),[b.fps,b.avg].map(n=>n.toFixed(2)).join(' / '),id==='lost-ages'?'post only':a.calls,m.errors.length].join(' | ')+' |')
 }
 out.push('','Matched camera at '+web.primary+' · [Before]('+d+'Before-'+web.primary+'.png) · [Exchange]('+d+'Exchange-'+web.primary+'.png) · [Web]('+d+'Web-'+web.primary+'.png)','')
}
fs.writeFileSync('MEASUREMENTS.md',['# Browser evidence','',...out,'¹ Bound map estimate per Three.js texture. Compressed maps sum uploaded mip payloads. Ordinary textures assume RGBA8 and full mip chains. Shared source data may be counted twice. Excludes targets, sky lighting and driver overhead. Heap is a single Chrome JS sample, not laptop RAM or VRAM.','', '² Renderer info at the final measured 1080p frame. With multiple passes the last pass can undercount scene work. See REFINEMENT_REPORT.md for test conditions.'].join('\n'))


const summary=['# Extended animated preview samples','','Chrome WebGL2 on Intel Iris Xe. Each row uses 60 warm-up frames followed by 300 requestAnimationFrame intervals at each size. Scene startup is separate. Values use the compressed web asset in a local preview. The 720p setting lowers resolution and applies shorter detail distances where implemented. Actual per-frame GPU execution time was not measured. See [short matched comparisons](MEASUREMENTS.md) for the original, exchange and web assets.','','| Dimension and raw data | Camera | 1080p FPS | Mean ms | p95 ms | 720p FPS | Mean ms | p95 ms | GLB load ms | Ready ms | 1080p JS MiB |','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
for(const id of Object.keys(read('inventory.json'))){
 const file=id+'/v2/review/Web-extended.json',r=read(file)
 if(r.errors.length||[720,1080].some(h=>r[h].drawn<299||!r[h].advanced))throw Error('Review '+file)
 summary.push('| ['+id+']('+file+') | '+r.primary+' | '+[1080,720].flatMap(h=>['fps','avg','p95'].map(k=>r[h][k].toFixed(2))).join(' | ')+' | '+Math.round(r[1080].loadMs)+' | '+r.readyMs+' | '+(r[1080].heap/1048576).toFixed(1)+' |')
}
fs.writeFileSync('EXTENDED.md',summary.join('\n')+'\n')
