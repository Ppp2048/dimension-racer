import './style.css';
import { phases, phase, ticks, dt, type Engine } from './model.ts';
import type { Lab } from './main';

type Row = Awaited<ReturnType<Lab['drive']>> & {
  engine:Engine; height:number; startMs:number; batchCpuUs:number; mainPercent:number;
  p95:number; browserCores:number; over25:number;
  initial:{usedSize:number;backingStorageSize:number};end:Row['initial'];
};
type Data = { rows:Row[]; cpu:string; browser:string;
  assets:Record<Engine,{version:string;wasmBytes:number;gzip:number;bytes:number;adapterLines:number}> };
const get = (id:string)=>document.getElementById(id)!;
const engines:Engine[]=['rapier','jolt'];
const label={rapier:'Rapier 3D',jolt:'Jolt Physics'};
const play='<svg viewBox="0 0 16 16"><path d="M3 2v12l11-6z"/></svg>';
const format=(n:number,dp=1)=>n.toFixed(dp);

export function mount(lab:Lab) {
  const scene=get('scene');
  const app=document.createElement('div');
  document.body.append(app);
  app.innerHTML=`
  <header><b><svg viewBox="0 0 44 32"><path d="M1 28 15 4h26l-4 7H19L9 28zm12 0 8-14h14l-4 7h-6l-4 7z"/></svg>DIMENSION RACER</b>
  <span>Dynamics Lab</span><small><i></i> Local benchmark</small></header>
  <main>
    <div class="heading"><div><h1>Physics comparison</h1>
    <p>Four-wheel handling on a shared test track</p></div>
    <a href="./results.json" download="physics-results.json">↓ &nbsp; Export results</a></div>
    <div class="columns">
      <div class="left">
        <section class="track">
          <div id="stage"><div id="badge">Chase camera</div><div id="speed"><strong>0</strong> km/h</div></div>
          <div class="panel">
            <div class="row"><div><h2>Summit run</h2><p>120 Hz fixed step · 14.5 s</p></div>
            <div class="toggle" id="picker"><button data-engine="rapier">Rapier</button><button data-engine="jolt">Jolt</button></div></div>
            <div id="phases">${phases.map(s=>'<span>'+s+'</span>').join('')}</div>
            <progress id="progress" value="0" max="${ticks}" aria-label="Run progress"></progress>
            <div class="row"><span id="live" role="status">Ready for a local run</span>
            <button id="run">${play}Run trial</button></div>
          </div>
        </section>
        <section class="panel"><div class="row"><h2>Frame times</h2><p>ms per frame</p></div>
        <canvas id="plot" aria-label="Frame times for the first recorded run of each engine"></canvas>
        <p>First pass per engine · 100 ms windows · dashed line at 16.7 ms</p></section>
      </div>
      <section class="panel" id="comparison">
        <div class="row"><h2>Recorded results</h2>
          <div class="toggle" id="sizes"><button aria-pressed="true">1080p</button><button aria-pressed="false">720p</button></div></div>
        <p id="machine">Loading measurements…</p>
        <div id="cards"></div><div id="metrics"></div>
      </section>
    </div>
    <footer>Recorded runs use a full-resolution canvas in Chrome. Local runs use the preview size and leave recorded results unchanged.</footer>
  </main>`;
  get('stage').prepend(scene);
  let engine:Engine='rapier', loaded:Engine|undefined;
  const buttons=app.querySelectorAll<HTMLButtonElement>('#picker button');
  function choose(next:Engine){
    engine=next;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.engine===engine)));
    get('badge').textContent=label[engine]+'   /   Chase camera';
  }
  choose(engine);
  buttons.forEach(b=>b.onclick=()=>choose(b.dataset.engine as Engine));
  const run=get('run') as HTMLButtonElement;
  run.onclick=async()=>{
    buttons.forEach(b=>b.disabled=true);
    run.disabled=true;
    run.textContent='Running…';
    const live=get('live');
    live.textContent='Loading '+label[engine]+'…';
    try {
      if(loaded!==engine){
        if(loaded) lab.dispose();
        loaded=undefined;
        await lab.init(engine);
        loaded=engine;
      }
      const result=await lab.drive((trial,fps)=>{
        (get('progress') as HTMLProgressElement).value=trial.tick;
        get('speed').querySelector('strong')!.textContent=format(trial.pose.velocity.length()*3.6,0);
        get('phases').querySelectorAll('span').forEach((s,i)=>s.classList.toggle('active',phase(trial.tick)===i));
        live.textContent=format(trial.tick*dt)+' s  ·  '+format(fps)+' FPS';
      });
      live.textContent=label[engine]+' · '+format(result.fps)+' FPS · '+format(result.stats.brakingMetres,2)+' m stop';
    } catch(error) {live.textContent=String(error);}
    finally {
      run.disabled=false;
      run.innerHTML=play+'Run again';
      buttons.forEach(b=>b.disabled=false);
    }
  };
  fetch('./results.json').then(r=>r.json()).then((data:Data)=>{
    let size=1080;
    const sizes=app.querySelectorAll<HTMLButtonElement>('#sizes button');
    function refresh() {
      const rows=data.rows.filter(r=>r.height===size);
      get('machine').textContent=data.cpu.split('Core(TM) ').pop()+' · Chrome '+data.browser.split('.')[0]+' · '+rows.length/2+' runs each';
      const groups=engines.map(e=>rows.filter(r=>r.engine===e));
      const avg=(rs:Row[],fn:(r:Row)=>number)=>rs.reduce((a,r)=>a+fn(r),0)/rs.length;
      get('cards').innerHTML=groups.map((rs,i)=>{
        const e=engines[i];
        return '<div class="'+e+'"><b><i></i>'+label[e]+'</b><strong>'+format(avg(rs,r=>r.fps))+'</strong> FPS</div>';
      }).join('');
      const metric=(name:string,fn:(r:Row)=>number,digits=1)=>
        '<tr><td>'+name+'</td>'+groups.map(rs=>'<td>'+format(avg(rs,fn),digits)+'</td>').join('')+'</tr>';
      const title=(text:string)=>'<tr><th>'+text+'</th><th>Rapier</th><th>Jolt</th></tr>';
      get('metrics').innerHTML='<table>'+title('Performance')+
        metric('Mean frame · ms',r=>1000/r.fps,2)+metric('P95 frame · ms',r=>r.p95)+
        metric('Physics CPU · µs/step',r=>r.batchCpuUs)+metric('Main thread · % core',r=>r.mainPercent)+
        metric('Browser CPU · cores',r=>r.browserCores,2)+metric('JS heap Δ · MiB',r=>(r.end.usedSize-r.initial.usedSize)/2**20,2)+
        metric('Backing store Δ · MiB',r=>(r.end.backingStorageSize-r.initial.backingStorageSize)/2**20,2)+
        metric('Startup · ms',r=>r.startMs,0)+title('Handling')+
        metric('Stop distance · m',r=>r.stats.brakingMetres,2)+metric('Peak roll · °',r=>r.stats.maxRollDeg,2)+
        metric('Unloaded · ms',r=>r.stats.unloadedTicks*dt*1000,0)+metric('Barrier overlap · cm',r=>r.stats.maxIntrusion*100,2)+
        title('Integration')+metric('WASM · MB',r=>data.assets[r.engine].wasmBytes/1e6,2)+
        metric('Chunk gzip · MB',r=>data.assets[r.engine].gzip/1e6,2)+
        metric('Adapter lines',r=>data.assets[r.engine].adapterLines,0)+'</table>';
      plot(groups.map(rs=>rs[0]));
    }
    sizes.forEach(b=>b.onclick=()=>{
      sizes.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
      size=parseInt(b.textContent!);
      refresh();
    });
    refresh();
    window.addEventListener('resize',refresh);
  }).catch(()=>{get('machine').textContent='No saved results. Run npm run measure and rebuild.'});
}

