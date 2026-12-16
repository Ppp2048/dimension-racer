import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
const ktx=new KTX2Loader().setTranscoderPath('/node_modules/three/examples/jsm/libs/basis/').detectSupport(renderer).setWorkerLimit(2)
const scene=new T.Scene()
const view=new T.PerspectiveCamera(53,1,.22,3600)
const plan=new T.OrthographicCamera(-1,1,1,-1,1,2000)
plan.position.set(-95,1100,0)
plan.up.set(0,0,-1)
plan.lookAt(-95,0,0)
const orbit=new OrbitControls(view,renderer.domElement)
const sun=new T.DirectionalLight(0xffdda3,3.07)
sun.position.set(240,410,310)
const fill=new T.DirectionalLight(0xaddfee,.75)
fill.position.set(-210,150,-160)
scene.add(sun,fill,new T.HemisphereLight(0xe6fbff,0x758773,1.07))
const canvas=document.createElement('canvas')
document.querySelector('#diagram').append(canvas)
const ctx=canvas.getContext('2d')
const routeInks={Temple:new T.MeshBasicMaterial({color:0x9c492a}),Lagoon:new T.MeshBasicMaterial({color:0x385e66})}
const menu=document.querySelector('span')
const vector=([x,y,z])=>new T.Vector3(x,z,-y)
orbit.maxDistance=1750
let camera=view,layout,model
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
sun.castShadow=true
sun.shadow.mapSize.set(1536,1536)
sun.shadow.normalBias=.15
sun.shadow.bias=-.00018
scene.add(sun.target)
const details=[],minor=[]
let riverTex
function draw(){
 for(const o of details)o.visible=camera!==plan && view.position.distanceTo(o.userData.centre)<415
 for(const o of minor)o.visible=camera!==plan && view.position.distanceTo(o.userData.centre)<290
 renderer.render(scene,camera)
}
orbit.addEventListener('change',draw)
function diagram(){
 ctx.clearRect(0,0,innerWidth,innerHeight)
 if(camera!==plan)return
 const unit=innerWidth/(plan.right-plan.left)
 const pos=([x,y])=>[innerWidth/2+(x+95)*unit,innerHeight/2-y*unit]
 ctx.fillStyle='#342824'
 ctx.font='bold 23px Georgia'
 ctx.fillText('THE LIVING WILDS',28,42)
 ctx.font='15px system-ui'
 ctx.fillStyle='#594938'
 ctx.fillText('Route layout  /  North up',28,69)
 ctx.fillText('◆   Future portal reserve',28,102)
 ctx.fillRect(28,133,100*unit,2)
 ctx.fillText('100 m',28,158)
 ctx.fillStyle='#9c492a';ctx.fillRect(28,182,22,5)
 ctx.fillText('Temple ascent',60,190)
 ctx.fillStyle='#385e66';ctx.fillRect(28,210,22,5)
 ctx.fillText('Lagoon bypass',60,218)
 function tag(text,p,dy,color){
  const [x,y]=pos(p)
  ctx.font='600 16px system-ui'
  ctx.lineWidth=5;ctx.strokeStyle='#f9f4e8';ctx.fillStyle=color
  ctx.textAlign='center'
  ctx.strokeText(text,x,y+dy);ctx.fillText(text,x,y+dy)
 }
 for(const [name,point] of Object.entries(layout.nodes))tag(name,point,name==='Basin'?-20:27,'#9c4026')
 for(const [name,{points}] of Object.entries(layout.edges)){
  let p=points[Math.floor(points.length*(name==="Narrows"?.66:name==="Temple"?.44:name==="Floodplain"?.84:.48))]
  tag(name,p,-16,'#2c2926')
  p=points[Math.floor(points.length*(['Floodplain','Cloud'].includes(name)?.63:name==='Narrows'?.18:.28))]
  const [x,y]=pos(p)
  ctx.save();ctx.translate(x,y);ctx.rotate(-p[3])
  ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-7,-6);ctx.lineTo(-7,6);ctx.closePath()
  ctx.lineWidth=4;ctx.strokeStyle='#141835';ctx.stroke();ctx.fill()
  ctx.restore()
 }
 for(const [name,p] of Object.entries(layout.reserves)){
  const [x,y]=pos(p), d=-1
  ctx.save()
  ctx.strokeStyle='#9c4026';ctx.lineWidth=1.5;ctx.setLineDash([5,4])
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+32*d,y-32);ctx.lineTo(x+96*d,y-32);ctx.stroke()
  ctx.restore()
  tag('◆',p,5,'#b93d25')
  tag(name==='Cloud'?'Reserve A':'Reserve B',[p[0]+65*d/unit,p[1]],-41,'#9c4026')
 }
 ctx.textAlign='start'
}
function resize(){
 const aspect=innerWidth/innerHeight
 renderer.setSize(innerWidth,innerHeight)
 canvas.width=innerWidth;canvas.height=innerHeight
 view.aspect=aspect;view.updateProjectionMatrix()
 const h=Math.max(508,558/aspect)
 Object.assign(plan,{left:-h*aspect,right:h*aspect,top:h,bottom:-h})
 plan.updateProjectionMatrix()
 diagram();draw()
}
window.onresize=resize
try{
 const [asset,info]=await Promise.all([new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder).loadAsync('./exports/Wilds-web.glb'),fetch('./exports/layout.json').then(r=>r.json())])
 model=asset.scene;layout=info
 scene.add(model)
 const sky=await new HDRLoader().loadAsync('./textures/ahornsteig/ahornsteig_hdri_1k.hdr')
 sky.mapping=T.EquirectangularReflectionMapping
 const mixer=new T.AnimationMixer(model)
 for(const a of asset.animations)mixer.clipAction(a).play()
 const spray=model.getObjectByName('Plunge_00')
 const seen=new Set()
 model.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=!/river|Plunge|Curtain/i.test(o.name)
  o.receiveShadow=true
  if(/Leaf_cluster/.test(o.name)){
   o.material.transparent=false;o.material.alphaTest=.45;o.material.depthWrite=true
   o.userData.centre=new T.Box3().setFromObject(o).getCenter(new T.Vector3())
   details.push(o)
  }
  if(/Osmunda|_glow_|_hanging_leaves|_verge|_vine_garden/.test(o.name)){
   o.userData.centre=new T.Box3().setFromObject(o).getCenter(new T.Vector3())
   minor.push(o)
  }
  const mat=o.material
  if(mat.name==='River'){riverTex=mat.normalMap;mat.envMap=sky;mat.envMapIntensity=.56;mat.metalness=.14}
  if(seen.has(mat))return
  seen.add(mat)
  if(mat.map)mat.map.anisotropy=4
 })
 console.log('clips',asset.animations.length,'cutout patches',details.length)
 const clock=new T.Timer()
 function animate(t){
   clock.update(t)
   if(riverTex)riverTex.offset.x=t*.000022
   if(camera!==plan){mixer.update(Math.min(.06,clock.getDelta()));draw()}
   requestAnimationFrame(animate)
 }
 menu.textContent=''
 for(const [name,[from,to]] of Object.entries(layout.views)){
  const b=document.createElement('button')
  b.textContent=name
  b.onclick=()=>{
   const map=name==='Layout'
   camera=map?plan:view
   orbit.enabled=!map
   renderer.shadowMap.enabled=!map&&name!=='Overview'&&name!=='West'
   scene.background=new T.Color(map?0xe3edda:0xb9e1e5)
   scene.fog=map?null:new T.FogExp2(0x98bdbe,name==='Overview'?.00032:name==='West'?.00085:.00169)
   model.traverse(o=>{
    if(!o.isMesh)return
    o.visible=!map||/_Deck|Junction/.test(o.name)
    if(o.name.includes('_Deck')){
     const colour=routeInks[o.name.split('_')[0]]
     o.userData.original??=o.material
     o.material=map&&colour?colour:o.userData.original
    }
   })
   menu.querySelector('.active')?.classList.remove('active')
   b.className='active'
   if(!map){
    view.position.copy(vector(from))
    orbit.target.copy(vector(to))
    orbit.update()
   }
   const dist=from[2]>200?610:from[2]>40?229:85
   sun.target.position.copy(orbit.target)
   sun.position.copy(orbit.target).add(new T.Vector3(-210,320,160))
   const sc=sun.shadow.camera
   Object.assign(sc,{left:-dist,right:dist,top:dist,bottom:-dist,near:1,far:1150})
   sc.updateProjectionMatrix()
   renderer.shadowMap.needsUpdate=true
   resize()
   console.log(name,renderer.info.render.calls,renderer.info.render.triangles)
  }
  menu.append(b)
 }
 menu.firstChild.click()
 if(location.search==='?sample'){
  const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  for(let i=0;i<10;i++){await tick();draw()}
  const start=await tick()
  const initial=spray?.scale.x
  for(let i=0;i<90;i++){mixer.update(.014);if(riverTex)riverTex.offset.x+=.00035;draw();await tick()}
  const ms=performance.now()-start
  document.body.dataset.sample=JSON.stringify({sprayMoved:spray?.scale.x!==initial,frames:90,ms,mean:ms/90,rate:90000/ms,
   calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory})
 }
 requestAnimationFrame(animate)
}catch(e){menu.textContent='Could not load scene';console.error(e)}
