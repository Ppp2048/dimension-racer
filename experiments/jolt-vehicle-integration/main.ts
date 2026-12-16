import { dimensions } from '../route-graph/graph.ts';
import { create } from './jolt.ts';
import { Drive } from './drive.ts';
import { dt } from './vehicle.ts';
import { course, short, clamp } from './track.ts';
import { createView } from './view.ts';
import { VehicleAudio, levels, prepareBank } from '../presentation-prototype/audio/mixer.ts';
import { Powertrain } from '../presentation-prototype/audio/signal.ts';
import { sliders } from '../presentation-prototype/audio/controls.ts';

const get=(id:string)=>document.getElementById(id)!;
const query=new URLSearchParams(location.search);
const name=(slug:string)=>slug.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');
const world=dimensions.find(x=>x===query.get('world'))??dimensions[0];
const seed=Number(query.get('seed')??2048);
const track=course(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff?seed:2048,world);
const view=createView(get('world') as HTMLCanvasElement,track);
const engine=await create(track);
const d=new Drive(track,engine);
const keys=new Set<string>();
const dialog=document.querySelector('dialog')!;
const motor=new Powertrain();
let audio:VehicleAudio|undefined;
const mix={...levels,sound:true};
try{Object.assign(mix,JSON.parse(localStorage.getItem('dr-circuit-audio')??'{}'))}catch{}
if(mix.sound)void prepareBank();
function volume(){
  audio?.volumes(mix,mix.sound);
  try{localStorage.setItem('dr-circuit-audio',JSON.stringify(mix))}catch{}
}
function ignition(){
  if(mix.sound)audio??=new VehicleAudio();
  volume();
  audio?.state(mix.sound&&!dialog.open);
}
const select=document.querySelector('select')!;
for(const id of dimensions)select.add(new Option(name(id),id,false,id===world));
document.querySelector('input')!.value=String(track.seed);
sliders(get('mix'),mix,volume);
get('stopAudio').onclick=()=>audio?.state(false,true);
get('name').textContent=name(world);
get('seed').textContent='Seed '+track.seed;
get('loading').remove();

