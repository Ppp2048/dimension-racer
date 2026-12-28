import {STORY} from '../story/on.js'
import {visibility} from '../light-meter.mjs'
import {entry} from '../entry.ts'
import {corridor} from './env/road.js'
import {canopyCasters} from '../canopy.mjs'
import {tyreSpray} from '../tyre-spray.mjs'
import {forestLife} from '../forest-life.mjs'
import {weathering} from '../weathering.mjs'
import {grow} from '../grove.mjs'
import * as T from 'three'
import {Renderer} from './env/renderer.js'
import {profiles,pixelBudget} from './env/fidelity.js'
import {resolutionPlan,nextScale,WorkTimer} from './env/driving-resolution.js'
import {warmDevice} from './env/warmup.js'
import {patient,rehearse,settleAll} from '../patient.ts'
import {roadPoint,heading,grade,bank} from './env/route.js'

const q=new URLSearchParams(location.search),native=q.has('native'),studio=q.has('studio')&&q.has('test')
const field=k=>document.getElementById(k).value

export function createView(scene,r,camera,cameras,car,shade,lights){
 r.setPixelRatio(1)
 const g=new Renderer(r,camera,scene)
 // Asking for a shader's log makes this thread wait for the graphics card.
 if(patient)r.debug.checkShaderErrors=false
 g.car=car
 // The body-flow mask is alpha, not transparency. Only attach it to opaque Porsche finishes.
 const originals=new Map()
 function tagBody(){
   car.traverse(o=>{
     const m=o.material
     if(!m?.isMeshStandardMaterial||m.transparent||originals.has(m))return
     originals.set(m,[m.onBeforeCompile,m.customProgramCacheKey])
     m.onBeforeCompile=function(shader,renderer){
       originals.get(m)[0].call(this,shader,renderer)
       shader.uniforms.valdoraCube=g.u.probe;shader.uniforms.travel=g.u.odometer
       // In the story the trees throw their shade over the cars as well, and the lacquer
       // holds a sharp picture of the gaps in the leaves above it.
       if(STORY){
         for(const k of ['shadeDepth','shadeVP','shadeLast','shadeLastVP','shadeHistory'])shader.uniforms[k]=g.u[k]
         shader.uniforms.sunWay=g.u.sun
         shader.vertexShader='varying vec3 leafAt;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n leafAt=(modelMatrix*vec4(transformed,1.)).xyz;')
         shader.fragmentShader=`varying vec3 leafAt;uniform highp sampler2DShadow shadeDepth,shadeLast;uniform mat4 shadeVP,shadeLastVP;uniform float shadeHistory;uniform vec3 sunWay;
           float leafy(highp sampler2DShadow m,mat4 vp){
             vec3 q=(vp*vec4(leafAt+sunWay*2.6,1.)).xyz*.5+.5;if(max(abs(q.x-.5),abs(q.y-.5))>.49||q.z>=1.)return .4;
             float s=0.;for(int i=0;i<4;i++)s+=texture(m,q+vec3((i%2==0?-.0003:.0003),(i<2?-.0003:.0003),0.));return s*.25;
           }
           `+shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
           float dapple=leafy(shadeDepth,shadeVP);if(shadeHistory>0.)dapple=mix(dapple,leafy(shadeLast,shadeLastVP),shadeHistory);
           reflectedLight.directDiffuse*=.10+.90*dapple;reflectedLight.directSpecular*=.06+.94*dapple;`)
           .replace('#include <opaque_fragment>',`
           {vec3 eyeward=normalize(vViewPosition);float rim=pow(1.-saturate(dot(eyeward,normal)),4.);
            vec3 leaves=min(textureLod(valdoraCube,inverseTransformDirection(reflect(-eyeward,normal),viewMatrix),1.2).rgb,vec3(1.6));
            leaves=pow(leaves,vec3(1.55))*2.1;
            outgoingLight+=leaves*mix(.045,.40,rim)*(1.-smoothstep(.38,.85,roughnessFactor))*(.6+.4*dapple);
            // Lacquer keeps its own colour under all that green.
            float most=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b),least=min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
            vec3 own=diffuseColor.rgb/max(most,.001);float light=dot(outgoingLight,vec3(.333));
            outgoingLight=mix(outgoingLight,own*light*mix(1.,1.85,(most-least)/max(most,.001)),.36*step(.3,metalnessFactor)*smoothstep(.02,.10,most-least));}
           #include <opaque_fragment>`)
       }
       shader.fragmentShader='uniform samplerCube valdoraCube; uniform float travel;\n'+shader.fragmentShader
         .replace('#include <opaque_fragment>',`
           // The forest has no sky picture of its own, so the body takes its
           // reflections from the live view of the canopy around it.
           vec3 facing=normalize(vViewPosition);
           vec3 reflected=inverseTransformDirection(reflect(-facing,normal),viewMatrix);
           vec3 canopy=min(textureLod(valdoraCube,reflected,roughnessFactor*6.).rgb,vec3(4.));
           vec3 shaded=min(textureLod(valdoraCube,inverseTransformDirection(normal,viewMatrix),5.5).rgb,vec3(2.));
           float grazing=pow(1.-saturate(dot(facing,normal)),5.);
           vec3 mirror=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);
           mirror+=(max(vec3(1.-roughnessFactor),mirror)-mirror)*grazing;
           outgoingLight+=canopy*mirror*(1.-.55*roughnessFactor)*${STORY?'.80':'1.15'}+diffuseColor.rgb*(1.-metalnessFactor)*shaded*.4;
           outgoingLight+=canopy*(${STORY?'.012+.10':'.035+.55'}*grazing)*step(.3,metalnessFactor)*(1.-roughnessFactor);
           #include <opaque_fragment>
           float wave=exp(-abs(travel-3090.)*.074);
           vec3 glow=travel<3090.?vec3(.046,.94,.48):vec3(.14,.63,1.);
           gl_FragColor.rgb+=glow*wave*(.08+.63*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.));
           gl_FragColor.a=.04;`)
     }
     m.customProgramCacheKey=()=> 'valdora-flow'+(STORY?'-story':'')
     m.needsUpdate=true
   })
 }
 // Standard glTF body consumes the same sun and ambient values as the shader kit.
 const key=new T.DirectionalLight(),fill=new T.HemisphereLight()
 scene.add(key,fill,car,shade)
 const preset=Number(field('quality')),adapt=!native&&!preset
 const timer=new WorkTimer(r.getContext())
 let station=0,edge='',clock=0,disposed=false,plan,scale,readyMs=0,warmMs=0,last=0
 let weathered
 const cpu={shadow:[],mirror:[],reflections:[]}
 for(const name of Object.keys(cpu)){
   const fn=g[name].bind(g)
   g[name]=arg=>{
     const visible=car.visible
     if(name==='reflections')car.visible=false
     const begin=performance.now()
     try{return fn(arg)}finally{
       if(q.has('test')&&cpu[name].length<12000)cpu[name].push(performance.now()-begin)
       car.visible=visible
     }
   }
 }
 function budget(value){
    scale=value
    const b=pixelBudget(preset,value,false,adapt)
    g.setFidelity(b.view,native?1:b.scale,studio?.712:Math.min(.28,b.mirrorScale),adapt)
 }
 function resize(){
    if(!g.mainTarget)return
    plan=resolutionPlan(profiles[preset],innerWidth,innerHeight,devicePixelRatio,45)
    // Iris Xe: stay within the source's interleaved reflection budget for the Auto preset.
    if(adapt){
      const pixels=Math.min(innerWidth*innerHeight*devicePixelRatio**2,profiles[0].pixels)
      plan.maxScale=Math.max(plan.floor,Math.min(.925,Math.sqrt(780000/pixels)))
      plan.initial=Math.min(plan.initial,plan.maxScale)
    }
    budget(plan.initial)
 }
 const begin=performance.now()
 const ready=(async()=>{
    await g.prepare(preset,()=>g.force=true)
    g.grove=await grow(scene,g.u,r)
      g.canopy=canopyCasters(g.nature,g.u)
      g.nature.mat.uniforms.wildTrunk={value:g.grove.maps.bark};scene.add(g.canopy.mesh)
      weathered=weathering(g,scene)
      g.life=forestLife(scene,g.u,g.nature)
      g.spray=tyreSpray(scene,g.u)
    g.rig.style=field('sky')
    g.rig.weather=Number(field('weather'))
    g.force=true
    resize()
    if(studio){
       g.nature.density=1
       const road=g.materials.road
       road.fragmentShader=road.fragmentShader.replace(/vec3 artificial=localLight\(P,playerPos[^;]*;/,
          'vec3 artificial=vec3(0.);ao=1.;')
    }
    camera.far=6600
    tagBody()
    const start=performance.now()
    g.villages.update(3090)
    await settleAll(r,g.u)
    await warmDevice(g,()=>{})
    // Linking shaders alone leaves geometry upload and first draw to the
    // crossing frame. Prime the three destination groups offscreen at boot.
    const scout=camera.clone(),back=r.getRenderTarget()
    scout.position.copy(roadPoint(3090,0,3))
    scout.lookAt(roadPoint(3190,0,4))
    scout.updateProjectionMatrix()
    scout.updateMatrixWorld()
    const block=corridor(3200,g.materials)
    const groups=[g.basin.root,g.crinale.root,g.villages.root,block]
    try{
       // The basin target uses a different colour space. Compile its actual
       // island variants before streaming reaches the first open water.
       const lake=scout.clone()
       lake.position.copy(roadPoint(544,0,3))
       lake.lookAt(-126,-38,-782)
       g.rig.update(544,0)
       g.grove.update(544)
       g.grove.reflect(lake,g.basin,544,true)
       g.rig.update(3090,0)
       g.grove.update(3090,.45,scout)
       g.crinale.update(3090,g.view,false)
       g.basin.update(r,scout,true,false,g.view)
       const aim=()=>{
         r.setRenderTarget(g.mainTarget)
         r.setScissor(0,0,4,4)
         r.setScissorTest(true)
       }
       for(const group of [...groups,g.grove.effects]){
         await rehearse(r,()=>{
           aim()
           try{r.render(group,scout)}finally{r.setScissorTest(false);r.setRenderTarget(back)}
         })
         if(!patient){aim();r.render(group,scout)}
       }
       // Allocate both atlas targets before driving. Layer 11 needs a real
       // depth draw since the normal warm-up only compiles driving layers.
       scout.layers.set(11)
       g.canopy.sync(125)
       for(const target of g.sunCache.maps){
         target.setSize(2048,2048)
         r.setRenderTarget(target)
         r.render(g.canopy.mesh,scout)
       }
    }finally{
       r.setScissorTest(false)
       r.setRenderTarget(back)
       for(const group of groups)group.visible=false
       for(const node of block.children)if(node.userData.own)node.geometry.dispose()
       g.grove.update(0)
       g.rig.update(0,0)
    }
    warmMs=performance.now()-start
    readyMs=performance.now()-begin
 })()
 const sample={seconds:0,steady:0,fast:0,lag:0}
 function draw(s){
    const u=g.u
    g.rig.update(s.d,clock)
    g.grove.update(s.d,entry.progress,car,g.look.enabled||studio)
    key.position.copy(u.sun.value)
    key.color.setRGB(...u.keyLight.value.toArray())
    key.intensity=(STORY?5.2:2.4)*(1-.93*u.under.value)
    fill.color.setRGB(...u.bounce.value.toArray())
    fill.groundColor.copy(fill.color).multiplyScalar(.63)
    // Leaf-scattered light keeps the car readable below the closed canopy.
    fill.intensity=(STORY?2.6:2.9)*(1-.4*u.under.value)
    const measured=adapt&&timer.begin()
    try{g.draw(s,clock)}finally{if(measured)timer.end()}
    if(!adapt)return
    const now=performance.now(),dt=(now-last)/1000
    last=now
    if(dt>.157||!dt)return
    sample.seconds+=dt;sample.steady++
    if(dt<.018)sample.fast++
    if(dt>.022)sample.lag++
    if(sample.seconds>.7){
      const next=nextScale(scale,plan,sample,60,timer.cost())
      if(next!==scale)budget(next)
      sample.seconds=sample.steady=sample.fast=sample.lag=0
    }
 }
 function frame(at,a,seconds,snap,present){
   clock+=seconds
   station=at.station;edge=at.edge
   g.force||=snap||g.camIndex!==cameras.index
   g.camIndex=cameras.index
   g.look.cut=g.look.enabled!==cameras.look.enabled
   g.look.enabled=cameras.look.enabled
   if(!studio)g.spray.update(station,a,seconds,snap)
   if(!present)return
   if(!studio)g.spray.publish()
   const baseFov=camera.fov
   if(entry.locked){camera.fov+=(entry.progress<.35?9.5:-3.8)*Math.sin(Math.PI*(entry.progress<.35?entry.progress/.35:(entry.progress-.35)/.65))**2;camera.updateProjectionMatrix()}
   draw({d:station,yaw:Math.atan2(-a.pose.q.y, a.pose.q.w)*2-heading(station),vel:a.speed,brake:Number(a.braking),lamps:Number(lights())})
   if(entry.locked){camera.fov=baseFov;camera.updateProjectionMatrix()}
   if(studio){
     window.studioReady=true
         window.meter=at=>visibility(g,at)
         window.animateStudy=t=>{clock=t}
     window.scenic=(d,style,weather,eye,target,fov=65)=>{
       g.rig.style=style;g.rig.weather=weather
       g.camIndex=3
       camera.clearViewOffset()
       const a=heading(d)
       camera.position.copy(roadPoint(d,0,.009))
       camera.position.x+=Math.sin(a)*2.34
       camera.position.z-=Math.cos(a)*2.34
       camera.position.y+=.76+grade(d)*2.34
       camera.rotation.set(Math.atan(grade(d))-.038,-a-.04*(heading(d+12)-a),bank(d)*.48,'YXZ')
       if(eye){
         camera.position.copy(roadPoint(...eye))
         camera.lookAt(roadPoint(...target))
       }
       camera.fov=fov;camera.near=.222;camera.updateProjectionMatrix();camera.updateMatrixWorld()
       car.visible=shade.visible=false;car.position.copy(roadPoint(d))
       g.force=true
       for(let i=0;i<2;i++)draw({d,yaw:0,vel:0,lamps:0,brake:0})
     }
   }
 }
 function inspect(){
   return {station,edge,weathered,spray:g.spray?.stats,grove:g.grove?.counts,readyMs,warmMs,retired:disposed,geometries:r.info.memory.geometries,
    textures:r.info.memory.textures,programs:r.info.programs.length,worker:!!g.landscape.worker,
    pending:g.landscape.next.length,busy:!!g.landscape.busy,misses:g.landscape.misses||0,
    chunks:[...g.keys],resolve:[g.optics?.current.width,g.optics?.current.height],output:[r.domElement.width,r.domElement.height],size:[g.mainTarget?.width,g.mainTarget?.height],scale:g.scale}
 }
 if(q.has('test'))window.passCosts=()=>cpu
 function dispose(){
    if(disposed)return
    disposed=true
    car.removeFromParent();shade.removeFromParent()
    for(const [m,[onCompile,key]] of originals){
      m.onBeforeCompile=onCompile;m.customProgramCacheKey=key;m.needsUpdate=true
    }
    originals.clear()
    g.landscape?.worker?.terminate()
    if(g.landscape){g.landscape.worker=null;g.landscape.next=[];g.landscape.busy=false}
    for(const {query} of timer.queue)timer.gl.deleteQuery(query)
    const keep=new Set([r,scene.environment,camera,car,r.domElement]),seen=new Set()
    function visit(x){
      if(!x||typeof x!=='object'||seen.has(x)||keep.has(x)||ArrayBuffer.isView(x))return
      seen.add(x)
      if(x.isWebGLRenderTarget||x.isRenderTarget||x.isTexture||x.isBufferGeometry){x.dispose();return}
      if(x.isObject3D){visit(x.geometry);visit(x.material);x.children.forEach(visit);if(x.isInstancedMesh)x.dispose();return}
      if(x.isMaterial){visit(x.uniforms);x.dispose();return}
      if(x instanceof Map||x instanceof Set)x.forEach(visit)
      else if(!x.isMatrix4&&!(x instanceof EventTarget))Object.values(x).forEach(visit)
    }
    g.villages?.dispose()
    visit(g)
    scene.clear();g.keys.clear();g.chunks.clear()
    r.setRenderTarget(null);r.info.autoReset=true
    if(q.has('test'))delete window.passCosts
    if(studio){delete window.scenic;delete window.meter;delete window.animateStudy;delete window.studioReady}
 }
 return {frame,ready,resize,dispose,inspect}
}
