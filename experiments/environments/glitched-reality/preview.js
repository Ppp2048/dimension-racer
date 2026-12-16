import {light,phase} from './light.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const draft=location.search.includes('draft')
const path=draft?'./review/':'./'
const r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.25,1800)
const controls=new OrbitControls(cam,r.domElement)
scene.background=new T.Color(0x958299)
scene.fog=new T.FogExp2(0x978da7,.0032)
const sun=new T.DirectionalLight(0xffcca4,4)
sun.position.set(280,120,156)
scene.add(sun,sun.target,new T.HemisphereLight(0xd1ddff,0x696ac7,1.62))
const bar=document.querySelector('span')
function render(){r.render(scene,cam)}
function resize(){r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();render()}
window.onresize=resize
resize()
controls.addEventListener('change',render)
const vec=([x,y,z])=>new T.Vector3(x,z,-y)
try {
 const [model,views]=await Promise.all([new GLTFLoader().loadAsync(path+'Glitched.glb'),fetch(path+'views.json').then(v=>v.json())])
 scene.add(model.scene)
 if(!draft)await light(scene,r,model.scene,sun)
 bar.textContent=''
 for(const [label,[eye,target]] of Object.entries(views)){
  const button=document.createElement('button')
  button.textContent=label
  button.onclick=()=>{
   bar.querySelector('.active')?.classList.remove('active')
   button.className='active'
   scene.fog.density=label==='Map'?.00066:.0032
   cam.position.copy(vec(eye));controls.target.copy(vec(target))
   sun.target.position.copy(controls.target)
   sun.position.copy(controls.target).add(new T.Vector3(285,132,-122))
   r.shadowMap.needsUpdate=true
   controls.update();render();render()
   console.log(label,r.info.render.calls,r.info.render.triangles)
  }
  bar.append(button)
 }
 bar.firstChild.click()
 if(!draft){
  const play=document.createElement('button')
  play.textContent='Animate'
  let id=0,previous=0
  function animate(t){
   if(previous)phase.value+=Math.min(.1,(t-previous)/1000)
   previous=t
   render()
   id=requestAnimationFrame(animate)
  }
  play.onclick=()=>{
   if(id){
    cancelAnimationFrame(id)
    previous=id=0
    play.textContent='Animate'
   }else{
    id=requestAnimationFrame(animate)
    play.textContent='Pause'
   }
  }
  document.querySelector('nav').append(play)
 }
}catch(e){bar.textContent='Scene failed to load';console.error(e)}