// Average frame interval by time window, preserving simultaneous comparison.
function plot(rows:Row[]) {
  const canvas=get('plot') as HTMLCanvasElement;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  canvas.width=w*2; canvas.height=h*2;
  const ctx=canvas.getContext('2d')!;
  ctx.scale(2,2);
  const series=rows.map(row=>{
    let t=0;
    const bins=Array.from({length:145},()=>[] as number[]);
    for (const ms of row.intervals) {
      bins[Math.min(144,Math.floor(t/100))].push(ms);
      t+=ms;
    }
    return bins.map(bin=>bin.reduce((a,b)=>a+b,0)/bin.length);
  });
  const high=Math.max(24,Math.ceil(Math.max(...series.flat().filter(Number.isFinite))/4)*4);
  const y=(m:number)=>h-18-(h-28)*m/high;
  ctx.fillStyle='#96a2b6';
  ctx.font='11px Segoe UI, sans-serif';
  for(const n of [0,high/2,high,1000/60]){
    ctx.strokeStyle=n===1000/60?'#65738a':'#2a3545';
    ctx.setLineDash(n===1000/60?[4,4]:[]);
    ctx.beginPath();ctx.moveTo(25,y(n));ctx.lineTo(w,y(n));ctx.stroke();
    if(Number.isInteger(n))ctx.fillText(String(n),1,y(n)+4);
  }
  ctx.setLineDash([]);
  for(const t of [0,4,8,12,14.5])ctx.fillText(t+'s',25+t/14.5*(w-52),h-1);
  series.forEach((values,i)=>{
    ctx.strokeStyle=i?'#ffad69':'#5de9d0';
    ctx.lineWidth=1.65;
    ctx.beginPath();
    values.forEach((m,j)=>{if(Number.isFinite(m))ctx.lineTo(25+j*(w-25)/144,y(m))});
    ctx.stroke();
  });
}