let previous=performance.now(),acc=0,snap=true;
function pause(){
  audio?.state(false);
  keys.clear();
  if(!dialog.open)dialog.showModal();
}
dialog.onclose=()=>{previous=performance.now();acc=0;audio?.state(mix.sound)};
get('pause').onclick=pause;
get('resume').onclick=()=>dialog.close();
window.addEventListener('blur',pause);
function assist(on:boolean){
  d.assist=on;
  get('assist').setAttribute('aria-pressed',String(on));
  get('assist').lastChild!.textContent=on?'Assist on':'Manual';
}
assist(true);
get('assist').onclick=()=>assist(!d.assist);
window.addEventListener('keydown',e=>{
  if(dialog.open)return;
  if(['Space','ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Escape'].includes(e.code))e.preventDefault();
  keys.add(e.code);
  if(e.repeat)return;
  if(e.code==='KeyV'){mix.sound=!mix.sound;ignition()}
  if(!audio&&mix.sound&&['KeyW','ArrowUp','KeyS','ArrowDown'].includes(e.code))ignition();
  if(e.code==='Escape')pause();
  if(e.code==='KeyF')assist(!d.assist);
  if(e.code==='KeyR'){d.recover();snap=true}
  if(/^Digit[123]$/.test(e.code))d.choose(Number(e.key)-1);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
const key=(a:string,b:string)=>Number(keys.has(a)||keys.has(b));

const ctx=(get('map') as HTMLCanvasElement).getContext('2d')!;
const bounds=track.hubs.map(n=>n.p);
const xs=bounds.map(p=>p.x),zs=bounds.map(p=>p.z);
const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
const scale=Math.min(455/(x1-x0),240/(z1-z0));
const project=(p:{x:number;z:number})=>[270+(p.x-(x0+x1)*.5)*scale,160+(p.z-(z0+z1)*.5)*scale] as const;
const paths=track.lanes.map(l=>{
  const path=new Path2D();
  for(const pt of l.road.centerline)path.lineTo(...project(pt));
  return {l,path};
});
function map(){
  ctx.clearRect(0,0,540,320);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const {l,path} of paths){
    ctx.strokeStyle=l===d.lane?'#f9ffff':l===d.next?'#63ffda':'#7291a7';
    ctx.lineWidth=l===d.lane||l===d.next?11:7;
    ctx.stroke(path);
  }
  for(const n of track.hubs){
    const target=n.id===d.lane.road.to;
    ctx.fillStyle=target?'#63ffda':'#daeaf5';
    ctx.beginPath();ctx.arc(...project(n.p),target?12:6,0,Math.PI*2);ctx.fill();
  }
  ctx.save();
  ctx.translate(...project(d.car.pose.p));
  ctx.rotate(Math.PI-d.car.yaw);
  ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(16,18);ctx.lineTo(0,11);ctx.lineTo(-16,18);
  ctx.closePath();ctx.strokeStyle='#061427';ctx.lineWidth=6;ctx.stroke();
  ctx.fillStyle='#ff6736';ctx.fill();ctx.restore();
}
let junction=-1,choice=-1,frames=0,elapsed=0,mapTime=1;
function hud(seconds:number){
  if(junction!==d.junctions){
    junction=d.junctions;choice=-1;
    get('choices').replaceChildren();
    get('next').firstElementChild!.textContent='Junction '+short(d.lane.road.to);
    d.options.forEach((o,i)=>{
      const b=document.createElement('button');
      const sign=o.turn>0?-1:1;
      const arrow=Math.abs(o.turn)<.26?'M12 21V3m-7 7 7-7 7 7':
        Math.abs(o.turn)<1?'M7 21v-7L18 3M8 3h10v10':Math.abs(o.turn)>1.85?
        'M5 21V9a7 7 0 0 1 14 0v7m-5-5 5 5 4-5':'M5 21v-7q0-5 5-5h11m-6-6 6 6-6 6';
      b.innerHTML=(d.options.length>1?'<kbd>'+(i+1)+'</kbd>':'')+
        '<svg style="transform:scaleX('+sign+')" viewBox="0 0 24 24"><path d="'+arrow+'"/></svg>'+short(o.lane.road.to);
      b.title='Take road to '+short(o.lane.road.to);
      b.onclick=()=>d.choose(i);
      get('choices').append(b);
    });
    get('leg').textContent=short(d.lane.road.from)+' → '+short(d.lane.road.to);
  }
  if(choice!==d.selected){
    choice=d.selected;
    Array.from(get('choices').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)));
  }
  function set(el:Element,text:string){if(el.textContent!==text)el.textContent=text}
  set(get('next').lastElementChild!,Math.round(d.remaining)+' m');
  const speed=Math.abs(d.car.speed)*3.6;
  set(get('speed'),String(Math.round(speed)));
  set(get('gear'),motor.gear<0?'R':String(motor.gear||'N'));
  set(get('distance'),d.distance<1000?Math.floor(d.distance)+' m':(d.distance/1000).toFixed(2)+' km');
  set(get('status'),keys.has('Space')?'HANDBRAKE':d.car.braking?'BRAKING':speed<1?'READY':'JOLT  /  120 HZ');
  set(get('toast'),d.lastCrash&&d.tick-d.lastCrash<180?'Barrier contact  ·  R to recover':'');
  get('fill').style.width=clamp(speed,0,100)+'%';
  elapsed+=seconds;frames++;
  if(elapsed>=.5){set(get('fps'),Math.round(frames/elapsed)+' FPS');elapsed=0;frames=0}
  mapTime+=seconds;
  if(mapTime>=1/24){map();mapTime=0}
}

// Optional read-only instrumentation for the Playwright driver.
const test=query.has('test');
const intervals:number[]=[],steps:number[]=[];
if(test)Object.assign(window,{probe:()=>({
  gpu:view.gpu, speed:d.car.speed, roll:d.car.pose.q.z, contact:d.car.contact, tick:d.tick,
  lane:d.lane.road.id, next:d.next.road.id, junctions:d.junctions, recoveries:d.recoveries,
  crash:d.lastCrash, distance:d.distance, intervals, steps
})});
function frame(now:number){
  const seconds=Math.max(0,now-previous)/1000;previous=now;
  if(!dialog.open){
    const input={gas:key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),
      turn:key('KeyA','ArrowLeft')-key('KeyD','ArrowRight'),slide:keys.has('Space')};
    acc+=Math.min(seconds,.1);
    const start=performance.now(),before=d.tick;
    while(acc>=dt){d.step(input);motor.tick(d);acc-=dt}
    if(test&&intervals.length<30000){
      intervals.push(seconds*1000);steps.push(performance.now()-start,d.tick-before);
    }
    view.draw(d,seconds,snap);snap=false;hud(seconds);
    audio?.update(d,motor,view.camera,false);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
