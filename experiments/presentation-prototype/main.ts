import {VehicleAudio,levels,prepareBank} from './audio/mixer';
import {sliders} from './audio/controls';
import {dt} from '../jolt-vehicle-integration/vehicle';
import {dimensions,type Dimension} from '../route-graph/graph';
import {icon,mark} from './icons';
import {atlas} from './atlas';
import {graphics} from './scene';
import {theme} from './world';
import {models} from './motor';
import {Run,dimension} from './session';
import {get,hud,instruments,timer} from './hud';

type Page='home'|'garage'|'settings'|'controls'|'map'|'pause'|'race'|'end'|'loading';
const stage=(window as Window & {driveStage?:import('../strada-adoption/entry').Stage}).driveStage;
const controls=stage?.controls;
const ui=get('ui'),scene=graphics(get('game') as HTMLCanvasElement,stage?.native);
const prefs={assist:true,weather:true,light:100,...levels,sound:true,cockpit:false,model:0};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('dr-presentation')??'{}'))}catch{}
const save=()=>{try{localStorage.setItem('dr-presentation',JSON.stringify(prefs))}catch{}};
if(prefs.sound)void prepareBank();
const available=await scene.prepare();
if(!available)models.pop();
if(available){
  try{if(!localStorage.getItem('dr-presentation'))prefs.model=models.length-1}catch{}
}
if(!models[prefs.model])prefs.model=0;
scene.select(prefs.model);
let page:Page='home',focus:Dimension=dimensions[0],run:Run|undefined;
let renderHud=()=>{},acc=0,previous=performance.now(),lastHud=0,snap=true,orbit=-.94;
const keys=new Set<string>();
let audio:VehicleAudio|undefined;
function sound(){
  if(prefs.sound)audio??=new VehicleAudio();
  audio?.volumes(prefs,prefs.sound);
  audio?.state(prefs.sound&&page==='race');
}
const tools=()=>`<div class="tools">
  <button title="Toggle audio" data-go="sound">${icon(prefs.sound?'sound':'mute')}</button>
  <button title="Full screen" data-go="full">${icon('full')}</button>
</div>`;
const primary=(action:string,label:string)=>`<button class="primary" data-go="${action}">${label}${icon('arrow')}</button>`;
const list=(action:string,glyph:string,label:string,key:string)=>`<button class="item" data-go="${action}">${icon(glyph)}${label}<kbd>${key}</kbd></button>`;
const back=()=>run?'pause':'home';
function panel(title:string,body:string){
  return `<section class="modal"><div class="heading"><h2>${title}</h2><button data-go="close" title="Close">${icon('cross')}</button></div>${body}</section>`;
}
const controlLabels=[
 ['W / ↑','Accelerate'],['S / ↓','Brake, then reverse'],['A D / ← →','Steer'],['Space','Handbrake / drift'],
 ['Shift','Nitro'],['1 – 4','Choose a road or portal'],['F','Toggle steering assist'],['L','Porsche lights'],['C','Switch camera'],
 ['V','Mute / unmute'],['M','Multiverse map'],['R','Recover on road'],['Esc','Pause / resume']
];
function toggle(label:string,key:string,on:boolean){
  return `<button class="option" data-go="${key}" aria-pressed="${on}">${label}<span>${on?'On':'Off'}</span></button>`;
}
function pageTo(to:Page){
  controls?.clear();stage?.reset();
  audio?.state(to==='race'&&prefs.sound,to==='home'||to==='end');
  page=to;keys.clear();acc=0;previous=performance.now();
  document.body.dataset.page=page;
  document.body.classList.toggle('inside',!!run);
  document.body.classList.toggle('cockpit',page==='race'&&prefs.cockpit);
  if(page!=='race')get('effects').classList.remove('fast');
  const car=models[prefs.model];
  if(page==='home'||page==='garage'){
    const home=page==='home';
    ui.innerHTML=`<header>${mark}<button class="place" data-go="map">${icon('pin')} ${theme(focus).name} ${icon('down')}</button>${tools()}</header>
      <section class="hero">
      ${home?`<small class="eyebrow"><i></i>Endless drive</small>
        <h1>Dimension<br><em>Racer</em></h1>
        <nav>${primary('enter','Enter game')}
        ${list('garage','car','Garage','G')}${list('map','map','Multiverse map','M')}
        ${list('settings','gear','Settings','S')}${list('controls','key','Controls','H')}</nav>`:
        `<button class="back" data-go="home">${icon('left')} Main menu</button><h2>Garage</h2>
        <nav>${models.map((m,i)=>`<button class="item model" data-car="${i}" aria-pressed="${i===prefs.model}"><i style="background:#${m.paint.toString(16).padStart(6,'0')}"></i>${m.name} ${i===prefs.model?'✓':''}</button>`).join('')}
        ${primary('enter','Enter game')}</nav>`}</section>
      <footer><small>${home?(scene.rig()?'<a href="/porsche/ATTRIBUTION.txt" target="_blank" rel="noopener">Vehicle credits ↗</a>':'Seed 2048  &nbsp; / &nbsp;  05 dimensions'):'Drag to rotate &nbsp; / &nbsp; ← → Change car'}</small>
        <div class="spec"><button title="Previous car" data-go="prev">${icon('left')}</button>
        <div><strong>${car.name}</strong><small>${car.type} &nbsp; / &nbsp; 0${prefs.model+1}</small></div>
        <button title="Next car" data-go="next">${icon('right')}</button></div></footer>`;
  }else if(page==='race'&&run){
    ui.innerHTML=hud(run);renderHud=instruments(run);renderHud();
  }else if(page==='pause'){
    ui.innerHTML=panel('Paused',`<nav>${primary('race','Resume drive')}${list('map','map','Multiverse map','M')}
      ${list('settings','gear','Settings','S')}${list('controls','key','Controls','H')}
      ${list('home','left','End drive','')}</nav>`);
  }else if(page==='map'){
    ui.innerHTML=panel('Multiverse map',atlas(focus,run));
  }else if(page==='controls'){
    ui.innerHTML=panel('Controls',controlLabels.map(([key,label])=>`<div class="option">${label}<kbd>${key}</kbd></div>`).join('')+
      '<p>Hold W with assist on to follow your selected route. Choose a diamond at a junction to cross dimensions and regain fuel.</p>');
  }else if(page==='settings'){
    ui.innerHTML=panel('Settings',toggle('Steering assist','assist',prefs.assist)+toggle('Cockpit camera','camera',prefs.cockpit)+
      toggle('Weather particles','weather',prefs.weather)+toggle('Vehicle audio','sound',prefs.sound)+
      `<label class="option">Ambient light<input type="range" min="45" max="135" value="${prefs.light}"></label><div class="mix"></div><p>V toggles sound while driving. Preferences are saved on this device.</p>`);
    ui.querySelector('input')!.oninput=e=>{prefs.light=Number((e.target as HTMLInputElement).value);save()};
    sliders(ui.querySelector('.mix')!,prefs,()=>{audio?.volumes(prefs,prefs.sound);save()});
  }else if(page==='end'&&run){
    ui.innerHTML=panel('Out of fuel',`<p>${timer(run.elapsed)} survived · ${(run.distance/1000).toFixed(2)} km · ${run.score} points</p>${primary('home','Main menu')}`);
  }else ui.innerHTML='<div class="crossing">Entering '+theme(focus).name+'</div>';
}
async function launch(id:Dimension,arrival?:string){
  focus=id;pageTo('loading');
  await new Promise(ok=>setTimeout(ok,180));
  try{
    run??=new Run();
    await run.start(id,arrival);
    run.d.assist=prefs.assist;
    scene.load(run.d.course,run.target.from);snap=true;
    pageTo('race');
  }catch(e){
    console.error(e);
    ui.innerHTML=panel('Could not load circuit','<p>Check WebGL 2 support and reload the preview.</p><button onclick="location.reload()">Reload</button>');
  }
}
function car(i:number){
  prefs.model=(i+models.length)%models.length;scene.select(prefs.model);save();pageTo(page);
}
function action(key:string){
  if(page==='loading')return;
  if(key==='enter'){sound();void launch(focus);return}
  if(key==='close')key=page==='pause'||page==='map'&&run?'race':page==='end'?'home':back();
  if(key==='back')key=run?'race':'home';
  if(key==='home'&&run){
    focus=run.d.course.dimension;run.d.car.engine.dispose();run=undefined;
  }
  if(key==='map'&&run)focus=run.d.course.dimension;
  if(page==='map'&&run)focus=run.d.course.dimension;
  if(key==='next'||key==='prev'){car(prefs.model+(key==='next'?1:-1));return}
  if(key==='full'){
    if(document.fullscreenElement)void document.exitFullscreen();else void document.documentElement.requestFullscreen().catch(()=>{});
    return;
  }
  if(['camera','assist','weather','sound'].includes(key)){
    if(key==='camera')stage?.reset();
    if(key==='camera')prefs.cockpit=!prefs.cockpit;
    if(key==='assist'){prefs.assist=!prefs.assist;if(run)run.d.assist=prefs.assist}
    if(key==='weather')prefs.weather=!prefs.weather;
    if(key==='sound'){prefs.sound=!prefs.sound;sound()}
    save();
    if(page==='race'){document.body.classList.toggle('cockpit',prefs.cockpit);return}
    pageTo(page);return;
  }
  pageTo(key as Page);
}
ui.onclick=e=>{
  const el=(e.target as Element).closest<HTMLElement>('[data-go],[data-start],[data-choice],[data-car],[data-region]');
  if(!el)return;
  const data=el.dataset;
  if(data.go)action(data.go);
  if(data.start){sound();void launch(data.start as Dimension)}
  if(data.car)car(+data.car);
  if(data.choice)run?.choose(+data.choice);
  if(data.region){focus=data.region as Dimension;pageTo('map')}
};
ui.onpointerdown=e=>{
  const button=(e.target as Element).closest<HTMLElement>('[data-key]');
  if(button?.dataset.key){
    button.setPointerCapture(e.pointerId);keys.add(button.dataset.key);
    button.onlostpointercapture=()=>keys.delete(button.dataset.key!);
  }
};
controls?.bind(ui);
if(controls)document.addEventListener('visibilitychange',()=>{
  stage?.reset();controls.clear();
  if(document.hidden&&page==='race')pageTo('pause');
});
const canvas=get('game');
let priorX=0;
canvas.onpointerdown=e=>{if(page==='garage'){priorX=e.clientX;canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{
  if(canvas.hasPointerCapture(e.pointerId)){orbit+=(e.clientX-priorX)*.009;priorX=e.clientX}
};
function driveCommand(code:string){
  if(code==='KeyR'){run?.d?.recover();snap=true;stage?.reset()}
  if(code==='KeyF')action('assist');
  if(code==='KeyV')action('sound');
  if(code==='KeyC')action('camera');
  if(code==='KeyL')scene.lights();
  if(/^Digit[1-4]$/.test(code))run?.choose(+code.slice(-1)-1);
}
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&page!=='home'){e.preventDefault();if(!e.repeat)action(page==='race'?'pause':'close');return}
  if(e.target instanceof HTMLInputElement||page==='loading')return;
  if(page==='race'){
    e.preventDefault();
    if(controls)controls.down(e);else keys.add(e.code);
    if(e.repeat)return;
    driveCommand(e.code);
  }
  if(e.repeat)return;
  if(page==='home'||page==='garage'){
    if(e.code==='ArrowRight')action('next');
    if(e.code==='ArrowLeft')action('prev');
    if(e.code==='Enter'&&!(e.target instanceof HTMLButtonElement))action('enter');
    if(e.code==='KeyG')action('garage');
    if(e.code==='KeyL')scene.lights();
  }
  if(page==='home'||page==='pause'){
    if(e.code==='KeyS')action('settings');
    if(e.code==='KeyH')action('controls');
  }
  if(e.code==='KeyM'&&['race','home','pause','map'].includes(page))action(page==='map'?'back':'map');
});
window.addEventListener('keyup',e=>{controls?.up(e.code);keys.delete(e.code)});
window.addEventListener('blur',()=>{if(page==='race')pageTo('pause')});
const key=(a:string,b:string)=>Number(keys.has(a)||keys.has(b));

