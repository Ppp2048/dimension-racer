import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {studio} from './studio.js'
import {recording,donors} from '../series/recordings.js'
import collection from '../art/fleet/collection.json'
import extras from '../art/fleet/extra.json'
import {fleet} from './fleet.js'

const $=q=>document.querySelector(q)
const dimensions=Object.fromEntries([...collection,...extras].map(s=>[s.id,s]))
let audio,take,timer
function silence(){
  clearInterval(timer)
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
    playing.update(1000+rise*4600,elapsed<3.1?rise:0)
  },32)
}
addEventListener('pagehide',silence)
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
const params=new URLSearchParams(location.search)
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
const select=$('select'),room=$('input'),output=$('output')
for(const [id,label] of Object.entries(fleet))select.add(new Option(label,id))
room.value=(params.get('room')||'').slice(0,16)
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
  orbit.maxDistance=9+length
  orbit.minDistance=.28
  orbit.maxPolarAngle=Math.PI*.495
  for(const child of car.children)child.visible=!['cabin','driver'].includes(view)||child.name==='Cockpit'
  if(view==='driver'){
    const pod=car.getObjectByName('Cockpit')
    const {seat,dash}=dimensions[current]
    const classic=current==='fastback'
    camera.position.copy(pod.localToWorld(new T.Vector3(-.304,classic?.983:.929,seat+.03)))
    orbit.target.copy(pod.localToWorld(new T.Vector3(-.218,classic?.65:.59,dash)))
    orbit.minAzimuthAngle=-.4;orbit.maxAzimuthAngle=.36
    orbit.minPolarAngle=.88;orbit.maxPolarAngle=1.5
    const dist=camera.position.distanceTo(orbit.target)
    orbit.minDistance=dist*.79;orbit.maxDistance=dist*1.08
  }else if(view==='cabin'){
    camera.position.set(.86,height*1.4,1.46)
    orbit.target.set(0,height*.43,-.12)
  }else if(view==='wheel'){
    const w=car.getObjectByName('WheelFL').getWorldPosition(new T.Vector3())
    orbit.target.copy(w)
    camera.position.copy(w).add(new T.Vector3(-1.67,.22,-.46).multiplyScalar(w.y/.35))
  }else{
    const distance=Math.max(length*.84/camera.aspect,1.93)*1.98
    camera.position.set(-.684,.264,-.73).normalize().multiplyScalar(Math.max(distance,length*1.34))
    camera.position.y+=height*.43
    orbit.target.set(0,height*.25,0)
  }
  orbit.update()
  dirty=true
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
  $('h1').textContent=fleet[id]
  $('#index').textContent=[keys.indexOf(id)+1,keys.length].map(x=>String(x).padStart(2,'0')).join('  /  ')
  output.value=''
  $('#loading').hidden=false
  $('#label').textContent='PREPARING '+fleet[id].toUpperCase()
  const bar=$('progress')
  bar.hidden=false;bar.value=0
  $('#solo').disabled=$('#join').disabled=true
  try{
    const {scene:next}=await loader.loadAsync('/'+id+'.glb',e=>{
      if(ticket===version&&e.total){
        bar.value=.9*e.loaded/e.total
        progress(bar.value,e.loaded===e.total?'PREPARING SHOWROOM':'LOADING VEHICLE')
      }
    })
    if(ticket!==version){dispose(next);return}
    if(car)dispose(car)
    car=next
    scene.add(car)
    current=id
    $('#driver').disabled=!dimensions[id]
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
    illuminate()
    renderer.render(scene,camera)
    bar.value=1
    document.body.dataset.vehicle=id
    $('#solo').disabled=$('#join').disabled=false
    $('#loading').hidden=true
    progress(1,'GARAGE READY')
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
  if(e.target.matches('select,input'))return
  if(e.key==='ArrowRight')step(1)
  if(e.key==='ArrowLeft')step(-1)
})
function drive(code){
  if(!car||current!==select.value)return
  const port=keys.indexOf(current)<8?'5198':'5196'
  const target=port==='5198'?import.meta.env.VITE_ALPINE_URL:import.meta.env.VITE_LOST_AGES_URL
  const url=new URL(target||'http://127.0.0.1:'+port,location.href)
  url.searchParams.set('vehicle',current)
  if(code)url.searchParams.set('room',code)
  clearTimeout(dismiss)
  silence()
  progress(1,'ENTERING '+(port==='5198'?'ALPINE PASS':'LOST AGES'))
  boot.classList.remove('done')
  requestAnimationFrame(()=>requestAnimationFrame(()=>location.assign(url)))
}
$('#solo').onclick=()=>drive()
$('form').onsubmit=e=>{
  e.preventDefault()
  const code=room.value.trim().toUpperCase()
  if(!code){room.focus();output.value='Enter a shared room code.';return}
  drive(code)
}
function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2400000/innerWidth/innerHeight)))
  renderer.setSize(innerWidth,innerHeight,false)
  frame(mode)
  dirty=true
}
addEventListener('resize',resize)
resize()
orbit.addEventListener('change',()=>dirty=true)
renderer.setAnimationLoop(()=>{
  orbit.update()
  if(!dirty)return
  dirty=false
  renderer.render(scene,camera)
})
let preferred=params.get('vehicle')
try{preferred||=localStorage.getItem('sp-selection')}catch{}
choose(Object.hasOwn(fleet,preferred)?preferred:'carbon')

addEventListener('pageshow',event=>{if(event.persisted)$('#boot').classList.add('done')})
