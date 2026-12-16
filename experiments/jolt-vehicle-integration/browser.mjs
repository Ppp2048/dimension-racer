import {chromium} from '@playwright/test';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import os from 'node:os';
import fs from 'node:fs';

const measure=process.argv.includes('--measure');
const server=await preview({preview:{host:'127.0.0.1',port:5199,strictPort:true}});
const url='http://127.0.0.1:5199/?test&seed=2048';
const errors=[];
fs.mkdirSync('test-results',{recursive:true});
let browser;
async function open(width,height){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  await p.goto(url);
  await p.waitForFunction(()=>window.probe?.().tick>45);
  return p;
}
async function check(){
  const p=await open(1440,900);
  const snap=name=>p.screenshot({path:'test-results/'+name+'.png'});
  await p.waitForTimeout(1700);
  await snap('start');
  assert.equal(await p.locator('#choices button').count(),2);
  await p.keyboard.press('1');
  await p.waitForFunction(()=>window.probe().next.endsWith('/X'));
  const tick=await p.evaluate(()=>window.probe().tick);
  await p.keyboard.down('w');
  await p.waitForFunction(t=>window.probe().tick>t+490,tick);
  await snap('junction');
  await p.waitForFunction(()=>window.probe().junctions===1);
  assert.ok(await p.evaluate(()=>window.probe().lane.endsWith('/X')));
  await p.waitForFunction(()=>window.probe().speed>14);
  await snap('shortcut');
  await p.keyboard.up('w');
  await p.keyboard.down('s');
  await p.waitForFunction(()=>window.probe().speed< -1);
  await p.keyboard.up('s');
  await p.keyboard.press('f');
  assert.equal(await p.locator('#assist').getAttribute('aria-pressed'),'false');
  await p.keyboard.press('r');
  assert.equal(await p.evaluate(()=>window.probe().recoveries),1);
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog[open]');
  const paused=await p.evaluate(()=>window.probe().tick);
  await p.waitForTimeout(300);
  assert.equal(await p.evaluate(()=>window.probe().tick),paused);
  await p.setViewportSize({width:1280,height:720});
  await p.selectOption('select','celestial-divide');
  await p.fill('input','124');
  await p.getByText('Load circuit').click();
  await p.waitForFunction(()=>document.getElementById('name').textContent==='Celestial Divide'&&
    document.getElementById('seed').textContent==='Seed 124'&&document.querySelector('#choices button'));
  await p.waitForTimeout(1650);
  await snap('celestial');
  await p.close();
  console.log('Driving, branch, brake, reverse, manual, recovery, pause and circuit change passed.');
}
async function collect(width,height){
  const p=await open(width,height);
  const cdp=await p.context().newCDPSession(p);
  await cdp.send('Performance.enable',{timeDomain:'threadTicks'});
  const cpu=async()=> (await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
  async function memory(){
    await cdp.send('HeapProfiler.collectGarbage');
    const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage');
    return {usedSize,backingStorageSize};
  }
  await p.waitForTimeout(2100);
  await p.keyboard.press('1');
  await p.waitForFunction(()=>window.probe().next.endsWith('/X'));
  const initial=await memory();
  const start=await p.evaluate(()=>window.probe());
  const before=await cpu(),t0=performance.now();
  await p.keyboard.down('w');
  await p.waitForTimeout(60000);
  await p.keyboard.up('w');
  const wall=performance.now()-t0,threadMs=((await cpu())-before)*1000;
  const state=await p.evaluate(()=>window.probe());
  const end=await memory();
  await p.close();
  assert.ok(state.junctions>=8&&!state.recoveries&&!state.crash,'incomplete drive '+state.junctions);
  const samples=state.intervals.slice(start.intervals.length);
  const steps=state.steps.slice(start.steps.length);
  const n=samples.length;
  const ms=samples.reduce((a,b)=>a+b,0);
  const sorted=samples.toSorted((a,b)=>a-b);
  const physicsMs=steps.filter((_,i)=>i%2===0).reduce((a,b)=>a+b,0);
  const row={width,height,gpu:state.gpu,wall,frames:n,fps:n*1000/ms,mean:ms/n,
    p95:sorted[Math.ceil(n*.95)-1],p99:sorted[Math.ceil(n*.99)-1],max:sorted.at(-1),
    over25:samples.filter(x=>x>25).length,mainPercent:threadMs/wall*100,
    simulationUs:1000*physicsMs/(state.tick-start.tick),initial,end,
    ticks:state.tick-start.tick,distance:state.distance,junctions:state.junctions,recoveries:state.recoveries,
    lastCrash:state.crash};
  console.log(row);
  return row;
}
try{
  browser=await chromium.launch({channel:process.env.BENCH_BROWSER||'chrome'});
  if(measure){
    const report={timestamp:new Date().toISOString(),os:os.version(),cpu:os.cpus()[0].model,
      ramGiB:os.totalmem()/2**30,browser:browser.version(),rows:[]};
    for(const [w,h] of [[1920,1080],[1280,720]])report.rows.push(await collect(w,h));
    assert.deepEqual(errors,[]);
    fs.writeFileSync('test-results/performance.json',JSON.stringify(report,null,2)+'\n');
  }else await check();
  assert.deepEqual(errors,[]);
}finally{
  await browser?.close();
  server.httpServer.close();
}
