import {load,start} from '../../runtime.js'
import {atmosphere} from './atmosphere.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const r=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.2,1800)
document.body.append(r.domElement)
const controls=new OrbitControls(cam,r.domElement)
const sun=new T.DirectionalLight(0xffe6bd,4.6)
scene.add(sun,sun.target,new T.HemisphereLight(0xd8e5ff,0xffcc99,.84))
scene.background=new T.Color(0xffebca)
scene.fog=new T.FogExp2(0xffe1bb,.0037)
r.shadowMap.enabled=true
r.shadowMap.autoUpdate=false
r.shadowMap.type=T.PCFShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-180,right:180,top:180,bottom:-180,near:1,far:780})
sun.shadow.normalBias=.17
sun.shadow.bias=-.000135
const sky=new T.Mesh(new T.SphereGeometry(1150,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 uniforms:{tex:{value:null}},
 fragmentShader:`varying vec3 dir;
 uniform sampler2D tex;
 float clouds(vec2 uv){
  return .49*texture2D(tex,uv).r+.29*texture2D(tex,uv*2.6).r+.14*texture2D(tex,uv*6.).r+.08*texture2D(tex,uv*13.).r;
 }
 void main(){
 vec3 d=normalize(dir);
 float glow=pow(max(dot(d,normalize(vec3(-.8,.4,.4))),0.),12.);
 gl_FragColor=vec4(mix(vec3(1.,.82,.58),vec3(.23,.5,.77),smoothstep(-.05,.6,d.y))+glow*.47,1.);
 vec2 uvSky=d.xz*vec2(.0023,.0038)/max(.03,d.y+.06);
 float c=clouds(uvSky);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.94,.84),smoothstep(.43,.82,c)*smoothstep(.0,.22,d.y)*.76);
 #include <colorspace_fragment>
 }`}))
scene.add(sky)
const pixels=new Uint8Array(512*512)
let seed=51
for(let i=0;i<pixels.length;i++){
 seed=(seed*16807)%2147483647
 pixels[i]=seed%256
}
const grain=new T.DataTexture(pixels,512,512,T.RedFormat)
grain.wrapS=grain.wrapT=T.RepeatWrapping
grain.magFilter=T.LinearFilter
grain.minFilter=T.LinearMipmapLinearFilter
grain.generateMipmaps=true
grain.needsUpdate=true
sky.material.uniforms.tex.value=grain
function weather(shader){
 shader.uniforms.grain={value:grain}
 shader.vertexShader='varying vec3 p;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n p=position;')
 shader.fragmentShader='uniform sampler2D grain;varying vec3 p;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 st=p.xz+vec2(.36,.85)*p.y;
 float value=texture2D(grain,st*.00016).r;
 float dust=texture2D(grain,st*.0023).r;
 float pores=texture2D(grain,st*.084).r;
 diffuseColor.rgb*=vec3(.84,.85,.86)+.22*value+.12*dust+.14*(pores-.5);
 diffuseColor.rgb*=.46+.54*smoothstep(-48.,6.,p.y);
 `)
}
// Light catches the broken surface at different depths along the spillway.
const fallTime={value:0}
function spray(shader){
 shader.uniforms.fallTime=fallTime;shader.fragmentShader="uniform float fallTime;\n"+shader.fragmentShader
 weather(shader)
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 pFall=vec2(p.x*.085,p.y*.009+fallTime*.125);
 float froth=texture2D(grain,pFall*.19).r;
 float detail=texture2D(grain,pFall*vec2(.52,1.2)).r;
 float band=texture2D(grain,pFall*vec2(.054,.051)).r;
 float streak=texture2D(grain,pFall*vec2(.048,.016)).r;
 float bubbles=texture2D(grain,pFall*vec2(.8,.4)).r;
 outgoingLight=mix(outgoingLight,vec3(1.0,.78,.49)*(.04+.51*froth+.76*streak+.23*bubbles+.48*(detail-.5)+.5*(band-.5)),.86);
 diffuseColor.a=.52+.36*froth;
 #include <opaque_fragment>
 `)
}
function haze(x,y,z,size,color,opacity){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,
  opacity,depthWrite:false,blending:T.AdditiveBlending}))
 sprite.scale.setScalar(size)
 sprite.position.set(x,y,z)
 scene.add(sprite)
}
const mask=document.createElement('canvas')
mask.width=mask.height=128
const ctx=mask.getContext('2d')
const grad=ctx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#fff')
grad.addColorStop(.32,'#ffffff66')
grad.addColorStop(1,'#ffffff00')
ctx.fillStyle=grad
ctx.fillRect(0,0,128,128)
const halo=new T.CanvasTexture(mask)
for(const [x,y] of [[42,172],[-42,172],[-108,48],[61,-126]]){
 for(let i=0;i<6;i++)haze(x+6*Math.cos(i*2),-44+i*8,20-y,36-i*3,0xffdfac,.115)
}
// Thin veils of spray where the flow breaks up below the lip.
const mistGeo=new T.BufferGeometry()
const drops=[]
for(const [x,y,h] of [[42,172,9],[-42,172,9],[-108,48,-4],[61,-126,-11]]){
 for(let i=0;i<5500;i++){
  const t=pixels[(i*3)%pixels.length]/255
  const a=pixels[i*3+1]/255-.5,b=pixels[i*3+2]/255
  drops.push(x+a*(13+t*11),h-70*t*t,-y+5+t*(9+b*14)+b*1.8)
 }
}
mistGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
scene.add(new T.Points(mistGeo,new T.PointsMaterial({
 color:0xffebc9,transparent:true,opacity:.27,size:.24,map:halo,depthWrite:false,blending:T.AdditiveBlending
})))
const views={

 Avenue:[-7,4.9,-21,-19,10,-68],
 Shrine:[-38,24,-88,4,40,-217],
 Gorge:[-58,26,-57,6,18,-167],
 Falls:[66,3,-132,29,2,-172],
 Bend:[64,7.5,-118,17,13,-142],
 West:[-147,12,-161,-96,14,-159],
 Arcade:[-16.4,7,-66,-3,10,-105],
 Circuit:[0,545,199,0,0,0]}
