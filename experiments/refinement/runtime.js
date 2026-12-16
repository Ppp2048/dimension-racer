import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const path=location.pathname.split('/').at(-3)
const [wild,sky,paper,lost,glitch]=['living-wilds','celestial-divide','unfinished-world','lost-ages','glitched-reality'].map(x=>path===x)
const version=new URLSearchParams(location.search).get('asset')||'Web'
const upgraded=version!=='Before'
let loadMs
export async function load(r){
 const ktx=new KTX2Loader().setWorkerLimit(2).setTranscoderPath('/node_modules/three/examples/jsm/libs/basis/').detectSupport(r)
 const t=performance.now()
 const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx).loadAsync('./'+version+'.glb')
 loadMs=performance.now()-t
 ktx.dispose()
 return g
}
let seed=761
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
function vapour(scene,locations,colour,opacity){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,63)
 grad.addColorStop(0,'white');grad.addColorStop(.57,'#ffffff66');grad.addColorStop(1,'#ffffff00')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const material=new T.SpriteMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(c),opacity,color:colour})
 const bank=new T.Group()
 for(const [x,y,z,w,h] of locations){
   const s=new T.Sprite(material)
   s.position.set(x,y,z);s.scale.set(w,h,1);bank.add(s)
 }
 scene.add(bank)
 return bank
}
function flecks(scene,camera){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1260},()=>rnd()*130-65),3))
 const cloud=new T.Points(geo,new T.PointsMaterial({size:sky?.22:.095,color:sky?0xffeee3:0xffde91,transparent:true,opacity:.68,depthWrite:false}))
 scene.add(cloud)
 return cloud
}
export async function start(g,scene,r,cam,draw,phase){
 const model=g.scene,mix=new T.AnimationMixer(model),mats=new Set(),details=[],maps=new Set(),reveals=[],pulses=[]
 for(const a of g.animations)mix.clipAction(a).play()
 let water
 model.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material;mats.add(m)
   for(const a of Object.values(m))if(a?.isTexture)maps.add(a)
   if(m.name==='River')water=m.normalMap
   if(!upgraded)return
   if(/Bloom_canopy|Gilt_filament|Crosshatch|Chisel|Packet/.test(o.name)){
     o.geometry.computeBoundingSphere()
     details.push([o,o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld)])
   }
   if(sky||paper){o.castShadow=o.receiveShadow=true}
   if(/^Tracing/.test(o.name))reveals.push(o)
 })
 const clock={value:0}
 let cloud,mist,backdrop,instanceCount=0
 const lod=[]
 if(upgraded){
  if(sky||glitch||lost){
   const name=glitch?'blue_lagoon_night':'aarfontein_sunrise'
   const env=await new HDRLoader().loadAsync('../../scans/'+name+'/'+name+'_hdri_1k.hdr')
   env.mapping=T.EquirectangularReflectionMapping
   if(glitch){
     // The prism, metal rails and wet roadway already sample Eventide in their own shaders.
     for(const m of mats)if(m.name==='Wafer alloy'){m.envMap=env;m.envMapIntensity=.64}
   }else{scene.environment=env;scene.environmentIntensity=sky?.65:.18}
  }
  if(sky||paper){
   const sun=scene.children.find(o=>o.isDirectionalLight)
   scene.add(sun.target)
   r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
   sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.14;sun.shadow.bias=-.00016
   Object.assign(sun.shadow.camera,{left:-160,right:160,bottom:-160,top:160,near:1,far:1100})
   sun.shadow.camera.updateProjectionMatrix()
   const refresh=()=>{
    const p=cam().position.clone().addScaledVector(cam().getWorldDirection(new T.Vector3()),70)
    sun.target.position.copy(p);sun.position.copy(p).add(new T.Vector3(-210,340,165))
    r.shadowMap.needsUpdate=true
   }
   document.querySelector('nav').addEventListener('click',refresh);refresh()
  }
  if(sky)mist=vapour(scene,Array.from({length:90},()=>[rnd()*1600-860,-20-rnd()*95,rnd()*1500-750,155+rnd()*370,42+rnd()*98]),0xf3cef7,.45)
  if(wild){
   backdrop=new T.Mesh(new T.SphereGeometry(2100,16,10),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
     vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec3 dir;
     void main(){vec3 n=normalize(dir);float g=pow(max(0.,dot(n,normalize(vec3(-.46,.24,-1.)))),19.);
     gl_FragColor=vec4(mix(vec3(.84,.9,.77),vec3(.096,.44,.59),smoothstep(-.09,.55,n.y))+vec3(.63,.43,.22)*g,1.);
     #include <colorspace_fragment>
     }`}))
   scene.add(backdrop)
   const batches=new Map()
   model.updateMatrixWorld()
   model.traverse(o=>{
    if(!o.isMesh)return
    if(/^Bloom_canopy/.test(o.name)){
      const hi=o.geometry.index, data=[]
      for(let j=0;j+5<hi.count;j+=18)data.push(...hi.array.subarray(j,j+6))
      lod.push([o,hi,new T.BufferAttribute(new hi.array.constructor(data),1)])
    }
    if(!/_glow_/.test(o.name+' '+o.parent.name))return
    if(!batches.has(o.geometry))batches.set(o.geometry,[])
    batches.get(o.geometry).push(o)
   })
   for(const [geo,group] of batches){
    if(group.length<2)continue
    const batch=new T.InstancedMesh(geo,group[0].material,group.length)
    batch.name='Bioluminescent grove';batch.receiveShadow=batch.castShadow=true
    group.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);o.removeFromParent()})
    instanceCount+=group.length
    scene.add(batch);details.push([batch,new T.Box3().setFromObject(batch).getBoundingSphere(new T.Sphere())])
   }
   const spots=[]
   model.traverse(o=>{if(/^Plunge_\d+$/.test(o.name)){
    const p=new T.Box3().setFromObject(o).getCenter(new T.Vector3())
    for(let i=0;i<5;i++)spots.push([p.x+rnd()*20-10,p.y+3+rnd()*7,p.z+rnd()*12-6,27+rnd()*13,14+rnd()*22])
   }})
   mist=vapour(scene,spots,0xe6fffa,.42)
   scene.children.find(o=>o.isDirectionalLight).intensity=3.64
  }
  if(wild||lost||sky)cloud=flecks(scene,cam())
  for(const m of mats){
   if(/Lace foam|Spindrift|Foliage|Pennant/.test(m.name)){
    const foam=/Lace|Spindrift/.test(m.name),flag=m.name==='Pennant'
    m.onBeforeCompile=s=>{
      s.uniforms.clock=clock
      s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(foam?'transformed.y+=0.24*sin(1.25*position.z+clock*11.+position.x);':flag?'transformed.y+=.24*sin(position.x*2.2-clock*4.)*min(1.,abs(position.x));':'transformed.x+=.18*sin(position.x*.26+position.y*.19+clock*1.64)*uv.y;'))
    }
    m.customProgramCacheKey=()=>m.name
   }
   if(/Ice light|Prismatic|Packet light|Signal/.test(m.name))pulses.push([m,m.emissiveIntensity])
  }
 }
 let last=0,frames=0
 function frame(t){
  const time=t*.001,plan=cam().isOrthographicCamera
  clock.value=time
  if(phase)phase.value=time
  if(water)water.offset.x=time*.022
  mix.update(Math.min(.08,(t-last)*.001));last=t
  if(backdrop){backdrop.visible=!plan;backdrop.position.copy(cam().position)}
  for(const [o,high,low] of lod){const index=o.geometry.boundingSphere.distanceToPoint(cam().position)>(innerWidth<=1280?75:170)?low:high;if(o.geometry.index!==index)o.geometry.setIndex(index)}
  if(mist){mist.visible=!plan;mist.position.x=Math.sin(time*.25)*(sky?38:3);mist.position.y=Math.sin(time*.78)*1.8}
  if(cloud){cloud.visible=!plan;cloud.position.copy(cam().position);cloud.rotation.y=time*.026}
  for(const [o,s] of details)o.visible=!plan&&s.distanceToPoint(cam().position)<(innerWidth<=1280?180:335)
  for(const [m,a] of pulses)m.emissiveIntensity=a*(.93+.13*Math.sin(time*(glitch?13:1.9)))
  for(const o of reveals)o.geometry.setDrawRange(0,3*Math.floor(o.geometry.index.count/3*Math.min(1,(time%12)/7)))
  draw();frames++
  requestAnimationFrame(frame)
 }
 const inventory=Array.from(maps,m=>({name:m.name,width:m.image?.width,height:m.image?.height,compressed:!!m.isCompressedTexture,mipBytes:m.mipmaps?.reduce((a,x)=>a+(x.data?.byteLength||0),0)}))
 window.audit=()=>({version,loadMs,instanceCount,lods:lod.length,frames,materials:mats.size,clips:g.animations.map(a=>[a.name,a.duration]),maps:inventory,calls:r.info.render.calls,triangles:r.info.render.triangles,...r.info.memory,heap:performance.memory?.usedJSHeapSize,animationTime:mix.time})
 requestAnimationFrame(frame)
}
