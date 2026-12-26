import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {offset,mouth,join} from './passage.ts'
import {archiveLens,boreLight} from './vault.mjs'
import {prime,budget,breathe,drain} from './prepare-view.mjs'

async function vault(){
 const [map,asset]=await Promise.all([
   new T.TextureLoader().loadAsync('./grove/stone.webp'),
   new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./sun-gallery.glb')
 ])
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=4
 const mesh=asset.scene.getObjectByName('SunGallery')
 if(!mesh?.geometry.attributes._section)throw Error('Missing gallery surface coordinates')
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{stone:{value:map},clock:{value:0}},vertexShader:`
   attribute vec3 _section;
   varying vec3 local;
   varying vec2 st;
   varying float depth;
   void main(){
     local=_section; st=uv;
     vec4 p=modelViewMatrix*vec4(position,1.);
     depth=-p.z;
     gl_Position=projectionMatrix*p;
   }`,fragmentShader:`
   uniform sampler2D stone;
   uniform float clock;
   varying vec3 local;
   varying vec2 st;
   varying float depth;
   float band(float d,float width){
     float aa=clamp(fwidth(d)*.62,.002,.07);
     return 1.-smoothstep(width-aa,width+aa,abs(d));
   }
   void main(){
     float x=abs(local.x),y=local.y,k=local.z,t=st.y;
     float dusk=smoothstep(178.,240.,t);
     float cool=smoothstep(85.,193.,t)*(1.-dusk);
     float bay=mod(t+4.,12.)-6.;
     vec3 rock=texture2D(stone,st*.287).rgb;
     float grain=dot(rock,vec3(.29,.58,.13));
     float salt=texture2D(stone,st.yx*.073).g;
     float row=floor(st.x/.67);
     vec2 seam=abs(fract(vec2(st.x/.67,st.y/1.48+.5*mod(row,2.))+.5)-.5);
     float groove=min(seam.x,seam.y);
     float ao=.56+.44*smoothstep(.002,.032,groove);
     float glint=.24*band(groove-.041,.009);
     vec3 limestone=mix(vec3(.91,.65,.41),vec3(.48,.55,.48),cool);
     vec3 bronze=vec3(1.4,.70,.155);
     vec3 slate=vec3(.044,.145,.17);
     vec3 base=limestone;
     float inlay=0.;
     if(k<.5){
       float track=1.-smoothstep(.22,.67,abs(x-1.13));
       base*=.70+.09*track-.39*smoothstep(3.6,5.6,x);
       inlay=band(x-4.12,.043)+.57*band(x-3.96,.014);
       base=mix(base,bronze,inlay*.63);
     }else if(k<2.5){
       if(k>1.5){
         base*=.57;
         base=mix(base,bronze,band(abs(bay)-5.12,.075));
       }
       float border=abs(y-2.);
       float pattern=abs(fract(st.y*.94)-.5)-abs((y-2.)*.91);
       base=mix(base,slate,band(border,.51));
       base=mix(base,bronze,max(band(border-.48,.039),band(border-.36,.013)));
       base+=bronze*band(pattern,.041)*band(border,.34)*.69;
       base*=.55+.45*smoothstep(.15,1.28,y);
     }else{
       base=slate*.83+limestone*.25;
       base+=bronze*band(y-.32,.046);
     }
     float shaft=exp(-abs(bay)*.37);
     float lamp=exp(-.33*bay*bay-.47*(y-1.85)*(y-1.85)-.15*pow(max(0.,5.6-x),2.));
     float flare=1.+.04*sin(clock*4.2+t*.23)+.02*sin(clock*8.7);
     vec3 fire=mix(vec3(1.,.49,.156),vec3(.47,.97,.81),cool*.86);
     vec3 light=vec3(.17,.19,.23)+fire*(.55*shaft+lamp*2.45*flare);
     light+=vec3(1.,.73,.36)*.85*(1.-smoothstep(-7.,14.,t));
     float detail=.34+.92*grain+.30*salt;
     light*=1.-.48*dusk;
     vec3 c=base*light*(ao+glint)*detail*detail;
     c+=fire*(inlay*.29+.10*lamp);
     if(k>3.5){
       float grille=max(band(abs(bay)-.45,.055),max(band(abs(y-1.91)-.51,.048),band(y-1.91,.024)));
       float lens=band(y-1.91,.689)*(1.-grille);
       c=bronze*(.08+grain*.28)+fire*lens*(1.24+flare-abs(bay))*(1.-.68*dusk);
     }
     c*=1.-.42*dusk;
     c+=mix(vec3(.36,.18,.075),vec3(.14,.28,.23),cool)*.28*smoothstep(10.,83.,depth);
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`})
 mesh.material.dispose()
 mesh.material=mat
 return mesh
}

