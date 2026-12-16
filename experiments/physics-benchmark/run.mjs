import { chromium } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import { ticks } from './model.ts';

const check=process.argv.includes('--check');
const files=new Map();
for(const name of fs.readdirSync('dist',{recursive:true})) {
  const path='dist/'+name;
  if(fs.statSync(path).isFile()) files.set('/'+name.replaceAll('\\','/'),fs.readFileSync(path));
}
const server=http.createServer((req,res)=>{
  const key=req.url.split('?')[0], file=files.get(key==='/'?'/index.html':key);
  if(!file){ res.writeHead(404); return res.end(); }
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type',key.endsWith('.js')?'text/javascript':key.endsWith('.css')?'text/css':
    key.endsWith('.json')?'application/json':'text/html');
  res.end(file);
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port;
const assets={};
for(const engine of ['rapier','jolt']){
  const [,chunk]=[...files].find(([key])=>key.startsWith('/assets/'+engine+'-'));
  const source=fs.readFileSync(engine+'.ts','utf8');
  const pkg=engine==='rapier'?'@dimforge/rapier3d-compat':'jolt-physics';
  const version=JSON.parse(fs.readFileSync('node_modules/'+pkg+'/package.json')).version;
  assets[engine]={version,bytes:chunk.length,gzip:gzipSync(chunk).length,
    adapterLines:source.split('\n').filter(s=>s.trim()).length};
}
function validate(m) {
  assert.ok(Object.values(m).every(Number.isFinite));
  assert.ok(m.peakHeight>3 && m.peakHeight<4 && m.peakSpeed>19 && m.peakSpeed<22,'grade and launch');
  assert.ok(m.maxYawRate>.3 && m.maxSide>1 && !m.offTrackTicks && m.maxRollDeg<12,'steering');
  assert.ok(m.peakCompression>.1 && m.unloadedTicks<100 && m.maxPitchDeg<20,'suspension');
  assert.ok(m.brakingMetres>20 && m.brakingMetres<35,'braking');
  assert.ok(m.impactDrop>12 && m.maxIntrusion<.15 && m.impactExitSpeed<2,'impact');
}
const report={timestamp:new Date().toISOString(),cpu:os.cpus()[0].model,threads:os.cpus().length,
  os:os.version(),ramGiB:os.totalmem()/2**30,assets,ticks,rows:[]};
const browsers=[];
try {
  const browser=await chromium.launch({channel:process.env.BENCH_BROWSER||'chrome'});
  browsers.push(browser);
  report.browser=browser.version();
  const root=await browser.newBrowserCDPSession();
  const cpuAll=async()=> (await root.send('SystemInfo.getProcessInfo')).processInfo
    .reduce((sum,p)=>sum+p.cpuTime,0);
  const errors=[];
  async function open(width,height) {
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
    p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,240))});
    p.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text())});
    return p;
  }
  // Probe embedded binary sizes outside the timed pages.
  fs.mkdirSync('test-results',{recursive:true});
  for(const engine of ['rapier','jolt']){
    const p=await open(1280,720);
    await p.addInitScript(()=>{
      window.sizes=[];
      for (const name of ['compile','instantiate']) {
        const original=WebAssembly[name];
        WebAssembly[name]=function(bytes,...args){
          if(bytes.byteLength) window.sizes.push(bytes.byteLength);
          return original.call(this,bytes,...args);
        };
      }
    });
    await p.goto(url+'/?capture');
    await p.evaluate(e=>window.lab.init(e),engine);
    assets[engine].wasmBytes=await p.evaluate(()=>Math.max(0,...window.sizes));
    const runs=await p.evaluate(()=>window.lab.batch(3).results);
    runs.forEach(validate);
    for(const run of runs)assert.ok(Math.abs(run.brakingMetres-runs[0].brakingMetres)<.05,'repeatability');
    console.log(engine,assets[engine],runs[0]);
    for(const [label,tick] of [['grade',417],['turn',635],['impact',1575]]) {
      await p.evaluate(i=>window.lab.capture(i),tick);
      await p.screenshot({path:'test-results/'+engine+'-'+label+'.png'});
    }
    await p.evaluate(()=>window.lab.dispose());
    await p.close();
  }
  assert.deepEqual(errors,[]);
  if(check) {
    const p=await open(1440,1020);
    await p.goto(url);
    await p.waitForSelector('#metrics table');
    await p.screenshot({path:'test-results/dashboard.png',fullPage:true});
    await p.getByText('720p',{exact:true}).click();
    assert.equal(await p.locator('#sizes [aria-pressed=true]').textContent(),'720p');
    for(const engine of ['rapier','jolt']) {
      await p.locator('[data-engine='+engine+']').click();
      await p.locator('#run').click();
      await p.waitForFunction(()=>document.querySelector('#live').textContent.endsWith('m stop'));
      assert.equal(await p.locator('#progress').getAttribute('value'),String(ticks));
      console.log(await p.locator('#live').textContent());
    }
    await p.setViewportSize({width:390,height:844});
    await p.waitForTimeout(250);
    await p.screenshot({path:'test-results/phone.png',fullPage:true});
    assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await p.close();
    assert.deepEqual(errors,[]);
  } else {
    const schedule=[[1080,'rapier','jolt'],[720,'jolt','rapier'],[1080,'jolt','rapier'],[720,'rapier','jolt']];
    for(const [height,...order] of schedule) for(const engine of order){
      const width=height*16/9;
      const p=await open(width,height);
      const c=await p.context().newCDPSession(p);
      await c.send('Performance.enable',{timeDomain:'threadTicks'});
      const cpu=async()=> (await c.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
      const memory=async()=>{
        await c.send('HeapProfiler.collectGarbage');
        const {usedSize,backingStorageSize}=await c.send('Runtime.getHeapUsage');
        return {usedSize,backingStorageSize};
      };
      await p.goto(url+'/?capture');
      const gpu=await p.evaluate(()=>window.lab.gpu);
      const initial=await memory();
      const startMs=await p.evaluate(e=>window.lab.init(e),engine);
      await p.evaluate(()=>window.lab.batch(1));
      const loaded=await memory(), a=await cpu();
      const batch=await p.evaluate(()=>window.lab.batch(6));
      const batchCpu=1000*((await cpu())-a);
      batch.results.forEach(validate);
      const before=await cpu(), all=await cpuAll(), t=performance.now();
      const drive=await p.evaluate(()=>window.lab.drive());
      const wall=performance.now()-t, processes=await cpuAll(), after=await cpu();
      const end=await memory();
      validate(drive.stats);
      assert.deepEqual(errors,[]);
      const intervals=drive.intervals.map(v=>+v.toFixed(2));
      const sorted=intervals.toSorted((a,b)=>a-b);
      const row={engine,width,height,gpu,startMs,initial,loaded,end,
        batchUs:1000*batch.ms/(ticks*6),batchCpuUs:1000*batchCpu/(ticks*6),
        mainPercent:100000*(after-before)/wall, browserCores:1000*(processes-all)/wall,
        wall, ...drive,intervals,p95:sorted[Math.ceil(.95*sorted.length)-1],
        over25:intervals.filter(x=>x>25).length};
      console.log(engine,height,gpu,row.fps,row.batchCpuUs,row.mainPercent,row.browserCores);
      report.rows.push(row);
      fs.writeFileSync('test-results/progress.json',JSON.stringify(report));
      await p.evaluate(()=>window.lab.dispose());
      await p.close();
    }
    fs.mkdirSync('public',{recursive:true});
    fs.writeFileSync('public/results.json',JSON.stringify(report,null,2)
      .replace(/"intervals": \[([^\]]+)\]/g,(_,values)=>'"intervals": ['+values.replace(/\s/g,'')+']')+'\n');
  }
  console.log('All checks passed.');
} finally {
  for (const browser of browsers) await browser.close();
  server.close();
}
