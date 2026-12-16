import {chromium} from '@playwright/test';
import {preview} from 'vite';
import fs from 'node:fs';
import os from 'node:os';
import assert from 'node:assert/strict';
const server=await preview({preview:{host:'127.0.0.1',port:5203,strictPort:true}});
const browser=await chromium.launch({channel:process.env.BENCH_BROWSER||'chrome'});
const report={time:new Date().toISOString(),cpu:os.cpus()[0].model,ramGiB:os.totalmem()/2**30,os:os.version(),chrome:browser.version(),samples:[]};
try{
  for(const height of [1080,720]){
    const width=height*16/9;
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    const c=await p.context().newCDPSession(p);
    await c.send('Performance.enable',{timeDomain:'threadTicks'});
    const cpu=async()=> (await c.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
    await p.goto('http://127.0.0.1:5203/?test');
    await p.locator('[data-go=enter]').click();
    await p.waitForSelector('#speed');
    await p.waitForTimeout(1600);
    await p.keyboard.press('1');
    const start=await cpu(),t=performance.now();
    await p.keyboard.down('w');
    const times=await p.evaluate(()=>new Promise(done=>{
      const samples=[];
      let begin=0,last=0;
      function tick(at){
        if(last)samples.push(at-last);
        if(!begin)begin=at;
        last=at;
        if(at-begin<20000) requestAnimationFrame(tick);else done(samples);
      }
      requestAnimationFrame(tick);
    }));
    const wall=performance.now()-t;
    const usage=100000*((await cpu())-start)/wall;
    const data=await p.evaluate(()=>window.probe());
    await p.keyboard.up('w');
    assert.ok(data.rig&&data.junctions>=2&&data.position>140&&!data.crash);
    assert.deepEqual(errors,[]);
    const mean=times.reduce((a,b)=>a+b,0)/times.length;
    const buffer=await p.locator('#game').evaluate(c=>[c.width,c.height]);
    const row={width,height,buffer,mean,fps:1000/mean,p95:times.sort((a,b)=>a-b)[Math.ceil(times.length*.95)-1],
      mainPercent:usage,over25:times.filter(t=>t>25).length,...data};
    report.samples.push(row);
    console.log(row);await p.close();
  }
  fs.mkdirSync('test-results',{recursive:true});
  fs.writeFileSync('test-results/performance.json',JSON.stringify(report,null,2)+'\n');
}finally{await browser.close();server.httpServer.close()}