// The terrain shaders use authored world coordinates. Transform the view
// only. Neither the car body nor its Jolt suspension is moved at the join.
export function passageView(forest,r,camera,cameras,car,shade,lamps,jungle){
 const params=new URLSearchParams(location.search),native=params.has('native')
 const sand=new T.Scene(),hall=new T.Scene()
 sand.environment=hall.environment=forest.environment
 const fill=new T.HemisphereLight(0xffdbac,0x63565a,1.2)
 const key=new T.DirectionalLight(0xffda98,1.65)
 key.position.set(-2,5,2)
 hall.add(key,fill)
 let lightCar,tube,draw,seconds=0,s=0,stage='',primed=false,warmed=false
 // Keep the same material keys during forest compilation and the first
 // hidden drive. Installing the bore shader afterwards invalidates every
 // warmed coat and wheel just before the driver's next chapter.
 const wild=jungle(forest,r,camera,cameras,car,shade,lamps,()=>{lightCar=boreLight(car,true)})
 const size=()=>[r.domElement.width,r.domElement.height]
 function desertSize(){
   const factor=native?1:Math.min(1,Math.sqrt(921600/(innerWidth*innerHeight)))
   r.setSize(Math.round(innerWidth*factor),Math.round(innerHeight*factor),false)
   camera.aspect=innerWidth/innerHeight
   camera.updateProjectionMatrix()
 }
 function resize(){
   wild.resize()
   if(stage!=='forest')desertSize()
 }
 function setStage(next){
   if(stage===next)return
   stage=next
   const inside=stage==='forest'
   r.shadowMap.enabled=stage==='ages'
   r.toneMapping=inside?T.NoToneMapping:T.ACESFilmicToneMapping
   r.toneMappingExposure=inside?1:.84
   camera.far=inside?6600:1950
   camera.updateProjectionMatrix()
   if(inside)wild.resize()
   else desertSize()
   if(stage==='ages'){
     sand.add(tube,car,shade)
     tube.position.copy(offset).negate()
   }else{
     hall.add(tube)
     tube.position.set(0,0,0)
   }
 }
 const ready=(async()=>{
   const kit=Promise.all([import('./sand.mjs'),vault()])
   await wild.ready
   const [source,mesh]=await kit
   tube=mesh
   setStage('ages')
   draw=await source.landscape(sand,r,camera,params.get('limited')==='1',offset.x)
   // The source GLB closes the back of the mouth with a solid shadow box.
   // Keep the independently animated seal and all of the face relief.
   const stop=sand.getObjectByName('SM_Gate_Shadow')
   if(!stop)throw Error('Sphinx back plate changed')
   stop.visible=false
   // The last row of overscan dunes begins exactly at the old endpoint.
   // Its far slope would rise through the ceiling when rounding the bend.
   sand.traverse(o=>{
     if(o.isMesh&&o.userData.s>mouth)o.layers.disableAll()
   })
   hall.environment=sand.environment
   hall.environmentRotation.copy(sand.environmentRotation)
   hall.environmentIntensity=.155
   fill.color.setHex(0xc4cfe1)
   key.position.set(-170,81,-245)
   key.intensity=.48
   // exposure.js draws into a linear target before grading. Compiling for
   // the canvas would link the wrong variants and block on the first draw.
   const plate=new T.WebGLRenderTarget(1,1)
   try{await prime(r,sand,camera,plate,4)}finally{plate.dispose()}
   // Compile the directly lit bore while the Tour is still preparing.
   setStage('gallery')
   hall.add(car,shade)
   await prime(r,hall,camera,null,4)
   await budget()
   setStage('ages')
 })()
 // While the iframe is still hidden, pay for the actual passes, including
 // the forest worker's initial strips, water, car probe and driver shaders.
 // Compiling materials alone leaves first-draw uploads on the critical path.
 async function warmBore(a){
   const eye=camera.position.clone(),look=camera.quaternion.clone()
   const body=car.position.clone(),ground=shade.position.clone()
   try{
     await budget()
     draw.primeCrossing()
     await drain(r)
     setStage('gallery')
     hall.add(car,shade)
     car.position.set(0,36.12,12)
     shade.position.set(0,36.05,12)
     camera.position.set(0,38.5,19)
     camera.lookAt(0,37,0)
     await budget()
     r.render(hall,camera)
     await drain(r)
     setStage('forest')
     forest.add(car,shade)
     for(const d of [116,8,0]){
       car.position.set(0,36.12,-d)
       shade.position.set(0,36.05,-d)
       camera.position.set(0,38.5,7-d)
       camera.lookAt(0,37,-d-16)
       await breathe()
       await budget()
       wild.frame({station:d,edge:'lost-ages/mouth'},a,0,true,true)
       await drain(r)
     }
     warmed=true
   }finally{
     camera.position.copy(eye);camera.quaternion.copy(look)
     car.position.copy(body);shade.position.copy(ground)
     setStage('ages')
   }
 }
 function frame(at,a,dt,snap,present){
   s=at.station
   lightCar(s-13)
   seconds+=dt
   const t=s-mouth,d=s-join
   if(!present&&d<10)return
   tube.material.uniforms.clock.value=seconds
   if(!warmed)throw Error('Sphinx view was not primed')
   // The chase view only sees masonry from here. Keep the desert for
   // rear look until the first bend has also hidden the entrance.
   if(t<40||(t<96&&(cameras.look.rear||cameras.look.enabled))){
     setStage('ages')
     if(car.parent!==sand)sand.add(car,shade)
     camera.position.sub(offset);car.position.sub(offset);shade.position.sub(offset)
     archiveLens(camera,cameras,a.speed,s-13)
     try{draw(s,a,seconds,dt)}finally{
       camera.position.add(offset);car.position.add(offset);shade.position.add(offset)
     }
     return
   }
   // Both landscapes are occluded at the first bend. Reveal the actual
   // forest through the far aperture before the second turn straightens.
   const behind=t>=147
   setStage(behind?'forest':'gallery')
   const foreground=d<3.6
   if(foreground){
     hall.add(car,shade)
     car.updateMatrixWorld()
   }else if(car.parent!==forest)forest.add(car,shade)
   if(behind){
     const near=camera.near
     if(camera.position.z>1&&foreground){
       camera.near=Math.max(near,camera.position.z-1)
       camera.updateProjectionMatrix()
     }
     try{
       wild.frame({station:Math.max(0,d),edge:at.edge},a,dt,snap||!primed,present)
       primed=true
     }finally{
       if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
     }
   }
   if(!present||d>28)return
   const auto=r.autoClear,mode=r.toneMapping,ev=r.toneMappingExposure
   try{
     // Reuse the exact projection and camera. Only clear depth in the
     // covered part, leaving the distant road and trees in the aperture.
     if(behind){r.autoClear=false;r.clearDepth()}
     r.toneMapping=T.ACESFilmicToneMapping
     r.toneMappingExposure=.84
     const pool=.5+.5*Math.cos((t-2)*Math.PI/6)
     const tail=T.MathUtils.smoothstep(t,192,240)
     fill.intensity=(.63+.22*pool)*(1-.77*tail)
     key.intensity=.44*(1-.85*tail)
     hall.environmentIntensity=(.095+.023*pool)*(1-.956*tail)
     r.render(hall,camera)
   }finally{r.autoClear=auto;r.toneMapping=mode;r.toneMappingExposure=ev}
 }
 return {ready,frame,resize,warmBore,inspect:()=>({station:s,size:size(),stage}),dispose(){
    tube?.geometry.dispose()
    tube?.material.uniforms.stone.value.dispose()
    tube?.material.dispose()
    sand.clear();hall.clear();wild.dispose()
    r.shadowMap.enabled=false
 }}
}
