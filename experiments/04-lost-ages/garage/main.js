import {instruments} from '../series/instruments.js'
import {cabin,cabinsAt} from '../series/cabin/index.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {studio} from './studio.js'
import {recording,donors} from '../series/recordings.js'
import collection from '../art/fleet/collection.json'
import extras from '../art/fleet/extra.json'
import {fleet} from './fleet.js'
import {specs} from '../series/specs.js'
import {address,art,chapters,worlds} from '../series/worlds.js'
import {canPhone,localGame,openPhone,phoneCode,phoneLink} from '../series/phone.js'
import {curtain} from '../series/loading.js'
import {closeTitle,openTitle,titleOpen} from './title.js'
import {BOARDS,boardCount,floorOf,journal,levelOf,stars,STARS} from '../series/journal.js'

const $=q=>document.querySelector(q)
const dimensions=Object.fromEntries([...collection,...extras].map(s=>[s.id,s]))
let audio,take,timer,cluster,seat
cabinsAt('/cabins/')
const glance={look:0,nod:0},idle={rpm:900,gear:0,name:'Garage'}
function silence(){
  clearInterval(timer)
  cluster?.(0,0,0);idle.rpm=900;idle.gas=0;dirty=true
  take?.stop()
  take=null
  $('#hear').setAttribute('aria-pressed','false')
  $('#hear').textContent='Listen'
}
$('#hear').onclick=async()=>{
  if(take)return silence()
  audio??=new AudioContext()
  void audio.resume()
  const playing=take=recording(audio,audio.destination,current)
  $('#hear').textContent='Stop'
  $('#hear').setAttribute('aria-pressed','true')
  await playing.pending
  if(playing!==take)return
  if(!playing.ready){silence();output.value='Recording unavailable';return}
  const start=audio.currentTime
  timer=setInterval(()=>{
    const elapsed=audio.currentTime-start
    if(elapsed>=5.5)return silence()
    const rise=Math.max(0,Math.min(1,(elapsed-.6)/2.5,(5-elapsed)/1.9))
    cluster?.(0,1000+rise*4600,0,.032);idle.rpm=1000+rise*4600;idle.gas=rise;dirty=true
    playing.update(1000+rise*4600,elapsed<3.1?rise:0)
  },32)
}
addEventListener('pagehide',silence)
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
const params=new URLSearchParams(location.search)
let metric=params.get('metric')!=='0'
try{
  if(params.has('metric'))localStorage.setItem('sp-metric',metric?'1':'0')
  else metric=localStorage.getItem('sp-metric')!=='0'
}catch{/* This visit only. */}
const renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:true})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.08
const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.015,45)
const orbit=new OrbitControls(camera,renderer.domElement)
orbit.maxPolarAngle=Math.PI*.493
orbit.enableDamping=true
orbit.enablePan=false
const shadow=studio(scene,renderer)
const loader=new GLTFLoader()
const boot=$('#boot')
let dismiss
function progress(value,stage){
  boot.style.setProperty('--amount',value)
  $('#percent').textContent=Math.round(value*100)+'%'
  $('#phase').textContent=stage
}
function reveal(){
  clearTimeout(dismiss)
  const min=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1250
  dismiss=setTimeout(()=>boot.classList.add('done'),Math.max(0,min-performance.now()))
}
const keys=Object.keys(fleet)
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const hero=id=>new URL(`../series/previews/${id}-hero.jpg`,import.meta.url).href
const tiles=keys.map(id=>{
  const b=document.createElement('button')
  b.type='button';b.dataset.car=id
  b.innerHTML='<img alt="" loading="lazy"><span></span>'
  b.querySelector('img').src=hero(id)
  b.querySelector('span').textContent=fleet[id]
  b.onclick=()=>choose(id)
  $('#strip').append(b)
  return b
})
function progressCard(){
  const book=journal(),level=levelOf(book.xp),from=floorOf(level),to=floorOf(level+1)
  $('#level').textContent='Level '+level
  $('#driverCard i').style.transform='scaleX('+((book.xp-from)/(to-from)).toFixed(3)+')'
  $('#starCount').textContent='★ '+worlds.reduce((n,w)=>n+stars(w.id,book),0)+' / '+worlds.length*STARS+'   ◆ '+worlds.reduce((n,w)=>n+boardCount(w.id,book),0)+' / '+worlds.length*BOARDS
  $('#starCount').title='Stars from speed traps and drift zones, and hidden boards found'
}
progressCard()
function sheet(id){
  const s=specs(id),list=$('#spec dl')
  list.replaceChildren()
  $('#spec .rating b').textContent=s?s.rating:'—'
  $('#facts').textContent=s?s.power+' hp  ·  '+s.mass.toLocaleString('en')+' kg  ·  '+(s.awd?'All-wheel drive':'Rear-wheel drive'):''
  if(s)for(const [name,v] of Object.entries(s.bars)){
    const dt=document.createElement('dt'),dd=document.createElement('dd'),bar=document.createElement('i')
    dt.textContent=name
    dd.setAttribute('aria-label',Math.round(v*100)+' out of 100')
    bar.style.setProperty('--v',v.toFixed(3))
    dd.append(bar);list.append(dt,dd)
  }
  for(const b of tiles){
    const on=b.dataset.car===id
    b.setAttribute('aria-current',String(on))
    if(on){
      const row=$('#strip')
      row.scrollTo({left:b.offsetLeft-(row.clientWidth-b.offsetWidth)/2,behavior:calm?'auto':'smooth'})
    }
  }
}
const select=$('select'),room=$('input'),output=$('output')
for(const [id,label] of Object.entries(fleet))select.add(new Option(label,id))
room.value=(params.get('room')||'').slice(0,16)
// Playing online waits for a later release. Build with VITE_ROOMS=1 to bring the room codes back.
if(!import.meta.env.DEV&&import.meta.env.VITE_ROOMS!=='1'){room.value='';room.hidden=$('#join').hidden=true}
let car,width,length,height,current,version=0,mode='orbit',lights=false,dirty=true
function frame(view){
  if(!car)return
  mode=view
  document.body.dataset.view=view
  camera.fov=view==='driver'?Math.max(59,Math.min(90,2*Math.atan(1.2/camera.aspect)*180/Math.PI)):37
  camera.updateProjectionMatrix()
  orbit.minAzimuthAngle=-Infinity;orbit.maxAzimuthAngle=Infinity
  orbit.minPolarAngle=0
  for(const id of ['orbit','wheel','cabin','driver'])$('#'+id).setAttribute('aria-pressed',String(id===view))
  // The walls stand nine metres out. Never look at the car through them.
  orbit.maxDistance=8.5
  orbit.minDistance=.28
  orbit.maxPolarAngle=Math.PI*.495
  for(const child of car.children)child.visible=view!=='cabin'||child.name==='Cockpit'
  orbit.enabled=view!=='driver'
  if(view!=='driver')seat?.show(false)
  if(view==='driver'){
    glance.look=glance.nod=0
    seat.load().then(()=>{if(mode==='driver'){seat.show(true);dirty=true}})
  }else if(view==='cabin'){
    camera.position.set(.86,height*1.4,1.46)
    orbit.target.set(0,height*.43,-.12)
  }else if(view==='wheel'){
    const w=car.getObjectByName('WheelFL').getWorldPosition(new T.Vector3())
    orbit.target.copy(w)
    camera.position.copy(w).add(new T.Vector3(-1.67,.22,-.46).multiplyScalar(w.y/.35))
  }else{
    const distance=Math.max(length*.84/camera.aspect,1.93)*1.98
    // A tall window needs a wider lens once the room allows no more distance.
    const reach=Math.min(7.6,Math.max(distance,length*1.34))
    if(distance>reach){
      camera.fov=2*Math.atan(Math.tan(37*Math.PI/360)*distance/reach)*180/Math.PI
      camera.updateProjectionMatrix()
    }
    camera.position.set(-.684,.264,-.73).normalize().multiplyScalar(reach)
    camera.position.y+=height*.43
    orbit.target.set(0,height*.25,0)
  }
  if(view!=='driver')orbit.update()
  place()
  dirty=true
}
// Leave room for the figures beside the car on wide screens.
function place(){
  if(mode==='orbit'&&camera.aspect>1.25)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.105,innerHeight*.055,innerWidth,innerHeight)
  else camera.clearViewOffset()
}
let sweep=0,touched=0
const goal=new T.Vector3(),turn=new T.Spherical()
function enter(){
  if(calm)return
  goal.copy(camera.position).sub(orbit.target)
  sweep=1
}
orbit.addEventListener('start',()=>{sweep=0;touched=performance.now()})
function glide(dt){
  if(sweep>0){
    sweep=Math.max(0,sweep-dt/1.15)
    const e=sweep**3
    turn.setFromVector3(goal)
    turn.theta+=.85*e;turn.radius=Math.min(8.5,turn.radius*(1+.32*e));turn.phi-=.16*e
    camera.position.setFromSpherical(turn).add(orbit.target)
    dirty=true
    if(!sweep)touched=performance.now()
  }
  // A slow turntable once nobody is touching the car.
  orbit.autoRotate=!calm&&!sweep&&mode==='orbit'&&performance.now()-touched>4500&&!document.querySelector('dialog[open]')
  orbit.autoRotateSpeed=.55
}
function illuminate(){
  if(!car)return
  car.traverse(o=>{
    if(o.material?.name==='Head')o.material.emissiveIntensity=lights?6:.03
    if(o.material?.name==='Tail')o.material.emissiveIntensity=lights?5:.24
  })
  $('#light').setAttribute('aria-pressed',String(lights))
  dirty=true
}
function dispose(root){
  const trash=new Set()
  root.traverse(o=>{
    if(!o.isMesh)return
    trash.add(o.geometry)
    for(const m of [o.material].flat()){
      trash.add(m)
      for(const tex of Object.values(m))if(tex?.isTexture)trash.add(tex)
    }
  })
  for(const item of trash)item.dispose()
  root.removeFromParent()
}
async function choose(id){
  silence()
  $('#listen').hidden=true
  $('#driver').disabled=true
  const ticket=++version
  select.value=id
  $('#spec h1').textContent=fleet[id]
  sheet(id)
  $('#index').textContent=[keys.indexOf(id)+1,keys.length].map(x=>String(x).padStart(2,'0')).join('  /  ')
  output.value=''
  $('#loading').hidden=false
  $('#label').textContent='Bringing in the '+fleet[id]
  const bar=$('progress')
  bar.hidden=false;bar.value=0
  $('#solo').disabled=$('#join').disabled=true
  try{
    const {scene:next}=await loader.loadAsync('/'+id+'.glb',e=>{
      if(ticket===version&&e.total){
        bar.value=.9*e.loaded/e.total
        progress(bar.value,e.loaded===e.total?'Lighting the garage':'Opening the garage')
      }
    })
    if(ticket!==version){dispose(next);return}
    if(car){seat?.dispose();dispose(car)}
    car=next
    seat=cabin(car,id,'garage')
    cluster=instruments(car,id)
    cluster?.(0,0,0)
    scene.add(car)
    current=id
    $('#driver').disabled=!seat
    if(donors[id]){
      $('#listen').hidden=false
      $('#credit').textContent=(id==='aventador'||id==='daytona'?'Recording · ':'Proxy · ')+donors[id][0]
    }
    const bounds=new T.Box3().setFromObject(car).getSize(new T.Vector3())
    width=bounds.x;height=bounds.y;length=bounds.z
    shadow.scale.set(width*1.48,length*1.32,1)
    $('#cabin').disabled=!car.getObjectByName('Cockpit')
    $('#wheel').disabled=!car.getObjectByName('WheelFL')
    car.traverse(o=>{if(o.material?.map)o.material.map.anisotropy=4})
    frame('orbit')
    enter()
    illuminate()
    renderer.render(scene,camera)
    bar.value=1
    document.body.dataset.vehicle=id
    $('#solo').disabled=$('#join').disabled=false
    $('#loading').hidden=true
    progress(1,'Ready')
    reveal()
    try{localStorage.setItem('sp-selection',id)}catch{}
  }catch(error){
    if(ticket!==version)return
    $('#boot').classList.add('done')
    console.error(error)
    $('#label').textContent='Vehicle unavailable. Select another car.'
    bar.hidden=true
  }
}
function step(n){choose(keys[(select.selectedIndex+n+keys.length)%keys.length])}
$('#next').onclick=()=>step(1)
$('#back').onclick=()=>step(-1)
select.onchange=()=>choose(select.value)
for(const id of ['orbit','wheel','cabin','driver'])$('#'+id).onclick=()=>frame(id)
$('#light').onclick=()=>{lights=!lights;illuminate()}
addEventListener('keydown',e=>{
  if(titleOpen()||e.target.matches('select,input')||map.open||document.getElementById('sp-phone'))return
  if(e.key==='Enter'&&!e.target.matches('button,a'))return travel()
  if(e.key==='Escape')return goHome()
  if(e.key==='ArrowRight')step(1)
  if(e.key==='ArrowLeft')step(-1)
})
let leaving=false
function drive(code,world,story=0){
  // From the opening screen a drive can start before the garage has finished loading.
  if(leaving||!titleOpen()&&(!car||current!==select.value))return
  leaving=true
  world??='alpine'
  clearTimeout(dismiss)
  silence()
  if(map.open)map.close()
  curtain(world,select.value,story)
  closeTitle()
  const url=address(world,select.value,code,import.meta.env,metric,phoneCode())
  if(story)url.searchParams.set('story',story)
  requestAnimationFrame(()=>requestAnimationFrame(()=>location.assign(url)))
}
// A published game has no other kind of room, so its codes are always online ones.
const roomCode=()=>{const c=room.value.trim().toUpperCase();return !c||localGame||c.startsWith('NET-')?c:('NET-'+c).slice(0,16)}
const map=$('#worlds'),deck=$('#cards')
const cards=worlds.map((world,i)=>{
  const b=document.createElement('button')
  b.type='button';b.dataset.world=world.id
  b.innerHTML='<img alt=""><small></small><strong></strong><span></span><em></em>'
  b.querySelector('img').src=art(world.id)
  b.querySelector('small').textContent=i+1
  b.querySelector('strong').textContent=world.name
  b.querySelector('span').textContent=world.line
  b.onclick=()=>drive(roomCode(),world.id)
  deck.append(b)
  return b
})
function travel(){
  if(map.open||!titleOpen()&&(!car||current!==select.value))return
  const book=journal()
  map.querySelector('.top p').textContent='Driving the '+fleet[select.value]+(room.value.trim()?' in room '+roomCode():'')
  cards.forEach((b,i)=>{
    const id=worlds[i].id,n=stars(id,book)
    b.querySelector('em').textContent=('★ '+n+' / '+STARS+' stars').replaceAll(' ','\u00a0')+'  '+('◆ '+boardCount(id,book)+' / '+BOARDS+' boards').replaceAll(' ','\u00a0')
  })
  map.showModal()
  ;cards[0].focus()
}
$('#solo').onclick=travel
$('#phone').hidden=!canPhone
$('#phone').onclick=openPhone
addEventListener('sp-phone',()=>{
  $('#phone').setAttribute('aria-pressed',String(phoneLink().phone))
  $('#phone span').textContent=phoneLink().phone?'Phone connected':'Phone'
})
$('#tour').onclick=()=>drive(roomCode(),'alpine')
$('#closeWorlds').onclick=()=>map.close()
map.addEventListener('keydown',e=>{
  const live=cards.filter(b=>!b.disabled),i=live.indexOf(document.activeElement)
  const by={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key]
  if(!by||!live.length)return
  e.preventDefault()
  live[(Math.max(0,i)+by+live.length)%live.length].focus()
})
// Only NET- rooms leave this computer, so say which kind is being typed.
room.oninput=()=>{
  const code=room.value.trim()
  output.value=!code?'':!localGame||/^NET-/i.test(code)?'Online room: friends join with the same code.':'This computer only. Start the code with NET- to play online.'
}
$('form').onsubmit=e=>{
  e.preventDefault()
  const code=roomCode()
  if(!code){room.focus();output.value='Enter a shared room code.';return}
  drive(code)
}
function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2400000/innerWidth/innerHeight)))
  renderer.setSize(innerWidth,innerHeight,false)
  frame(mode)
  if(current)sheet(current)
  dirty=true
}
addEventListener('resize',resize)
resize()
orbit.addEventListener('change',()=>dirty=true)
// In the seat a drag turns the head, not the car.
$('canvas').addEventListener('pointermove',e=>{
  if(mode!=='driver'||!e.buttons)return
  glance.look=Math.max(-1.5,Math.min(1.5,glance.look+e.movementX*.0028))
  glance.nod=Math.max(-.75,Math.min(.5,glance.nod+e.movementY*.0022))
})
let before=0
renderer.setAnimationLoop(now=>{
  const dt=Math.min(.05,(now-before)/1000);before=now
  glide(dt)
  if(mode==='driver'){
    if(!seat?.ready)return
    seat.update({...idle,dt,rpm:idle.rpm+Math.sin(now*.004)*9});seat.seat(camera,{...glance,dt})
    dirty=true
  }else orbit.update(dt)
  if(!dirty)return
  dirty=false
  renderer.render(scene,camera)
})
let preferred=params.get('vehicle')
try{preferred||=localStorage.getItem('sp-selection')}catch{}
const first=Object.hasOwn(fleet,preferred)?preferred:'carbon'
choose(first).then(()=>{if(params.has('worlds')&&current)travel()})
// Players coming back from a world go straight to the garage.
// How far the story has come. A world with an address of its own sends it along.
let chapter=Number(params.get('chapter'))||0
try{const was=JSON.parse(localStorage.getItem('drift-delirium/story'));if(chapter>(was?.chapter||0))localStorage.setItem('drift-delirium/story',JSON.stringify({...was,chapter}));chapter=Math.max(chapter,was?.chapter||0)}catch{}
const home=car=>openTitle({car:fleet[car],next:Math.min(chapter+1,chapters.length),story:n=>drive('',chapters[n-1].world,n),tour:()=>drive(roomCode(),'alpine'),world:travel})
if(params.has('home')||!['vehicle','worlds','garage'].some(p=>params.has(p)))home(first)
// Leaving a world lands here once. Loading the page again should not depend on how you came.
if(params.has('home')){for(const p of ['home','vehicle','chapter'])params.delete(p);history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:''))}
// The car on show here is the one that Story, the tour and every world start with.
function goHome(){
  if(titleOpen()||leaving)return
  silence()
  home(select.value)
}
$('#home').onclick=goHome

addEventListener('pageshow',event=>{if(event.persisted){leaving=false;document.getElementById('sp-loading')?.remove();$('#boot').classList.add('done');progressCard()}})