const bar=document.querySelector('span')
const draw=atmosphere(r,cam)
let stats
function render(){stats=draw(scene)}
function resize(){r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();render()}
onresize=resize
resize()
controls.addEventListener('change',render)
try{
 const gltf=await load(r)
 scene.add(gltf.scene)
 gltf.scene.traverse(m=>{
 if(!m.isMesh)return
 m.castShadow=m.receiveShadow=true
 m.material.roughness=.93
 if(m.material.map){
  m.material.map.anisotropy=4
  m.material.bumpMap=m.material.map
  m.material.bumpScale=m.material.name==='Escarpment'?.24:.018
 }
 m.material.onBeforeCompile=weather
 if(m.name==='Embers'){
   m.material=m.material.clone()
   m.material.emissive.setRGB(2,.6,.026)
   const centers=[]
   const pos=m.geometry.attributes.position
   for(let i=0;i<pos.count;i++){
    const p=new T.Vector3().fromBufferAttribute(pos,i)
    if(centers.every(q=>q.distanceTo(p)>2)){
     centers.push(p)
     haze(p.x,p.y+.4,p.z,3.7,0xff8828,.62)
    }
   }
 }
 if(m.name==='Cascades'){
   m.material=m.material.clone()
   m.castShadow=false
   m.material.transparent=true
   m.material.depthWrite=true
   m.material.onBeforeCompile=spray
 }
 })
 bar.textContent=''
 for(const [name,v] of Object.entries(views)){
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>{
 bar.querySelector('.active')?.classList.remove('active');b.className='active'
 cam.position.fromArray(v);controls.target.fromArray(v,3)
 scene.fog.density=name==='Circuit'?.00052:.00285
 sun.target.position.copy(controls.target)
 sun.position.copy(controls.target).add(new T.Vector3(-250,193,135))
 controls.update()
 r.shadowMap.needsUpdate=true
 render()
 render() // Read the steady view after the one-off shadow refresh.
 console.log(name,stats.calls,stats.triangles)
 }
 bar.append(b)
 }
 bar.firstChild.click();start(gltf,scene,r,()=>cam,render,(location.search.includes('Before')?null:fallTime))
}catch(e){bar.textContent='Load failed';console.error(e)}