const measure=stage&&location.search.includes('test');
function frame(now:number){
  const elapsed=Math.max(0,now-previous)/1000;
  const seconds=Math.min(.1,elapsed);previous=now;
  if(!run)scene.home (seconds,page==='garage',prefs.weather,prefs.light/100,orbit);
  else if(page==='race'){
    const input=controls?.read(driveCommand)??{gas:key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),turn:key('KeyA','ArrowLeft')-key('KeyD','ArrowRight'),slide:keys.has('Space'),boost:!!key('ShiftLeft','ShiftRight')};
    const start=measure?performance.now():0,before=run.d.tick;
    acc+=seconds;
    while(acc>=dt&&!run.transfer){
      run.step(input,input.boost);acc-=dt;
    }
    const cost=measure?performance.now()-start:0;
    const draw=stage?.present(now)??true;
    scene.drive(run.d,seconds,prefs.cockpit,run.boosting,prefs.weather,prefs.light/100,snap,draw);snap=false;
    if(measure)window.dispatchEvent(new CustomEvent('drive-frame',{detail:{
      now,start,cost,before,tick:run.d.tick,draw,input,dropped:(elapsed-seconds)*1000
    }}));
    audio?.update(run.d,run.motor,scene.camera,prefs.cockpit);
    if(draw&&now-lastHud>35){renderHud();lastHud=now}
    if(run.transfer)void launch(dimension(run.transfer),run.transfer);
    else if(!run.fuel)pageTo('end');
  }else if(page==='settings')scene.drive(run.d,0,prefs.cockpit,false,prefs.weather,prefs.light/100,true);
  requestAnimationFrame(frame);
}
if(location.search.includes('test'))Object.assign(window,{probe:()=>({
  audio:audio?.inspect(),motor:run?.motor,gpu:scene.gpu,rig:scene.rig(),speed:run?.d?.car.speed,world:run?.d?.course.dimension,elapsed:run?.elapsed,
  junctions:run?.d?.junctions,position:run?.distance,score:run?.score,crash:run?.d?.lastCrash
})});
pageTo('home');get('loading').remove();requestAnimationFrame(frame);
