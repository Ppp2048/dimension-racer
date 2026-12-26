import * as T from 'three'
import {CROSSING,height,walkerX} from './desert.js'

// In-place stride in model metres. Stance cancels forward root travel,
// then the toes leave the sand and swing about the carpus / hock.
export function walker(scene,gltf,grain){
  const animal=gltf.scene
  const scale=3.45
  animal.scale.setScalar(scale)
  scene.add(animal)
  const cycle={value:0},pads={value:Array.from({length:4},()=>new T.Vector3())}
  const deform=shader=>{
    Object.assign(shader.uniforms,{cycle,pads})
    shader.vertexShader='uniform float cycle; uniform vec3 pads[4];\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      bool front=position.x>0.;
      int leg=(front?2:0)+(position.z>0.?1:0);
      vec3 foot=pads[leg];
      float y=position.y;
      float tail=(1.-smoothstep(-.98,-.87,position.x));
      float limb=(1.-smoothstep(.94,1.33,y))*(1.-tail);
      float loading=smoothstep(.08,1.25,y);
      float head=smoothstep(.72,1.29,position.x);
      float bend=sin(3.14159*clamp((y-.09)/1.04,0.,1.));
      transformed.x+=limb*(foot.x*(1.-loading)+(front?1.:-1.)*bend*foot.z*.71);
      transformed.y+=limb*foot.y*(1.-loading)+.026*cos(cycle*2.)*loading;
      transformed.z+=.048*sin(cycle)*loading+.094*sin(cycle*.5)*tail;
      transformed.y+=head*.036*sin(2.*cycle-.6);
      transformed.x+=head*.026*cos(cycle*2.);
    `)
  }
  animal.traverse(m=>{
    if(!m.isMesh)return
    const hide=m.name!=='Eyes',locks=m.name==='Mane'
    m.material=new T.MeshStandardMaterial({side:locks?T.DoubleSide:T.FrontSide,vertexColors:hide,color:hide?0xffffff:0x211710,roughness:hide?.94:.39})
    m.material.onBeforeCompile=shader=>{
      deform(shader)
      if(!hide)return
      shader.uniforms.pelt={value:grain}
      shader.vertexShader='varying vec3 coat;\n'+shader.vertexShader.replace('#include <project_vertex>','coat=position;\n#include <project_vertex>')
      shader.fragmentShader='uniform sampler2D pelt; varying vec3 coat;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 uvCoat=coat.xy+coat.z*vec2(.6,.38);
        float comb=texture2D(pelt,uvCoat*.76).r;
        float hair=texture2D(pelt,uvCoat*vec2(3.41,.47)+vec2(.31*comb,0.)).g;
        diffuseColor.rgb*=.72+.49*hair+.17*comb;
      `).replace('#include <opaque_fragment>',`
        float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        float rim=pow(clamp(dot(-normalize(vViewPosition),mat3(viewMatrix)*normalize(vec3(-170.,81.,-245.))),0.,1.),2.);
        outgoingLight+=edge*rim*vec3(.52,.23,.074);
        #include <opaque_fragment>
      `)
    }
    m.material.customProgramCacheKey=()=>m.name
    m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
    m.customDepthMaterial.onBeforeCompile=deform
    m.castShadow=m.receiveShadow=true
    m.frustumCulled=false
  })
  const trail=tracks(scene,grain)
  const mane=animal.getObjectByName('Mane')
  return d=>{
    const x=walkerX(d),h=height(x,CROSSING)
    animal.visible=Math.abs(CROSSING-d.s)<420&&x<245
    const close=animal.visible&&Math.hypot(d.x-x,CROSSING-d.s)<95
    trail.begin(close&&d.walkTime>0)
    if(!animal.visible)return
    mane.visible=close
    const stride=1.28
    const t=x/scale/stride
    cycle.value=t*Math.PI*2
    animal.position.set(x,h,-CROSSING)
    const slope=(height(x+2,CROSSING)-height(x-2,CROSSING))/4
    animal.rotation.z=Math.atan(slope)
    for(let i=0;i<4;i++){
      const phase=T.MathUtils.euclideanModulo(t+(i%2)*.5-(i>1?.081:0),1)
      const flight=Math.max(0,(phase-.59)/.41)
      const lift=.167*Math.sin(Math.PI*flight)**2
      const reach=stride*(.295-phase+flight*flight*(3-2*flight))
      const offset=((i>1?.59:-.565)+reach)*scale
      const station=CROSSING-(i%2?1:-1)*.193*scale
      const floor=height(x+offset,station)
      if(close&&d.walkTime>0)trail.contact(i,x+((i>1?.59:-.565)+stride*.295)*scale,station,phase,stride*scale,d.walkTime)
      pads.value[i].set(reach,lift+(floor-h-offset*slope-.042)/scale,lift)
    }
  }
}

