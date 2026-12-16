import {short} from '../jolt-vehicle-integration/track';
import {dimension,type Run} from './session';
import {theme} from './world';
import {icon} from './icons';

export const get=(id:string)=>document.getElementById(id)!;
export function set(id:string,s:string){
  const el=get(id);if(el.textContent!==s)el.textContent=s;
}
const pad=(n:number)=>String(n).padStart(2,'0');
export const timer=(t:number)=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
export function hud(run:Run){
  const d=run.d;
  return `
    <div class="windscreen"><div></div></div>
    <div class="raceTop"><div class="location"><small>${icon('pin')} ${theme(d.course.dimension).name}</small>
      <b id="score">000000</b><span>PTS</span>
      <div class="time">${icon('clock')} <span id="time"></span> <span id="distance"></span></div>
    </div>
    <div class="tools">
    <button title="Multiverse map (M)" data-go="map">${icon('map')}</button>
    <button title="Camera (C)" data-go="camera">${icon('camera')}</button>
    <button title="Pause (Esc)" data-go="pause">${icon('pause')}</button></div></div>
    <div class="junction"><small id="junction"></small><div id="exits"></div></div>
    <div id="award"></div>
    <button class="mini" data-go="map" aria-label="View route map"><canvas id="mini" width="440" height="270"></canvas><span id="leg"></span></button>
    <div class="gauges">
    <div class="velocity"><span id="gear"></span><strong id="speed"></strong> KM/H</div>
    <div class="rev"><div id="rpms"></div></div>
    <div class="rpmtext"><span id="mode"></span><span id="rpm"></span></div>
    <div class="meter">${icon('fuel')} Fuel <progress id="fuel" max="100"></progress><span id="litres"></span></div>
    <div class="meter boost">${icon('bolt')} Nitro <progress id="nitro" max="100"></progress><span id="charge"></span></div>
    </div>
    <div class="hints"><kbd>W S</kbd> Drive <kbd>A D</kbd> Steer <kbd>Space</kbd> Slide <kbd>Shift</kbd> Nitro</div>
    <div class="touch"><button data-key="KeyA">◀</button><button data-key="KeyD">▶</button><button data-key="ShiftLeft">${icon('bolt')}</button><button data-key="KeyS">Brake</button><button data-key="KeyW">Go</button></div>`;
}
export function instruments(run:Run){
  const d=run.d,c=d.course;
  const ctx=(get('mini') as HTMLCanvasElement).getContext('2d')!;
  const xs=c.hubs.map(n=>n.p.x),zs=c.hubs.map(n=>n.p.z);
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cz=(Math.max(...zs)+Math.min(...zs))/2;
  const scale=Math.min(380/(Math.max(...xs)-Math.min(...xs)),208/(Math.max(...zs)-Math.min(...zs)));
  const xy=(p:{x:number;z:number})=>[220+(p.x-cx)*scale,135+(p.z-cz)*scale] as const;
  const paths=c.lanes.map(l=>{
    const path=new Path2D();for(const p of l.road.centerline)path.lineTo(...xy(p));return {l,path};
  });
  function minimap(){
    ctx.clearRect(0,0,440,270);ctx.lineCap='round';ctx.lineJoin='round';
    for(const {l,path} of paths){
      ctx.strokeStyle=l===d.lane?'white':l===d.next?'#ceff42':'#7d909c';
      ctx.lineWidth=l===d.lane||l===d.next?9:6;ctx.stroke(path);
    }
    const target=c.hubs.find(h=>h.id===run.target.from)!;
    ctx.save();ctx.translate(...xy(target.p));ctx.rotate(Math.PI/4);ctx.fillStyle='#7afdf2';ctx.fillRect(-10,-10,20,20);ctx.restore();
    ctx.save();ctx.translate(...xy(d.car.pose.p));ctx.rotate(Math.PI-d.car.yaw);
    ctx.fillStyle='#ff7123';ctx.strokeStyle='#10181c';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(-14,17);ctx.lineTo(0,10);ctx.lineTo(14,17);ctx.closePath();
    ctx.stroke();ctx.fill();ctx.restore();
  }
  let node=-1,choice=-1;
  return ()=>{
    const a=d.car;
    if(node!==d.junctions){
      node=d.junctions;choice=-1;
      const options=d.options.map(({turn,lane},i)=>{
        const arrow=Math.abs(turn)<.3?'↑':Math.abs(turn)<1?turn>0?'↖':'↗':turn>0?'↰':'↱';
        return `<button data-choice="${i}"><kbd>${i+1}</kbd><b>${arrow}</b> ${short(lane.road.to)}</button>`;
      });
      if(run.canWarp)options.push(`<button data-choice="${options.length}"><kbd>${options.length+1}</kbd>${icon('portal')}${theme(dimension(run.target.to)).name}</button>`);
      get('exits').innerHTML=options.join('');
      set('leg',short(d.lane.road.from)+'  →  '+short(d.lane.road.to));
    }
    const active=run.portalChosen?d.options.length:d.selected;
    if(choice!==active){
      choice=active;Array.from(get('exits').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)));
    }
    set('junction','Junction '+short(d.lane.road.to)+'   /   '+Math.round(d.remaining)+' m');
    set('score',String(run.score).padStart(6,'0'));
    set('distance',(run.distance/1000).toFixed(2)+' km');set('time',timer(run.elapsed));
    set('speed',String(Math.round(Math.abs(a.speed)*3.6)));
    set('gear',Math.abs(a.speed)<.35?'N':a.speed<0?'R':String(1+Math.floor(a.speed/6.85)));
    set('rpm',run.rpm+' RPM');get('rpms').style.width=run.rpm/80+'%';
    set('mode',run.boosting?'NITRO':a.braking?'BRAKING':d.assist?'ASSIST':'MANUAL');
    (get('fuel') as HTMLProgressElement).value=run.fuel;
    (get('nitro') as HTMLProgressElement).value=run.nitro;
    set('litres',Math.ceil(run.fuel)+'%');set('charge',Math.ceil(run.nitro)+'%');
    set('award',d.lastCrash&&d.tick-d.lastCrash<145?'Barrier contact  ·  R to reset':
      run.lastDrift&&run.elapsed-run.driftAt<1.45?'DRIFT +'+run.lastDrift:
      run.portalChosen?'PORTAL ARMED':run.boosting?'NITRO':'');
    get('effects').classList.toggle('fast',run.boosting);
    minimap();
  };
}
