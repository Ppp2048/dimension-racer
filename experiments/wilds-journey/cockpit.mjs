// The composer runs after the collaborator's original scene and HUD patches.
export function cockpit(patch){
  patch('scene.ts',
    ["import {porsche}", "import {forestCar,frameCar} from '../fleet'\nimport {wild} from '../region'\nimport {porsche}"],
    ["detailed=await porsche();","detailed=wild?await forestCar():await porsche();"],
    ["if(o instanceof T.Mesh&&o.material.name==='Thermal glazing')","if(o instanceof T.Mesh&&/^(Thermal glazing|Glass|Obsidian glass|Lens)$/.test(o.material.name))"],
    ["      console.warn('Porsche", "      if(wild)throw error\n      console.warn('Porsche"],
    ["    car.update(a,seconds)", "    car.update(a,seconds)\n    if(wild){frameCar(camera,car.root,seconds,cameras.index,cameras.look.enabled);shade.visible=false}"])
  patch('main.ts',
    ["if(wild){\n document.title", `if(wild){
 document.body.classList.add('wild')
 document.body.dataset.vehicle=model
 el('vehicle').textContent=names[model]
 document.title`],
    ["function routeMap(){",`function routeMap(){
  if(wild){
    overview(session.d,!imperial())
    pause(false,false)
    map.showModal()
    return
  }`],
    ["    await audio", "    dashboard?.(session.d,!imperial(),900,1)\n    await audio"],
    ["    session=new Session","    inherit(undefined,0)\n    session=new Session"],
    ["      el('badge').textContent='05'",`      inherit(data.lens,cams.index)
      dashboard?.(session.d,data.metric,data.rpm??900,data.gear??1)
      el('badge').textContent='05'`],
    ["  el('clock').textContent=",`  if(dashboard){
    dashboard(d,!imperial(),session.run.rpm,m.gear)
    el('muteDrive').setAttribute('aria-pressed',String(muted))
    return
  }
  el('clock').textContent=`],
    ["vehicle=await scene.prepare()",`import {inherit,names,model} from '../fleet'
import {instruments,overview} from '../instruments.js'
import '../instruments.css'
let dashboard:ReturnType<typeof instruments>|undefined
if(wild){
  const control=(id:string,label:string,icon:string)=>{
    const b=button(id)
    b.setAttribute('aria-label',label);b.title=label
    b.innerHTML='<svg viewBox="0 0 24 24">'+icon+'</svg>'
  }
  control('pause','Pause (Esc)','<path stroke-width="3.5" d="M8 4v16m8-16v16"/>')
  control('cycle','Camera (C)','<path d="M2 7h5l2-3h6l2 3h5v13H2Z"/><circle cx="12" cy="13" r="4"/>')
  control('muteDrive','Mute (V)','<path d="M3 9h4l5-4v14l-5-4H3z"/><path class="waves" d="M16 8q4 4 0 8m3-11q7 7 0 14"/><path class="silence" d="m16 9 6 6m0-6-6 6"/>')
  button('muteDrive').onclick=()=>command('KeyV')
  el('radar').onclick=routeMap
  el('radar').onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();routeMap()}}
  const drift=button('drift')
  drift.onpointerdown=e=>{e.stopPropagation();drift.setPointerCapture(e.pointerId);controls.down(new KeyboardEvent('keydown',{code:'Space'}))}
  drift.onlostpointercapture=()=>controls.up('Space')
  await document.fonts.load('600 28px Barlow')
  dashboard=instruments()
}
vehicle=await scene.prepare()`])
  patch('index.html',
    ['<h2>Route map</h2>', '<h2>Route map</h2><canvas id="survey" width="960" height="520" aria-label="Course and current position"></canvas>'],
    ['<div id="bar"><div>', '<div id="bar"><div class="navBlock">'],
    ['<div id="route"></div>',`<div id="route"></div><div class="target"><svg viewBox="0 0 24 24"><path d="M3 12 12 3 21 12 12 21Z"/><circle cx="12" cy="12" r="2"/></svg><span id="waypoint"></span><span id="remaining"></span></div>`],
    ['<button id="cycle">','<button id="muteDrive"></button><button id="cycle">'],
    [/<div id="speed">.*?<\/div>/,`<svg id="courseArrow" viewBox="0 0 48 48"><path fill="currentColor" d="M24 3L43 39L24 29 5 39Z"/></svg>
<canvas id="radar" role="button" tabindex="0" width="480" height="480" aria-label="Open route map"></canvas>
<div id="cluster"><canvas id="dial" width="520" height="520" aria-label="Engine RPM"></canvas>
<div id="speed"><em>N</em><strong>0</strong><span id="unit">km/h</span></div><span id="driveType"></span></div>`],
    ['<button data-key="KeyS">','<button id="drift" data-key="Space">Drift</button><button data-key="KeyS">'])
}