// Reconstruct contacts from stride phase so pausing, jumping to a checkpoint
// and restarting cannot leave stale prints or a free-running particle system.
function tracks(scene,grain){
  const faded=new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  const surface=new T.PlaneGeometry(1,1)
  const footprints=new T.InstancedMesh(surface,faded,16)
  faded.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 pad;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npad=uv*2.-1.;')
    shader.fragmentShader='varying vec2 pad;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 foot=pad;
      foot.y=abs(foot.y)-.275;
      float r=length(foot*vec2(1.21,2.1));
      float rim=smoothstep(.76,.99,r);
      outgoingLight=mix(vec3(.018,.01,.007),vec3(.47,.265,.097),rim*.38);
      diffuseColor.a*=.66*(1.-smoothstep(.82,1.1,r));
      #include <opaque_fragment>`)
  }
  const haze=new T.InstancedMesh(surface,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{noise:{value:grain}},
    vertexShader:`varying vec2 screen; varying vec3 dust;
      void main(){
        screen=uv;
        dust=instanceColor;
        vec4 center=modelViewMatrix*instanceMatrix[3];
        center.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`varying vec2 screen;varying vec3 dust;uniform sampler2D noise;
      void main(){
        float cover=texture2D(noise,screen*.43+dust.yz).g;
        float r=length(screen-.5);
        gl_FragColor=vec4(.52,.301,.15,dust.x*(.3+cover)*(1.-smoothstep(.07,.47,r)));
      }`
  }),16)
  // Compile the same vertex layout before the first visible footstep.
  haze.setColorAt(0,new T.Color(0))
  haze.count=0
  footprints.frustumCulled=haze.frustumCulled=false
  scene.add(footprints,haze)
  const stamp=new T.Object3D(),axis=new T.Vector3(0,0,1),normal=new T.Vector3(),color=new T.Color()
  function contact(i,x,s,phase,step,time){
    for(let j=0;j<4;j++){
      const age=(phase+j)*step/3.55
      if(age>time)break
      const X=x-(phase+j)*step,y=height(X,s)
      const dx=height(X-.5,s)-height(X+.5,s)
      const dz=height(X,s+.5)-height(X,s-.5)
      normal.set(dx,1,dz).normalize()
      stamp.quaternion.setFromUnitVectors(axis,normal)
      stamp.position.set(X,y+.042,-s)
      stamp.scale.set(1.06,.75,1)
      stamp.updateMatrix()
      footprints.setMatrixAt(footprints.count++,stamp.matrix)
      if(age>1.16)continue
      for(let k=0;k<4;k++){
        const a=age+.065*k,w=.48+a*1.86
        stamp.quaternion.identity()
        stamp.scale.set(w*1.35,w*.67,1)
        stamp.position.set(X+.96*a+.22*Math.sin(i+k*23),y+.095+a*(.22+.11*k),-s+.27*Math.cos(k*4))
        stamp.updateMatrix()
        haze.setColorAt(haze.count,color.setRGB(.47*(1-age/1.16)**2,k*.7+age*.27,i*.29))
        haze.setMatrixAt(haze.count++,stamp.matrix)
      }
    }
  }
  return {contact,begin(visible){
    footprints.visible=haze.visible=visible
    footprints.count=haze.count=0
    footprints.instanceMatrix.needsUpdate=haze.instanceMatrix.needsUpdate=true
    if(haze.instanceColor)haze.instanceColor.needsUpdate=true
  }}
}
