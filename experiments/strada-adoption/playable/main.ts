import {graphics} from './pass/scene'
import {views} from './pass/camera'
import {distanceIn,speedIn} from './pass/power'
import {mismatch} from './pass/compare'
import {portal} from '../../presentation-prototype/session'
import {sliders} from '../../presentation-prototype/audio/controls'
import {levels} from '../../presentation-prototype/audio/mixer'
import {dt} from '../../jolt-vehicle-integration/vehicle'
import {Controls} from '../input'
import {FramePacer} from '../pacing'
import {Sound,type Backend} from './audio/audio'
import {Session,sections,maxTicks,validate,type Section,type Mode,type Clip,type RecordRun} from './session'

const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const button=(id:string)=>el<HTMLButtonElement>(id)
const select=(id:string)=>el<HTMLSelectElement>(id)
const panel=el<HTMLDialogElement>('panel'),map=el<HTMLDialogElement>('map')
const section=select('section'),backend=select('backend'),source=select('source')
const query=new URLSearchParams(location.search),test=query.has('test')
const limit=query.get('limit')==='30'?30:query.get('limit')==='60'?60:0
const controls=new Controls(),pacer=new FramePacer(),canvas=document.querySelector('canvas')!
const scene=graphics(canvas,query.has('native'))
const imperial=()=>select('units').value==='mph'
const speedLabel=()=>imperial()?'mph':'km/h'
const distanceLabel=()=>imperial()?'ft':'m'
const distance=(metres:number,precision=0)=>distanceIn(metres,imperial()).toFixed(precision)+' '+distanceLabel()
const cams=scene.cameras
views.forEach((view,i)=>select('view').add(new Option(view,String(i))))
select('view').onchange=()=>{cams.index=Number(select('view').value)}
const saved:Partial<Record<Mode,RecordRun>>={}
const volume={...levels}
let mode:Mode='A',state:'menu'|'loading'|'running'|'paused'|'finished'='menu'
let session:Session,sound=new Sound(),loaded:Clip|undefined,replay:Clip|undefined
let last=0,acc=0,snap=true,recover=false,choice=-1,assist=false,muted=false
let readyAt=0,initMs=0,soundMs=0,vehicle=false
const frames:number[][]=[]
const labels={A:'Baseline',B:'Progressive'}
for(const [value,label] of Object.entries(sections))section.add(new Option(label,value))
function pick(id:Mode){
  mode=id
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===id)))
}
for(const id of ['A','B'] as const){
  document.querySelector<HTMLButtonElement>('[data-mode="'+id+'"]')!.onclick=()=>pick(id)
  button('again'+id).onclick=()=>start(id)
}
function refresh(){
  const prev=source.value
  source.options.length=2
  for(const id of ['A','B'] as const)if(saved[id]?.section===section.value)source.add(new Option('Replay recorded '+id,id))
  if(loaded?.section===section.value)source.add(new Option('Replay imported trace','file'))
  source.value=prev
  if(!source.value)source.value='live'
  button('results').disabled=![saved.A,saved.B].some(a=>a?.section===section.value)
  el('note').textContent=section.value==='pass'?(imperial()?'2.42 mi':'3.9 km')+' · Hold W to drive with turn and brake assist. F for manual.':
    section.value==='runway'?'Level speed trial · Controlled replay brakes after '+distance(5300)+'.':
    section.value==='wet'?'Wet request · A has no grip reduction. B applies it in the bend.':
    source.value==='live'?'Drive freely. Pause to save, replay or compare.':'Fixed 120 Hz inputs · Steering and pedals locked during replay.'
}
section.onchange=source.onchange=refresh
select('units').onchange=refresh
const file=el<HTMLInputElement>('file')
button('import').onclick=()=>file.click()
file.onchange=async()=>{
  try{
    const f=file.files?.[0]
    if(!f)return
    if(f.size>16e6)throw Error('File too large')
    loaded=validate(JSON.parse(await f.text()))
    section.value=loaded.section;refresh();source.value='file';refresh()
  }catch{el('note').textContent='Choose a valid Handling Lab JSON trace under 16 MB.'}
  finally{file.value=''}
}
function download(r:RecordRun){
  const display={speedUnit:speedLabel(),distanceUnit:distanceLabel(),peak:speedIn(r.summary.peakKmh/3.6,imperial()),
    rmsOffset:distanceIn(r.summary.rms,imperial()),lastBraking:distanceIn(r.summary.brakeM,imperial())}
  const url=URL.createObjectURL(new Blob([JSON.stringify({...r,display})],{type:'application/json'}))
  const a=document.createElement('a')
  a.download='handling-'+r.section+'-'+r.mode+'.json';a.href=url;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function summary(reason:string){
  refresh()
  const a=saved.A,b=saved.B
  el('reason').textContent=reason+' · '+sections[section.value as Section]
  const rows={ticks:'Ticks',peakKmh:'Peak '+speedLabel(),rms:'RMS offset · '+distanceLabel(),peakYaw:'Peak yaw · rad/s',
    peakSlip:'Peak slip · °',brakeM:'Last braking · '+distanceLabel(),recoveries:'Recoveries',tickUs:'Mean tick · µs'}
  let html='<table><tr><th>Measure</th><th>A</th><th>B</th></tr>'
  for(const [k,name] of Object.entries(rows)){
    const value=(r?:RecordRun)=>{
      if(!r)return '—'
      const n=r.summary[k as keyof typeof rows]
      return (k==='peakKmh'?speedIn(n/3.6,imperial()):k==='brakeM'||k==='rms'?distanceIn(n,imperial()):n)
        .toFixed(['ticks','recoveries'].includes(k)?0:3)
    }
    html+='<tr><td>'+name+'</td><td>'+value(a)+'</td><td>'+value(b)+'</td></tr>'
  }
  el('table').innerHTML=html+'<tr><td>Trace JSON</td>'+[a,b].map(r=>'<td>'+(r?'<button class="link" id="save'+r.mode+'">Export '+r.mode+'</button>':'—')+'</td>').join('')+'</tr></table>'
  for(const r of [a,b])if(r)button('save'+r.mode).onclick=()=>download(r)
  const reasons=a&&b?mismatch(a,b):[]
  el('match').className=reasons.length?'invalid':''
  el('match').textContent=reasons.length?'NOT COMPARABLE · Different '+reasons.join(', ')+'. Replay one trace with the same settings.':
    a&&b?'Matched · Same setup, inputs, ticks and audio.':'Choose Setup → Driver to replay a recording with the other configuration.'
  button('resume').hidden=state!=='paused'
  panel.showModal()
}
button('results').onclick=()=>summary('SAVED')
function resetClock(){cams.clear();acc=0;last=0;snap=true;pacer.reset();controls.clear();choice=-1;recover=false}
function pause(done=false,show=true){
  if(state!=='running')return
  state=done?'finished':'paused'
  controls.clear();sound.pause()
  if(session.d.tick)saved[mode]=session.save(sound.mode)
  if(show)summary(done?'FINISH':'PAUSED')
}
function resume(){
  if(state!=='paused')return
  panel.close();resetClock();state='running';sound.resume()
}
function dispose(){
  sound.close()
  session?.d?.car.engine.dispose()
}
function home(){
  panel.close()
  if(state==='menu')return
  dispose();state='menu';el('setup').hidden=false;el('race').hidden=true;refresh()
  resetClock()
}
async function start(id:Mode){
  if(state==='loading'||state==='running')return
  const began=performance.now()
  const wasMenu=state==='menu'
  if(wasMenu)replay=source.value==='file'?loaded:saved[source.value as Mode]
  else dispose()
  pick(id);panel.close();state='loading';button('start').disabled=true
  el('note').textContent='Preparing test section…'
  frames.length=0
  sound=new Sound();sound.volumes=volume;sound.muted=muted
  const audio=sound.start(backend.value as Backend).then(()=>{soundMs=performance.now()-began})
  try{
    session=new Session(id,section.value as Section)
    await session.init()
    const road=session.f.road
    scene.load(road,portal(road.dimension).from,session.alpine)
    el('touch').querySelector<HTMLButtonElement>('[data-key="ShiftLeft"]')!.hidden=!!session.alpine
    if(scene.rig()?.lit===false)scene.lights()
    resetClock()
    // Compile and upload the selected view before starting the simulation clock.
    scene.drive(session.d,0,session.section==='wet',1,true,true)
    await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    await audio
    assist=session.f.assist;resetClock()
    el('setup').hidden=true;el('race').hidden=false
    el('badge').textContent=id;el('config').textContent=labels[id]
    el('route').textContent=sections[session.section]
    state='running';initMs=performance.now()-began
    if(document.hidden)pause()
  }catch(e){
    home();el('note').textContent=String(e)
  }finally{button('start').disabled=false}
}
button('start').onclick=()=>start(mode)
button('resume').onclick=resume;button('home').onclick=home
button('pause').onclick=()=>pause()
panel.oncancel=e=>{e.preventDefault();if(state==='paused')resume();else home()}
sliders(el('sliders'),volume,()=>sound.apply())
for(const [cls,id] of [['mix','mixer'],['help','keys']]){
  document.querySelectorAll<HTMLButtonElement>('.'+cls).forEach(b=>b.onclick=()=>el<HTMLDialogElement>(id).showModal())
}
document.querySelectorAll<HTMLButtonElement>('.close').forEach(b=>b.onclick=()=>b.closest('dialog')!.close())
function routeMap(){
  const d=session.d,lines=d.course.lanes.flatMap(l=>l.lines)
  const xs=lines.map(l=>l.a.x),zs=lines.map(l=>l.a.z)
  const x=Math.min(...xs),z=Math.min(...zs),s=Math.min(320/(Math.max(...xs)-x),200/(Math.max(...zs)-z))
  const pos=(p:{x:number,z:number})=>[20+(p.x-x)*s,220-(p.z-z)*s]
  const [cx,cy]=pos(d.car.pose.p)
  map.querySelector('svg')!.innerHTML=d.course.lanes.map(l=>'<polyline stroke="'+(l===d.lane?'#d2ff41':'#7791aa')+'" stroke-width="3" fill="none" points="'+l.lines.map(a=>pos(a.a).join(',')).join(' ')+'"/>').join('')+'<circle fill="white" cx="'+cx+'" cy="'+cy+'" r="6"/>'
  map.querySelector('p')!.textContent=sections[session.section]+' · '+distance(d.remaining)+' remaining on this edge'
  pause(false,false);map.showModal()
}
map.onclose=resume
function command(code:string){
  if(code==='KeyC'){cams.index=(cams.index+1)%views.length;select('view').value=String(cams.index);pacer.reset()}
  if(['KeyQ','KeyE','KeyB'].includes(code))cams.held.add(code)
  if(code==='KeyL')scene.lights()
  if(code==='KeyV'){muted=!muted;sound.muted=muted;sound.apply()}
  if(source.value!=='live')return
  if(code==='KeyF')assist=!assist
  if(code==='KeyR')recover=true
  if(/^Digit[1-4]$/.test(code))choice=Number(code.slice(-1))-1
}
controls.bind(el('touch'))
window.onkeydown=e=>{
  if(e.code==='KeyM'&&map.open){if(!e.repeat)map.close();return}
  if(state!=='running')return
  e.preventDefault()
  if(!e.repeat){
    if(e.code==='Escape')return pause()
    if(e.code==='KeyM')return routeMap()
    command(e.code)
  }
  controls.down(e)
}
window.onkeyup=e=>{controls.up(e.code);cams.held.delete(e.code)}
button('cycle').onclick=()=>command('KeyC')
window.onblur=()=>pause()
document.onvisibilitychange=()=>{if(document.hidden)pause()}
window.addEventListener('pagehide',()=>{if(state!=='menu')dispose()})

function hud(){
  const d=session.d,a=d.car,m=session.run.motor,r=session.rows.at(-1)
  el('clock').textContent=(d.tick*dt).toFixed(2)+' s'
  el('speed').querySelector('strong')!.textContent=String(Math.round(speedIn(a.speed,imperial())))
  el('unit').textContent=speedLabel()
  el('cycle').textContent=views[cams.index]+' · C'
  el('speed').querySelector('em')!.textContent=m.gear<0?'R':String(m.gear||'N')
  const exits=d.options.map((o,i)=>(d.selected===i?'● ':'')+(i+1)+' '+o.lane.road.to.split('/').pop()).join('  ')
  el('status').textContent=[source.value==='live'?'LIVE':'REPLAY',d.assist?'ASSIST':'MANUAL',
    muted?'MUTED':sound.mode.toUpperCase()+(sound.error?' FALLBACK':''),
    'name' in d.lane?d.lane.name+' · '+distance(d.remaining):session.f.graph?distance(d.remaining)+' · '+exits:''].filter(Boolean).join('  /  ')
  if(r)el('metrics').textContent=[
    'RPM   '+session.run.rpm,'STEER   '+r[1].toFixed(3)+' rad','YAW   '+r[2].toFixed(2)+' rad/s',
    'OFFSET   '+distance(r[3],2),'SLIP   '+(Math.abs(a.speed)<.1?0:r[4]).toFixed(1)+'°','LATERAL   '+(r[5]/9.81).toFixed(2)+' g',
    'BRAKE   '+distance(r[6],1),'CONTACT   '+r[7]+'/4'
  ].join('\n')
}
function frame(now:number){
  requestAnimationFrame(frame)
  const begin=performance.now()
  if(state==='menu'){scene.home(.016,false,false,1,0);return}
  if(state!=='running')return
  const elapsed=last?(now-last)/1000:0;last=now
  if(elapsed>2){pause();return}
  acc+=elapsed
  const live=controls.read(command)
  const d=session.d
  let finish=false
  while(acc>=dt&&!finish){
    const input=replay?.inputs[d.tick]??(source.value==='preset'?session.preset():{...live,assist,recover,choice})
    session.tick(input);acc-=dt;recover=false;choice=-1
    if(input.recover)snap=true
    finish=session.finished|| (replay?d.tick>=replay.inputs.length:
      source.value==='preset'?d.tick>=session.f.ticks||
        (session.section==='runway'&&d.distance>5300&&d.car.speed<=.3)||
        (['flat','up','down'].includes(session.section)&&d.tick>480&&d.car.speed<=.3):
        d.tick>=maxTicks||(!session.f.graph&&(d.s>170||d.s<4)))
  }
  const draw=pacer.present(now,limit)||finish
  scene.drive(d,elapsed,session.section==='wet',1,snap,draw)
  snap=false
  const before=performance.now()
  if(sound.mode!=='off')sound.update(d,session.run.motor,scene.camera,cams.index===4&&!cams.look.rear)
  session.run.motor.clearEvents()
  const audio=performance.now()-before
  if(draw)hud()
  if(test&&frames.length<24000)frames.push([now,d.tick,performance.now()-begin,audio,Number(draw)])
  if(finish)pause(true)
}
if(test)Object.assign(window,{
  probe:()=>({camera:scene.inspect(),state,mode,vehicle,readyAt,initMs,soundMs,gpu:scene.gpu,tick:session?.d?.tick,audio:sound.inspect()}),
  readRun:()=>({frames,run:session.save(sound.mode)}),Session
})
vehicle=await scene.prepare()
scene.select(vehicle?3:0)
if(!vehicle)el('vehicle').textContent='Fallback coupe'
el('gpu').textContent='SEED 2048   /   '+(query.has('native')?'NATIVE':'720P CAP')+'   /   WEBGL 2'
readyAt=performance.now()
refresh();button('start').disabled=false;button('start').textContent='Start run   →'
requestAnimationFrame(frame)
