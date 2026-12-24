import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {objects,END,height,mouthOpen,CROSSING} from './desert.js'
import {loadCar} from './car.js'
import {pyramids} from './pyramids.js'
import {valley} from './valley.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {exposure} from './exposure.js'
import {walker} from './walker.js'
import {wind} from './wind.js'

function bakeHorizon(){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./horizon.worker.js',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{worker.terminate();resolve(data)}
    worker.onerror=event=>{worker.terminate();reject(new Error(event.message))}
  })
}

function sculptedSand({grid,width},map,normalMap){
  const material=new T.MeshStandardMaterial({map,normalMap,color:0xe2b683,vertexColors:true,normalScale:new T.Vector2(.24,.24),roughness:.9})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 ground;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ground=position;')
    shader.fragmentShader='varying vec3 ground;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 sand=ground.xz;
      vec2 grain=texture2D(map,sand*.74).rg;
      float rock=texture2D(map,sand*.053).g;
      float weather=texture2D(map,sand*.017).r;
      // Two crossing ripple systems. On the lee faces the wind shifts
      // direction and ripples branch before fading below pixel scale.
      float ridge=sand.y+.41*sand.x+sin(sand.x*.86+sand.y*.28)*.24+sin(sand.x*.24+sand.y*.38)*.61;
      float swale=texture2D(map,sand*vec2(.012,.003)).r;
      float mineral=texture2D(map,sand*vec2(.0014,.0043)+swale*.023).r;
      float bend=texture2D(map,sand*vec2(.022,.017)).g;
      float phase=ridge*19.+sin(sand.x*2.6)*.43+1.4*rock+5.*swale+7.*bend;
      float crosswind=phase*1.31-sand.x*6.+1.43*sin(sand.y*1.34);
      float secondary=smoothstep(.22,.76,bend*.64+weather*.36)*.68;
      float drift=smoothstep(.19,.72,swale*.5+mineral*.5);
      float flutes=1.-smoothstep(.48,3.15,fwidth(phase));
      float light=mix(sin(phase)+.27*sin(phase*2.),sin(crosswind),secondary)*flutes;
      float detail=1.-smoothstep(3.,42.,length(ground-cameraPosition));
      float grit=smoothstep(.5,.79,grain.g);
      float streaks=smoothstep(.18,.86,weather+.4*rock);
      vec3 ochre=mix(vec3(.52,.34,.24),vec3(1.19,1.06,.87),drift*.68+streaks*.32);
      diffuseColor.rgb*=ochre*(.32+weather*.61+rock*.57+grain.r*.39+grit*.3)
         *(1.+light*detail*.24*(.58+rock));
      float strata=texture2D(map,sand*vec2(.002,.016)+vec2(.07*swale,.005*ground.y)).g;
      diffuseColor.rgb*=mix(vec3(.74,.77,.84),vec3(1.17,1.23,1.28),smoothstep(.16,.82,strata));
      float damp=smoothstep(.42,.71,weather)*smoothstep(.34,.6,grain.g);
      diffuseColor.rgb*=1.-.28*damp;
      float portal=1.-smoothstep(11.,18.,ground.z+${END}.);
      diffuseColor.rgb*=1.-portal*(1.-smoothstep(7.,9.,abs(ground.x)))*.92;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float facet=mix(cos(phase)+.36*cos(phase*2.),cos(crosswind),secondary)*flutes;
      normal=normalize(normal+mat3(viewMatrix)*vec3(.41,0.,1.)*facet*detail*.083);
    `).replace('#include <opaque_fragment>',`
      // Fine grains suspended above a distant slipface scatter the backlight
      // along the crest. The immediate driving surface stays dark and crisp.
      vec3 viewDir=normalize(cameraPosition-ground);
      float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      float towardSun=max(0.,dot(-viewDir,normalize(vec3(-170.,81.,-245.))));
      float glint=pow(grazing,4.)*pow(towardSun,5.)*smoothstep(19.,95.,length(cameraPosition-ground));
      outgoingLight+=vec3(.102,.051,.021)*glint*(.36+weather);
      #include <opaque_fragment>
    `)
  }
  // Tile the desert so the frustum rejects the valley behind the driver.
  const valley=new T.Group()
  for(let k=-1;k<=Math.ceil(END/200);k++)for(let j=-2;j<2;j++){
    const g=new T.PlaneGeometry(240,200,120,100).rotateX(-Math.PI/2).translate(120+240*j,0,-100-200*k)
    const {position:p,uv,normal}=g.attributes
    const tone=new T.BufferAttribute(new Float32Array(p.count*3),3)
    g.setAttribute('color',tone)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),s=-p.getZ(i)
      const u=(x+480)/2,z=(s+200)/2,n=z*width+u
      const y=grid[4*n]
      p.setY(i,y)
      const nx=grid[n*4+1],nz=grid[n*4+2],shade=grid[n*4+3]
      normal.setXYZ(i,nx,Math.sqrt(Math.max(0,1-nx*nx-nz*nz)),nz)
      tone.setXYZ(i,1-.47*shade,1-.425*shade,1-.38*shade)
      uv.setXY(i,x*.24,s*.24)
    }
    const patch=new T.Mesh(g,material)
    patch.receiveShadow=true
    patch.userData.s=100+200*k
    valley.add(patch)
  }
  return valley
}
function sandstone(material,stone,grain,blocks=false,erosion=stone){
  const m=material.clone()
  m.roughness=.84
  if(m.name==='Gold'){m.roughness=.59;m.metalness=.61}
  m.customProgramCacheKey=()=>blocks?'blocks':'stone'
  m.onBeforeCompile=shader=>{
    shader.uniforms.erosion={value:erosion}
    shader.uniforms.mineral={value:stone}
    shader.uniforms.relief={value:grain}
    shader.vertexShader='varying vec3 vStone,vNorm;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vStone=position; vNorm=normal;
      #ifdef USE_INSTANCING
      vStone=(instanceMatrix*vec4(position,1.)).xyz;
      #endif
    `)
    shader.fragmentShader='uniform sampler2D mineral,relief,erosion; varying vec3 vStone,vNorm;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 w=pow(abs(normalize(vNorm)),vec3(4.));
      w/=max(.0001,w.x+w.y+w.z);
      vec3 p=vStone*${blocks?'.13':'.151'};
      vec3 rock=texture2D(mineral,p.zy).rgb*w.x+texture2D(mineral,p.xz).rgb*w.y+texture2D(mineral,p.xy).rgb*w.z;
      float weathering=texture2D(mineral,(p.xy+p.z*.37)*.29).g;
      float patina=smoothstep(.18,.65,weathering*.54+rock.g*.73);
      diffuseColor.rgb*=mix(vec3(.53,.51,.54),vec3(1.23,1.12,.96),patina);
      // Stone close to the sand is scoured. Recessed areas keep a cold stain.
      float stains=texture2D(mineral,p.xy*vec2(.92,.19)+p.z*.41).b;
      diffuseColor.rgb*=.75+.45*stains;
      float course=fract(vStone.y*.72+.035*weathering);
      float groove=(1.-smoothstep(.002,.027,abs(course-.5)))*(1.-smoothstep(.018,.19,fwidth(vStone.y)));
      diffuseColor.rgb*=(.22+rock*1.21+.41*weathering)*(1.-.24*groove);
      diffuseColor.rgb*=mix(.62,1.,smoothstep(-1.,4.,vStone.y));
      #ifdef USE_INSTANCING
        vec2 face=vec2(vStone.x+vStone.z,vStone.y);
        float soot=texture2D(erosion,face*vec2(.06,.009)).g;
        float salt=texture2D(erosion,face*.021).r;
        float scour=texture2D(erosion,face*.33+soot*.018).g;
        float exposed=smoothstep(.16,.53,soot*.47+salt*.27+scour*.51);
        diffuseColor.rgb*=mix(vec3(.64,.53,.48),vec3(1.74,1.69,1.49),exposed);
        float edge=fract(face.x*.21+floor(face.y*.72+.5)*.46+.015*scour);
        float cut=(1.-smoothstep(.002,.024,abs(edge-.5)))*(1.-smoothstep(.012,.09,fwidth(face.x*.21)));
        // Soot settles streakily in the damp joint. Bleached lower lips
        // and a different quarry tone per stone break up the big facades.
        float bleed=texture2D(erosion,face*vec2(.29,.024)+salt*.06).g;
        float exposedLip=smoothstep(.48,.53,course)*(1.-smoothstep(.55,.61,course));
        float batch=floor(face.y*.72+.5);
        float blockId=floor(face.x*.21+batch*.46+.5);
        float fleck=fract(sin(batch*73.1+blockId*67.3)*1874.39);
        diffuseColor.rgb*=mix(.78,1.31,bleed)*(.86+.27*fleck+.21*exposedLip)*(1.-.41*cut);
      #endif
    `).replace('#include <normal_fragment_maps>',`
      vec2 weather=texture2D(relief,(p.xy+p.zy*vec2(.56,.06))*1.87).xy-.5;
      normal=normalize(normal+vec3(weather*.43,0.));
    `)
  }
  return m
}
function monuments(scene,gltf,noise,shapes,rock,grain,block,joints){
  const source=gltf.scene, groups={}
  for(const key of ['Gate','Sphinx','Pharaoh','Seal']){
    const base=source.getObjectByName(key)
    base.traverse(o=>{
      if(o.isMesh){
        o.material=sandstone(o.material,rock,grain)
        o.material.vertexColors=!!o.geometry.attributes.color
        const colours={Sandstone:0xefd9bf,Gold:0xb59371,Shadow:0x45372e,Lapis:0x9e8871}
        if(colours[o.material.name])o.material.color.setHex(colours[o.material.name])
        o.castShadow=o.receiveShadow=true
      }
    })
    groups[key]=base
  }
  const masonry=sandstone(new T.MeshStandardMaterial({color:0xffe6c3}),block,joints,true,rock)
  const gold=new T.MeshStandardMaterial({color:0xdfa047,roughness:.37,metalness:.74})
  const lod=pyramids(scene,objects,block,joints,rock,shapes)
  const water=valley(scene,masonry,gold,noise)
  for(const o of objects){
    if(!groups[o.type]&&o.type!=='Obelisk')continue
    let obj
    if(o.type==='Obelisk'){
      obj=new T.Group()
      for(const [y,r,h,mat] of [[10,2.8,24,masonry],[23,1.9,3,gold]]){
        const m=new T.Mesh(new T.CylinderGeometry(y===23?0:1.94,r,h,4).rotateY(.785).translate(0,y,0),mat)
        m.castShadow=m.receiveShadow=true
        obj.add(m)
      }
    }else obj=groups[o.type].clone()
    obj.position.set(o.x,height(o.x,o.s)-(o.type==='Sphinx'?2.1:1.35),-o.s)
    obj.rotation.y=o.rot
    obj.scale.setScalar(o.scale)
    scene.add(obj)
  }
  const gate=groups.Gate.clone(),seal=groups.Seal.clone()
  gate.position.set(0,8.06,-END)
  seal.position.copy(gate.position)
  scene.add(gate,seal)
  return (x,s,time)=>{
    lod(x,s)
    water(s,time)
    seal.position.y=gate.position.y-13*mouthOpen(x,s)
  }
}

export async function kingdom(canvas,model,limited){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.1,1950)
  r.toneMapping=T.ACESFilmicToneMapping
  r.toneMappingExposure=.84
  r.shadowMap.enabled=true
  r.shadowMap.type=T.PCFShadowMap
  r.shadowMap.autoUpdate=false
  let lastX=Infinity,lastZ=Infinity
  const mobile=matchMedia('(pointer:coarse)').matches
  const resize=()=>{
    const {clientWidth:w,clientHeight:h}=canvas
    if(!w||!h)return
    camera.aspect=w/h
    r.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((mobile?940000:2320000)/(w*h))))
    r.setSize(w,h,false)
  }
  new ResizeObserver(resize).observe(canvas);resize()
  const loader=new T.TextureLoader()
  const files=['sand_03','sandstone_cracks','large_sandstone_blocks'].flatMap(id=>['Diffuse','nor_gl'].map(type=>id+'-'+type+'.jpg'))
  const [horizon,gltf,animal,initialCar,sky,noise,...maps]=await Promise.all([
    bakeHorizon(),
    new GLTFLoader().loadAsync('./colossi.glb'),new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./dromedary.glb'),loadCar(model),
    new HDRLoader().loadAsync('./sunset.hdr'),loader.loadAsync('./wear.webp'),
    ...files.map(name=>loader.loadAsync('./'+name))
  ])
  maps.forEach((t,i)=>{
    if(i%2===0)t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=6
  })
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  sky.mapping=T.EquirectangularReflectionMapping
  scene.environment=sky
  scene.environmentIntensity=.39
  // The HDR sun is at u=.600 in the capture. Tilt it down through the
  // mineral haze, keeping its azimuth consistent with the sand shadows.
  scene.environmentRotation.y=2.74
  const air={orbit:{value:0},eclipse:{value:0},duneSky:{value:sky},gust:{value:0},clock:{value:0},wisps:{value:noise}}
  const dome=new T.Mesh(new T.SphereGeometry(1620,40,24),new T.ShaderMaterial({
    uniforms:air,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      }`,
    fragmentShader:`
      varying vec3 dir;
      uniform sampler2D duneSky;
      uniform float gust,clock,eclipse,orbit; uniform sampler2D wisps;
      void main(){
        vec3 d=normalize(dir);
        float v=.5+asin(clamp(d.y*.72,-1.,1.))/3.141593;
        vec2 uv=vec2(fract(.5+(atan(d.z,d.x)+2.74)/6.283185),v);
        vec3 sun=normalize(vec3(-170.,81.,-245.));
        float glow=max(dot(d,sun),0.);
        vec2 wind=d.xz/(.09+max(d.y,0.))*.21+clock*.001;
        float curl=texture2D(wisps,wind*.53).g;
        float mist=texture2D(wisps,wind*vec2(.56,1.56)+curl*.14).r;
        vec2 belt=d.xz/max(.22,.26+d.y)*.33+vec2(clock*.0013,.01);
        float bank=texture2D(wisps,belt+curl*.031).r;
        float rolling=texture2D(wisps,belt*2.8+bank*.16).g;
        float edge=texture2D(wisps,belt*8.+rolling*.18).g;
        float front=smoothstep(.46,.71,bank*.6+rolling*.3+edge*.1+.22*d.y);
        float veil=mix(1.,.18,front);
        vec3 colour=mix(vec3(.86,.49,.27),vec3(.081,.092,.104),smoothstep(-.06,.44,d.y));
        colour+=min(vec3(1.3),texture2D(duneSky,uv).rgb)*vec3(.042,.037,.024);
        colour+=vec3(.26,.175,.118)*smoothstep(.32,.83,mist*.67+curl*.33);
        colour=mix(colour,vec3(.103,.078,.063)+vec3(.23,.12,.053)*edge,front*.88);
        colour+=veil*(vec3(2.05,.9,.29)*pow(glow,26.)+vec3(5.,2.6,1.18)*pow(glow,540.));
        // Only a few hundred metres of the valley see the eclipse. Preserve
        // the penumbra and the dusty red rim behind the high cloud cover.
        float corona=exp(-abs(length(d-sun)-.031)*208.);
        float solarDisc=smoothstep(.9997,.99983,glow);
        colour+=veil*vec3(18.,13.,8.)*solarDisc;
        vec3 crescent=colour*vec3(1.,.43,.29)+vec3(4.,.64,.15)*corona;
        vec3 occluder=normalize(sun+vec3(-.821,.18,.57)*orbit+vec3(0.,.002,0.));
        float lunarDisc=1.-smoothstep(.023,.025,length(d-occluder));
        vec3 lunar=mix(vec3(.046,.037,.038),vec3(.37,.12,.065),1.-veil);
        colour=mix(colour,crescent,eclipse);
        colour=mix(colour,lunar,lunarDisc*smoothstep(0.,.14,eclipse));
        vec3 air=vec3(.83,.399,.17);
        colour=mix(air,colour,smoothstep(-.025,.16,d.y));
        colour=mix(colour,air,clamp(gust*1.75,0.,1.));
        gl_FragColor=vec4(colour,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  dome.frustumCulled=false
  scene.add(dome)
  const sun=new T.DirectionalLight(0xffd699,5.15)
  const ambient=new T.HemisphereLight(0xc4cfe1,0xe89956,1.07)
  sun.name='LGT_Key_Sunset'
  ambient.name='LGT_Fill_SandAndSky'
  scene.add(sun,sun.target,ambient)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(mobile?1536:2048)
  Object.assign(sun.shadow.camera,{left:-112,right:112,bottom:-112,top:112,near:2,far:690})
  sun.shadow.radius=2.5
  sun.shadow.bias=-.00019
  sun.shadow.normalBias=.067
  scene.fog=new T.FogExp2(0xc58e60,.00237)
  const terrain=sculptedSand(horizon,...maps)
  let car=initialCar
  const garage=new Map([[model,car]])
  async function changeVehicle(id){
    if(!garage.has(id)){
      const next=await loadCar(id)
      next.root.traverse(o=>o.castShadow=!!o.isMesh&&!o.material.transparent)
      garage.set(id,next)
    }
    scene.remove(car.root)
    car=garage.get(id)
    model=id
    scene.add(car.root)
    r.shadowMap.needsUpdate=true
  }
  scene.add(terrain,car.root)
  // Update the contact shadows during travel and near animated geometry.
  car.root.traverse(o=>o.castShadow=!!o.isMesh&&!o.material.transparent)
  const updateCity=monuments(scene,gltf,noise,horizon.masonry,...maps.slice(2))
  const stride=walker(scene,animal,noise)
  const film=exposure(r,scene,camera,noise,mobile,limited)
  const animate=wind(scene,noise,mobile)
  const look=new T.Vector3()
  const eclipseLight=new T.Color(0xff8151),eclipseDust=new T.Color(0xa6553b)
  const eye=new T.Vector3(),rotation=new T.Quaternion()
  function draw(d,dt,brake,wide){
    const {x,s,h,time,speed,storm}=d
    const fx=Math.sin(h),fs=Math.cos(h)
    updateCity(x,s,time)
    stride(d)
    const emergence=d.fromRift&&!limited?1-T.MathUtils.smoothstep(time,.18,1.95):0
    const ground=height(x,s)
    const grade=(height(x+fx*1.4,s+fs*1.4)-height(x-fx*1.4,s-fs*1.4))/2.8
    const cross=(height(x+fs,s-fx)-height(x-fs,s+fx))*.5
    car.root.position.set(x,ground+.04,-s)
    car.root.rotation.set(Math.atan(grade),-h,Math.atan(cross)+d.steer*d.slip*.045,'YXZ')
    if(d.paperLens&&time===0&&Number.isFinite(d.paperLens.travel))car.setTravel(d.paperLens.travel)
    car.damage?.sync(d)
    car.update(speed,d.steer,brake,dt)
    for(const patch of terrain.children)patch.visible=Math.abs(s-patch.userData.s)<970
    const sunX=Math.round(x/32)*32,sunZ=-Math.round(s/32)*32-28
    if(lastX!==sunX||lastZ!==sunZ||speed>.02||s>END-155||Math.abs(s-CROSSING)<180){
      r.shadowMap.needsUpdate=true
      lastX=sunX;lastZ=sunZ
    }
    sun.position.set(sunX-170,81,sunZ-245)
    sun.target.position.set(sunX,0,sunZ)
    scene.fog.density=.00237+storm*.034
    air.clock.value=time
    air.gust.value=storm
    const shadowBand=T.MathUtils.smoothstep(Math.sin(s*.0057+x*.004+time*.038-.39),.06,1)
    const eclipse=1-T.MathUtils.smoothstep(Math.abs(s-1750),51,176)
    air.eclipse.value=eclipse
    air.orbit.value=T.MathUtils.clamp((s-1750)*.00045,-.1,.1)
    sun.color.setHex(0xffda9f).lerp(eclipseLight,eclipse*.87)
    sun.intensity=(5.68-2.32*shadowBand)*(1-storm*.86)*(1-.55*eclipse)
    ambient.intensity=1.07-.22*eclipse
    scene.fog.color.setHex(0xc58e60).lerp(eclipseDust,eclipse)
    scene.environmentIntensity=.39-.135*shadowBand-.15*storm
    // Move into the shade of the lintel before reaching the portal plane.
    const shade=T.MathUtils.smoothstep(s,END-19,END-1)*(1-T.MathUtils.smoothstep(Math.abs(x),6,10))
    scene.environmentIntensity*=1-.73*shade
    ambient.intensity*=1-.54*shade
    sun.intensity*=1-.92*shade
    const lift=model==='rift'?2.12:model==='kestrel'?.58:0
    const dist=(wide?11:7.95)+lift*1.78
    const yaw=h-(limited?0:d.steer*d.slip*.24)
    const cx=x-dist*Math.sin(yaw),cs=s-dist*Math.cos(yaw)
    camera.position.set(cx,Math.max(height(cx,cs)+1.65,ground+lift+(wide?4.75:2.79)-grade*4.8),-cs)
    look.set(x+fx*10,ground+1.21+lift*.54+grade*5,-s-fs*10)
    camera.lookAt(look)
    camera.rotateX(.045)
    camera.fov=emergence*14+(wide?65:53)+(limited?0:speed*.136)
    if(d.bonnet){
      // Stay ahead of the windscreen. An interior-to-chase interpolation
      // through an opaque roof would cover the road.
      camera.position.set(0,1.17+lift,-1.12).applyQuaternion(car.root.quaternion).add(car.root.position)
      camera.quaternion.copy(car.root.quaternion)
      camera.rotateX(-.04)
      camera.fov=64+Math.min(6,speed*.09)
    }
    const lens=d.paperLens
    if(lens){
      const duration=limited?.6:1.9
      if(time>=duration||wide!==d.paperView)delete d.paperLens
      else{
        const weight=1-T.MathUtils.smoothstep(time,.16,duration)
        eye.fromArray(lens.eye)
        if(d.bonnet)eye.z=Math.min(-.68,eye.z)
        eye.applyQuaternion(car.root.quaternion).add(car.root.position)
        rotation.fromArray(lens.rotation).premultiply(car.root.quaternion)
        camera.position.lerp(eye,weight)
        camera.quaternion.slerp(rotation,weight)
        camera.fov=T.MathUtils.lerp(camera.fov,lens.fov,weight)
      }
    }
    camera.updateProjectionMatrix()
    animate(d,dt,limited)
    film(d)
    if(d.finished){
      const q=car.root.quaternion.clone().invert()
      d.lens={eye:camera.position.clone().sub(car.root.position).applyQuaternion(q).toArray(),
        rotation:q.multiply(camera.quaternion).toArray(),fov:camera.fov,travel:car.travel}
    }
  }
  return Object.assign(draw,{changeVehicle})
}
