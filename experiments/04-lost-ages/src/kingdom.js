import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {objects,END,height,mouthOpen,CROSSING} from './desert.js'
import {loadCar} from './car.js'
import {pyramids} from './pyramids.js'
import {valley} from './valley.js'
import {walker} from './walker.js'
import {wind} from './wind.js'

function sculptedSand(map,normalMap){
  const material=new T.MeshStandardMaterial({map,normalMap,color:0xe1ac76,normalScale:new T.Vector2(.41,.41),roughness:.9})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 ground;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ground=position;')
    shader.fragmentShader='varying vec3 ground;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 sand=ground.xz;
      vec2 grain=texture2D(map,sand*.74).rg;
      float rock=texture2D(map,sand*.053).g;
      float weather=texture2D(map,sand*.017).r;
      float ridge=sand.y+.41*sand.x+sin(sand.x*.86)*.21+sin(sand.x*.24+sand.y*.38)*.66;
      float phase=ridge*24.+sin(sand.x*2.6)*.31+1.2*rock;
      float light=(sin(phase)+.32*sin(phase*2.))*(1.-smoothstep(.45,3.1,fwidth(phase)));
      float detail=1.-smoothstep(3.,42.,length(ground-cameraPosition));
      float grit=smoothstep(.5,.79,grain.g);
      float streaks=smoothstep(.18,.86,weather+.4*rock);
      vec3 ochre=mix(vec3(.73,.52,.37),vec3(1.,.93,.85),streaks);
      diffuseColor.rgb*=ochre*(.32+weather*.61+rock*.57+grain.r*.39+grit*.3)
         *(1.+light*detail*.24*(.58+rock));
      float portal=1.-smoothstep(11.,18.,ground.z+${END}.);
      diffuseColor.rgb*=1.-portal*(1.-smoothstep(7.,9.,abs(ground.x)))*.92;
    `)
  }
  // Tile the desert so the frustum rejects the valley behind the driver.
  const valley=new T.Group()
  for(let k=-1;k<=Math.ceil(END/200);k++)for(let j=-2;j<2;j++){
    const g=new T.PlaneGeometry(240,200,120,100).rotateX(-Math.PI/2).translate(120+240*j,0,-100-200*k)
    const {position:p,uv}=g.attributes
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),s=-p.getZ(i)
      p.setY(i,height(x,s))
      uv.setXY(i,x*.24,s*.24)
    }
    g.computeVertexNormals()
    const patch=new T.Mesh(g,material)
    patch.receiveShadow=true
    patch.userData.s=100+200*k
    valley.add(patch)
  }
  return valley
}
function sandstone(material,stone,grain,blocks=false){
  const m=material.clone()
  m.roughness=.84
  if(m.name==='Gold'){m.roughness=.59;m.metalness=.61}
  m.customProgramCacheKey=()=>blocks?'blocks':'stone'
  m.onBeforeCompile=shader=>{
    shader.uniforms.mineral={value:stone}
    shader.uniforms.relief={value:grain}
    shader.vertexShader='varying vec3 vStone,vNorm;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vStone=position; vNorm=normal;
      #ifdef USE_INSTANCING
      vStone=(instanceMatrix*vec4(position,1.)).xyz;
      #endif
    `)
    shader.fragmentShader='uniform sampler2D mineral,relief; varying vec3 vStone,vNorm;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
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
      diffuseColor.rgb*=mix(.52,1.,smoothstep(0.,4.,vStone.y));
    `).replace('#include <normal_fragment_maps>',`
      vec2 weather=texture2D(relief,(p.xy+p.zy*vec2(.56,.06))*1.87).xy-.5;
      normal=normalize(normal+vec3(weather*.43,0.));
    `)
  }
  return m
}
function monuments(scene,gltf,noise,rock,grain,block,joints){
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
  const masonry=sandstone(new T.MeshStandardMaterial({color:0xf8dfbf}),block,joints,true)
  const gold=new T.MeshStandardMaterial({color:0xdfa047,roughness:.37,metalness:.74})
  const lod=pyramids(scene,objects,block,joints,rock)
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
    water(time)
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
  const [gltf,animal,car,sky,noise,...maps]=await Promise.all([
    new GLTFLoader().loadAsync('./colossi.glb'),new GLTFLoader().loadAsync('./walker.glb'),loadCar(model),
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
  const air={duneSky:{value:sky},gust:{value:0},clock:{value:0},wisps:{value:noise}}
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
      uniform float gust,clock; uniform sampler2D wisps;
      void main(){
        vec3 d=normalize(dir);
        float v=.5+asin(clamp(d.y*.72,-1.,1.))/3.141593;
        vec2 uv=vec2(fract(.5+(atan(d.z,d.x)+2.74)/6.283185),v);
        vec3 sun=normalize(vec3(-170.,81.,-245.));
        float glow=max(dot(d,sun),0.);
        vec2 wind=d.xz/(.09+max(d.y,0.))*.21+clock*.001;
        float curl=texture2D(wisps,wind*.53).g;
        float mist=texture2D(wisps,wind*vec2(.56,1.56)+curl*.14).r;
        vec3 colour=mix(vec3(.86,.49,.27),vec3(.081,.092,.104),smoothstep(-.06,.44,d.y));
        colour+=min(vec3(1.3),texture2D(duneSky,uv).rgb)*vec3(.042,.037,.024);
        colour+=vec3(.26,.175,.118)*smoothstep(.32,.83,mist*.67+curl*.33);
        colour+=vec3(2.05,.9,.29)*pow(glow,26.)+vec3(5.,2.6,1.18)*pow(glow,540.);
        colour+=vec3(18.,13.,8.)*smoothstep(.99983,.99989,glow);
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
  const ambient=new T.HemisphereLight(0xb5c0ca,0xc98751,.72)
  scene.add(sun,sun.target,ambient)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(mobile?1536:2048)
  Object.assign(sun.shadow.camera,{left:-112,right:112,bottom:-112,top:112,near:2,far:690})
  sun.shadow.radius=2.5
  sun.shadow.bias=-.00019
  sun.shadow.normalBias=.067
  scene.fog=new T.FogExp2(0xdfa871,.00265)
  const terrain=sculptedSand(...maps)
  scene.add(terrain,car.root)
  // Update the contact shadows during travel and near animated geometry.
  car.root.traverse(o=>o.castShadow=!!o.isMesh&&!o.material.transparent)
  const updateCity=monuments(scene,gltf,noise,...maps.slice(2))
  const stride=walker(scene,animal,noise)
  const animate=wind(scene,noise,mobile)
  const look=new T.Vector3()
  return (d,dt,brake,wide)=>{
    const {x,s,h,time,speed,storm}=d
    const fx=Math.sin(h),fs=Math.cos(h)
    updateCity(x,s,time)
    stride(d)
    const ground=height(x,s)
    const grade=(height(x+fx*1.4,s+fs*1.4)-height(x-fx*1.4,s-fs*1.4))/2.8
    const cross=(height(x+fs,s-fx)-height(x-fs,s+fx))*.5
    car.root.position.set(x,ground+.04,-s)
    car.root.rotation.set(Math.atan(grade),-h,Math.atan(cross)+d.steer*d.slip*.045,'YXZ')
    car.update(speed,d.steer,brake,dt)
    for(const patch of terrain.children)patch.visible=Math.abs(s-patch.userData.s)<970
    const sunX=Math.round(x/32)*32,sunZ=-Math.round(s/32)*32-28
    if(lastX!==sunX||lastZ!==sunZ||speed>.02||s>END-155||Math.abs(s-CROSSING)<180){
      r.shadowMap.needsUpdate=true
      lastX=sunX;lastZ=sunZ
    }
    sun.position.set(sunX-170,81,sunZ-245)
    sun.target.position.set(sunX,0,sunZ)
    scene.fog.density=.00265+storm*.034
    air.clock.value=time
    air.gust.value=storm
    sun.intensity=5.15-storm*4.38
    const dist=wide?11:7.95
    const yaw=h-(limited?0:d.steer*d.slip*.24)
    const cx=x-dist*Math.sin(yaw),cs=s-dist*Math.cos(yaw)
    camera.position.set(cx,Math.max(height(cx,cs)+1.65,ground+(wide?4.75:2.79)-grade*4.8),-cs)
    look.set(x+fx*10,ground+1.21+grade*5,-s-fs*10)
    camera.lookAt(look)
    camera.rotateX(.045)
    camera.fov=(wide?65:53)+(limited?0:speed*.136)
    camera.updateProjectionMatrix()
    animate(d,dt,limited)
    r.render(scene,camera)
  }
}
