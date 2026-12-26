// Run from presentation-prototype after npm run build. No recording tap in this test.
import {chromium} from '@playwright/test';
import {preview} from 'vite';
import fs from 'node:fs';
import os from 'node:os';
const server=await preview({preview:{host:'127.0.0.1',port:5204,strictPort:true}});
const browser=await chromium.launch({channel:process.env.BENCH_BROWSER||'chrome'});
const report={cpu:os.cpus()[0].model,ramGiB:os.totalmem()/2**30,os:os.version(),chrome:browser.version(),runs:[]};
try{
  for(const height of [720,1080])for(const on of height===720?[false,true]:[true,false]){
    const p=await browser.newPage({viewport:{width:height*16/9,height}});
    const c=await p.context().newCDPSession(p);
    let contextId;
    c.on('WebAudio.contextCreated',e=>{contextId=e.context.contextId});
    await c.send('WebAudio.enable');
    await c.send('Performance.enable',{timeDomain:'threadTicks'});
    const task=async()=> (await c.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
    await p.goto('http://127.0.0.1:5204/?test');
    if(!on)await p.locator('[data-go=sound]').click();
    await p.locator('[data-go=enter]').click();
    await p.waitForSelector('#speed');
    if(on)await p.waitForFunction(()=>window.probe().audio?.ready);
    await p.waitForTimeout(2000);
    const start=await task(),t=performance.now(),capacities=[];
    await p.keyboard.down('w');
    const run=p.evaluate(()=>new Promise(resolve=>{
      const times=[];
      let last=0,first=0;
      function frame(now){
        if(last)times.push(now-last);
        last=now;
        first||=now;
        if(now-first<9000)requestAnimationFrame(frame);else resolve(times);
      }
      requestAnimationFrame(frame);
    }));
    if(contextId)for(let i=0;i<15;i++){
      await p.waitForTimeout(500);
      const {realtimeData}=await c.send('WebAudio.getRealtimeData',{contextId});
      capacities.push(realtimeData.renderCapacity);
    }
    const times=await run;
    const end=await task(),wall=performance.now()-t;
    await p.keyboard.up('w');
    const {gpu,position,rig,audio}=await p.evaluate(()=>window.probe());
    if(!rig||!!audio!==on||position<20)throw Error('Invalid drive');
    const mean=times.reduce((a,b)=>a+b,0)/times.length;
    const buffer=await p.locator('#game').evaluate(c=>[c.width,c.height]);
    const row={height,buffer,on,gpu,metres:position,frames:times.length,mean,fps:1000/mean,
      p95:times.sort((a,b)=>a-b)[Math.ceil(times.length*.95)-1],mainThreadPct:(end-start)*100000/wall,capacities};
    report.runs.push(row);
    console.log(row);
    await p.close();
    fs.mkdirSync('test-results',{recursive:true});
    fs.writeFileSync('test-results/audio-performance.json',JSON.stringify(report,null,2));
  }
}finally{await browser.close();server.httpServer.close()}
