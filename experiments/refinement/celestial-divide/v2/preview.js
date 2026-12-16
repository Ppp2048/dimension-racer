import {load,start} from '../../runtime.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
const scene=new T.Scene()
const view=new T.PerspectiveCamera(53,1,.22,3600)
const plan=new T.OrthographicCamera(-1,1,1,-1,1,2000)
plan.position.set(-95,1100,0)
plan.up.set(0,0,-1)
plan.lookAt(-95,0,0)
const orbit=new OrbitControls(view,renderer.domElement)
const sun=new T.DirectionalLight(0xffdfb5,2.9)
sun.position.set(240,410,310)
const fill=new T.DirectionalLight(0x8faaff,2.2)
fill.position.set(-210,150,-160)
scene.add(sun,fill,new T.HemisphereLight(0xdcdfff,0xa49ae4,1.12))
const space=new T.Group()
scene.add(space)
const sky=new T.Mesh(new T.SphereGeometry(2000,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 p; void main(){p=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p; void main(){
 vec3 d=normalize(p);
 float glow=exp(-abs(d.y+.18)*3.);
 gl_FragColor=vec4(mix(vec3(.006,.008,.035),vec3(.087,.05,.21),glow),1.);
 #include <colorspace_fragment>
 }`
}))
let seed=1367
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const stars=[]
for(let i=0;i<5100;i++){
 const a=random()*Math.PI*2,h=random()*2-1,w=Math.sqrt(1-h*h)
 stars.push(1600*w*Math.cos(a),1600*h,1600*w*Math.sin(a))
}
const dots=new T.BufferGeometry()
dots.setAttribute('position',new T.Float32BufferAttribute(stars,3))
space.add(sky,new T.Points(dots,new T.PointsMaterial({size:1.35,sizeAttenuation:false,color:0x9496cf})))
const canvas=document.createElement('canvas')
document.querySelector('#diagram').append(canvas)
const ctx=canvas.getContext('2d')
const menu=document.querySelector('span')
const vector=([x,y,z])=>new T.Vector3(x,z,-y)
let camera=view,layout,model
function draw(){renderer.render(scene,camera)}
orbit.addEventListener('change',draw)
function diagram(){
 ctx.clearRect(0,0,innerWidth,innerHeight)
 if(camera!==plan)return
 const unit=innerWidth/(plan.right-plan.left)
 const pos=([x,y])=>[innerWidth/2+(x+95)*unit,innerHeight/2-y*unit]
 ctx.fillStyle='#e9eaff'
 ctx.font='bold 21px system-ui'
 ctx.fillText('THE CELESTIAL DIVIDE',28,42)
 ctx.font='15px system-ui'
 ctx.fillStyle='#b5c3e1'
 ctx.fillText('Route layout  /  North up',28,69)
 ctx.fillText('◆   Future portal reserve',28,102)
 ctx.fillRect(28,133,100*unit,2)
 ctx.fillText('100 m',28,158)
 function tag(text,p,dy,color){
  const [x,y]=pos(p)
  ctx.font='600 16px system-ui'
  ctx.lineWidth=5;ctx.strokeStyle='#0b1127';ctx.fillStyle=color
  ctx.textAlign='center'
  ctx.strokeText(text,x,y+dy);ctx.fillText(text,x,y+dy)
 }
 for(const [name,point] of Object.entries(layout.nodes))tag(name,point,27,'#ffda80')
 for(const [name,{points}] of Object.entries(layout.edges)){
  let p=points[Math.floor(points.length*.48)]
  tag(name,p,-16,'#effaff')
  p=points[Math.floor(points.length*.32)]
  const [x,y]=pos(p)
  ctx.save();ctx.translate(x,y);ctx.rotate(-p[3])
  ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-7,-6);ctx.lineTo(-7,6);ctx.closePath()
  ctx.lineWidth=4;ctx.strokeStyle='#141835';ctx.stroke();ctx.fill()
  ctx.restore()
 }
 for(const [name,p] of Object.entries(layout.reserves)){
  const [x,y]=pos(p), left=name==='Meridian', d=left?-1:1
  ctx.save()
  ctx.strokeStyle='#ffb870';ctx.lineWidth=1.5;ctx.setLineDash([5,4])
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+32*d,y-32);ctx.lineTo(x+96*d,y-32);ctx.stroke()
  ctx.restore()
  tag('◆',p,5,'#ffab58')
  tag(left?'Reserve A':'Reserve B',[p[0]+65*d/unit,p[1]],-41,'#ffcd96')
 }
 ctx.textAlign='start'
}
function resize(){
 const aspect=innerWidth/innerHeight
 renderer.setSize(innerWidth,innerHeight)
 canvas.width=innerWidth;canvas.height=innerHeight
 view.aspect=aspect;view.updateProjectionMatrix()
 const h=Math.max(480,555/aspect)
 Object.assign(plan,{left:-h*aspect,right:h*aspect,top:h,bottom:-h})
 plan.updateProjectionMatrix()
 diagram();draw()
}
window.onresize=resize
try{
 const [asset,info]=await Promise.all([load(renderer),fetch('./layout.json').then(r=>r.json())])
 model=asset.scene;layout=info
 scene.add(model)
 menu.textContent=''
 for(const [name,[from,to]] of Object.entries(layout.views)){
  const b=document.createElement('button')
  b.textContent=name
  b.onclick=()=>{
   const map=name==='Layout'
   camera=map?plan:view
   space.visible=orbit.enabled=!map
   scene.background=new T.Color(0x0b1127)
   scene.fog=map?null:new T.FogExp2(0x51477a,name==='Overview'?.00055:.00145)
   model.traverse(o=>{
    if(o.isMesh)o.visible=!map||/Stone|Spectrum|Edge|Junction/.test(o.name)
   })
   menu.querySelector('.active')?.classList.remove('active')
   b.className='active'
   if(!map){
    view.position.copy(vector(from))
    orbit.target.copy(vector(to))
    orbit.update()
   }
   resize()
   console.log(name,renderer.info.render.calls,renderer.info.render.triangles)
  }
  menu.append(b)
 }
 menu.firstChild.click();start(asset,scene,renderer,()=>camera,draw)
}catch(e){menu.textContent='Could not load scene';console.error(e)}
