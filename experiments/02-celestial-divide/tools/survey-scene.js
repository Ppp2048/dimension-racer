import * as T from 'three'
import {buildLandmarks,loadFigure} from '../src/landmarks.js'
import {loadCitadel} from '../src/citadel.js'
import {geology} from '../src/geology.js'
import {escarpments} from '../src/escarpments.js'
import {frame,LENGTH} from '../src/route.js'
import {buildBalustrade} from '../src/balustrade.js'
import {cloudField} from '../src/firmament.js'

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(2048,1280)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),figure=loadFigure()
const tex={}
for(const n of ['road','schist','schist-n']){
  tex[n]=await new T.TextureLoader().loadAsync('/'+n+'.webp')
  tex[n].wrapS=tex[n].wrapT=T.RepeatWrapping
  if(!n.endsWith('-n'))tex[n].colorSpace=T.SRGBColorSpace
}
await Promise.all([buildLandmarks(scene,tex,figure),loadCitadel(scene,tex,figure),escarpments(scene,geology(),false)])
const light=new T.DirectionalLight(0xffdfb0,3.2)
light.castShadow=true
light.shadow.mapSize.set(4096,4096)
light.shadow.normalBias=.22
Object.assign(light.shadow.camera,{left:-900,right:900,top:900,bottom:-900,near:50,far:3000})
light.shadow.camera.updateProjectionMatrix()
scene.traverse(o=>{
  if(o.isLOD){
    o.autoUpdate=false
    o.levels.forEach(({object},i)=>object.visible=!i)
  }
  if(o.isMesh&&!o.material.isShaderMaterial)o.receiveShadow=o.castShadow=true
  if(o.isPoints||o.material?.uniforms?.charge)o.visible=false
})
scene.add(light,light.target,new T.HemisphereLight(0xebeaff,0x867298,1.76))
const deck=[],uv=[],idx=[]
for(let s=0;s<=LENGTH;s+=2){
  for(const x of [-6.8,6.8]){
    const p=frame(s,x)
    deck.push(p.x,p.y,p.z)
    uv.push(.5+x/13.6,s/12)
  }
  const i=s
  if(i)idx.push(i-2,i-1,i,i,i-1,i+1)
}
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(deck,3))
geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
geo.setIndex(idx);geo.computeVertexNormals()
const road=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex.road,side:T.DoubleSide}))
road.receiveShadow=true
scene.add(road)
// Populate the complete pier spans, independent of driving culling.
for(let i=0;i<7;i++)buildBalustrade(scene,tex.road)(i*528)
const mist=new T.Mesh(new T.PlaneGeometry(1500,4600),new T.ShaderMaterial({
  uniforms:{bank:{value:cloudField()}},
  vertexShader:`varying vec3 p;
    void main(){p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp sampler3D;
    varying vec3 p; uniform sampler3D bank;
    float cloud(vec3 q){return texture(bank,q).r+.31*texture(bank,q*3.5).r+.12*texture(bank,q*9.).r;}
    void main(){
      vec3 q=p*.0012; float a=cloud(q);
      float sun=clamp(.31+(a-cloud(q+vec3(.02,.012,.016)))*3.,0.,1.);
      vec3 c=mix(vec3(.007,.016,.036),vec3(.084,.119,.174),smoothstep(.52,1.1,a));
      gl_FragColor=vec4(c*(.61+sun),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
}))
mist.rotation.x=-Math.PI/2;mist.position.set(0,-161,-1750)
scene.add(mist)
const camera=new T.OrthographicCamera(-512,512,320,-320,1,2050)
camera.up.set(-1,0,0)
window.survey=([i,overhead])=>{
  const z=170-512-i*1024
  renderer.setSize(overhead?1024:2048,overhead?640:1280)
  camera.position.set(overhead?30:630,overhead?1000:800,z)
  camera.lookAt(30,0,z)
  light.position.set(-504,724,z-690)
  light.target.position.set(30,0,z)
  renderer.render(scene,camera)
  return renderer.domElement.toDataURL('image/webp',.94)
}
