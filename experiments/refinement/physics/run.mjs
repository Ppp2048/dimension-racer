import {chromium} from '@playwright/test'
import http from 'node:http'
import fs from 'node:fs'
const read=f=>fs.readFileSync(new URL(f,import.meta.url))
const assets={'/jolt.js':read('node_modules/jolt-physics/dist/jolt-physics.wasm-compat.js'),'/rapier.mjs':read('node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs'),'/bench.mjs':read('bench.mjs')}
const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.url==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><link rel="icon" href="data:,"><script type=module src=/bench.mjs></script>')}
 if(!Object.hasOwn(assets,req.url)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','text/javascript');res.end(assets[req.url])
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const browser=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
const report={browser:browser.version(),tests:[],bytes:{jolt:assets['/jolt.js'].length,rapier:assets['/rapier.mjs'].length}}
try{
 for(const name of ['jolt','rapier','rapier','jolt','jolt','rapier']){
  const p=await browser.newPage()
  p.on('pageerror',err=>console.log(err.message.slice(0,250)))
  const c=await p.context().newCDPSession(p)
  await c.send('Performance.enable',{timeDomain:'threadTicks'})
  const cpu=async()=>Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
  const memory=async()=>{await c.send('HeapProfiler.collectGarbage');return c.send('Runtime.getHeapUsage')}
  await p.goto('http://127.0.0.1:'+server.address().port+'/')
  const initial=await memory()
  const startup=await p.evaluate(k=>window.init(k),name)
  const loaded=await memory(),before=await cpu()
  const result=await p.evaluate(()=>window.run())
  const after=await cpu(),end=await memory()
  const cpuMs=1000*(after.TaskDuration-before.TaskDuration)
  const row={name,startup,cpuMs,initial,loaded,end,threadMs:1000*(after.ThreadTime-before.ThreadTime),...result}
  console.log(name,startup,cpuMs,result.ms,end.backingStorageSize,result.runs[0])
  report.tests.push(row)
  await p.close()
 }
 fs.writeFileSync(new URL('results.json',import.meta.url),JSON.stringify(report,null,2))
}finally{await browser.close();server.close()}
