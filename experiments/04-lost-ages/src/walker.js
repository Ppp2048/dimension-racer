import * as T from 'three'
import {STORY} from './story/on.js'
import {CROSSING,GIRTH,PACE,camel,caravans,height} from './desert.js'

const scale=GIRTH,stride=1.32
// Two are nearly cream, most are sand coloured, one is dark. No two alike.
const coats=[0xf3dfc4,0xe2c8a6,0xfff2dc,0xb98d63,0xf0dcc0,0xd2ab80]

// In-place stride in model metres. Stance cancels forward root travel,
// then the toes leave the sand and swing about the carpus / hock. Camels
// pace: both legs of one side move almost together.
function gait(name,cycle,pads){
  const pack=name==='Tack'||name==='Load'
  return shader=>{
    Object.assign(shader.uniforms,{cycle,pads})
    shader.vertexShader='uniform float cycle; uniform vec3 pads[4];\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      bool front=position.x>0.;
      int leg=(front?2:0)+(position.z>0.?1:0);
      vec3 foot=pads[leg];
      float y=position.y;
      float tail=(1.-smoothstep(-.96,-.86,position.x))*step(.7,y);
      // Only the leg itself swings. The belly beside it stays still.
      float reach=abs(position.x-(front?.49:-.56));
      float limb=${pack?'0.':'(1.-smoothstep(.98,1.38,y))*(1.-tail)*mix(1.,1.-smoothstep(.13,.30,reach),smoothstep(.84,1.02,y))'};
      float loading=smoothstep(.08,1.25,y);
      float head=smoothstep(.72,1.29,position.x);
      float bend=sin(3.14159*clamp((y-.09)/1.04,0.,1.));
      transformed.x+=limb*(foot.x*(1.-loading)+(front?1.:-1.)*bend*foot.z*.71);
      transformed.y+=limb*foot.y*(1.-loading)+.020*cos(cycle*2.)*loading;
      // The body rolls over the planted side and the load swings after it.
      transformed.z+=(.040*sin(cycle)+${pack?'.018*sin(cycle-.7)*(1.-smoothstep(1.2,1.8,y))':'0.'})*loading+.094*sin(cycle*.5)*tail;
      transformed.y+=head*.040*sin(2.*cycle-.6);
      transformed.x+=head*.032*cos(cycle*2.);
    `)
  }
}
export function walker(scene,gltf,grain){
  const parts=Object.fromEntries(['Walker','Mane','Eyes','Tack','Far','Load'].map(n=>[n,gltf.scene.getObjectByName(n)]))
  const herd=[],most=Math.max(...caravans.map(c=>c.places.length))
  for(let k=0;k<most;k++){
    const root=new T.Group(),cycle={value:0},pads={value:Array.from({length:4},()=>new T.Vector3())}
    const near=[],far=[]
    for(const [name,part] of Object.entries(parts)){
      const hide=name!=='Eyes',pack=name==='Tack'||name==='Load',locks=name==='Mane'
      const material=new T.MeshStandardMaterial({side:locks||name==='Tack'?T.DoubleSide:T.FrontSide,vertexColors:hide,
        color:hide?pack?0xffffff:coats[k%coats.length]:0x140c07,roughness:hide?.93:.14,envMapIntensity:hide?1:1.6})
      const walk=gait(name,cycle,pads)
      material.onBeforeCompile=shader=>{
        walk(shader)
        if(!hide)return
        shader.uniforms.pelt={value:grain}
        shader.vertexShader='varying vec3 coat;varying vec3 lie;\n'+shader.vertexShader.replace('#include <project_vertex>','coat=position;lie=normal;\n#include <project_vertex>')
        shader.fragmentShader='uniform sampler2D pelt; varying vec3 coat;varying vec3 lie;\n'+shader.fragmentShader.replace('#include <map_fragment>',pack?`
          // Coarse weave, with dust settled on everything that faces up.
          vec2 cloth=(abs(lie.z)>.6?coat.xy:abs(lie.y)>.6?coat.xz:coat.zy);
          float weave=texture2D(pelt,cloth*3.7).g*.5+texture2D(pelt,cloth*11.).r*.5;
          diffuseColor.rgb*=.62+.62*weave;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.25,.12),.34*smoothstep(.1,.9,lie.y)+.10);
        `:`
          // Short hair, combed back along the body and down the legs.
          vec2 comb=abs(lie.z)>.55||abs(lie.x)>.8?coat.xy+coat.z*vec2(.6,.38):coat.xz+coat.y*vec2(.3,.4);
          float drift=texture2D(pelt,comb*.76).r;
          vec2 along=coat.y<1.05?vec2(4.6,.62):vec2(.74,4.2);
          float hair=texture2D(pelt,comb*along+vec2(.31*drift,.2*drift)).g;
          float fine=texture2D(pelt,comb*along*3.1+drift).r;
          diffuseColor.rgb*=.60+.40*hair+.30*fine+.18*drift;
          // Sand clings to the feet and lower legs.
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.235,.11),.45*(1.-smoothstep(.02,.42,coat.y)));
        `).replace('#include <opaque_fragment>',`
          // Loose hair at the outline catches the sun from behind.
          float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
          float rim=pow(clamp(dot(-normalize(vViewPosition),mat3(viewMatrix)*normalize(vec3(-170.,81.,-245.))),0.,1.),2.);
          outgoingLight+=edge*(.10+rim)*vec3(.50,.25,.09)*${pack?'.25':STORY?'(.12+.5*smoothstep(46.,12.,length(vViewPosition)))':'.8'};
          #include <opaque_fragment>
        `)
      }
      material.customProgramCacheKey=()=>'camel-'+name
      const mesh=new T.Mesh(part.geometry,material)
      mesh.position.copy(part.position);mesh.quaternion.copy(part.quaternion);mesh.scale.copy(part.scale)
      mesh.receiveShadow=true;mesh.frustumCulled=false
      if(name==='Far'||name==='Load'){
        far.push(mesh);mesh.castShadow=true
        mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
        mesh.customDepthMaterial.onBeforeCompile=walk
        mesh.customDepthMaterial.customProgramCacheKey=()=>'camel-shade-'+name
      }else near.push(mesh)
      root.add(mesh)
    }
    root.scale.setScalar(scale);root.visible=false
    scene.add(root);herd.push({root,cycle,pads,near,far})
  }
  const trail=tracks(scene,grain,most)
  const quarter=new T.Quaternion(),up=new T.Vector3(0,1,0),lean=new T.Vector3(0,0,1)
  return d=>{
    // Only one string is ever near enough to matter.
    let which=-1,least=330
    caravans.forEach((c,i)=>{const away=Math.abs(c.s-d.s);if(away<least){least=away;which=i}})
    const string=caravans[which]
    trail.begin(!!string)
    for(let k=0;k<most;k++){
      const {root,cycle,pads,near,far}=herd[k]
      root.visible=!!string&&k<string.places.length
      if(!root.visible)continue
      const {x,s,walked}=camel(d,which,k),[ax,as]=string.along
      root.visible=Math.abs(x)<245
      const h=height(x,s),away=Math.hypot(d.x-x,s-d.s),close=away<58
      for(const m of near)m.visible=close
      // The light copy still throws the shadow when the detailed one is shown.
      for(const m of far)m.material.colorWrite=m.material.depthWrite=!close
      const pace=stride*(1+.03*Math.sin(k*5.1)),t=walked/scale/pace+k*.37
      cycle.value=t*Math.PI*2
      root.position.set(x,h,-s)
      // On a dune the back stays nearly level and the legs do the climbing.
      const slope=(height(x+2*ax,s+2*as)-height(x-2*ax,s-2*as))/4*(STORY?.34:1)
      root.quaternion.setFromAxisAngle(up,Math.atan2(as,ax)).multiply(quarter.setFromAxisAngle(lean,Math.atan(slope)))
      const moving=which?d.walks?.[which]>0&&d.walks[which]<46:d.walkTime>0
      for(let i=0;i<4;i++){
        const phase=T.MathUtils.euclideanModulo(t+(i%2)*.5-(i>1?.081:0),1)
        const flight=Math.max(0,(phase-.62)/.38)
        const lift=.15*Math.sin(Math.PI*flight)**2
        const reach=pace*(.31-phase+flight*flight*(3-2*flight))
        const base=i>1?.565:-.60,side=(i%2?1:-1)*.193*scale,offset=(base+reach)*scale
        // Local z points to the right of travel.
        const X=x+ax*offset+as*side,Z=s+as*offset-ax*side
        const floor=height(X,Z)
        if(moving&&away<95){
          const first=(base+pace*.31)*scale
          trail.contact(i+k*4,x+ax*first+as*side,s+as*first-ax*side,ax,as,phase,pace*scale,which?d.walks[which]:d.walkTime,which?PACE*.8:PACE)
        }
        pads.value[i].set(reach,lift+(floor-h-offset*slope-.02)/scale,lift)
      }
    }
  }
}

function tracks(scene,grain,most){
  const count=16*most,k=scale/3.45
  const faded=new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  const surface=new T.PlaneGeometry(1,1)
  const footprints=new T.InstancedMesh(surface,faded,count)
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
        gl_FragColor=vec4(${STORY?'.31,.170,.082':'.52,.301,.15'},dust.x*${STORY?'.55*':''}(.3+cover)*(1.-smoothstep(.07,.47,r)));
      }`
  }),count)
  // The shader reads this even before the first contact is recorded.
  haze.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*count),3)
  footprints.frustumCulled=haze.frustumCulled=false
  scene.add(footprints,haze)
  const stamp=new T.Object3D(),axis=new T.Vector3(0,0,1),normal=new T.Vector3(),color=new T.Color()
  const turn=new T.Quaternion()
  function contact(i,x0,s0,ax,as,phase,step,time,speed){
    for(let j=0;j<4;j++){
      const age=(phase+j)*step/speed
      if(age>time||footprints.count>=count)break
      const X=x0-ax*(phase+j)*step,s=s0-as*(phase+j)*step,y=height(X,s)
      const dx=height(X-.5,s)-height(X+.5,s)
      const dz=height(X,s+.5)-height(X,s-.5)
      normal.set(dx,1,dz).normalize()
      stamp.quaternion.setFromUnitVectors(axis,normal).multiply(turn.setFromAxisAngle(axis,Math.atan2(as,ax)))
      stamp.position.set(X,y+.03,-s)
      stamp.scale.set(1.06*k*1.25,.75*k*1.25,1)
      stamp.updateMatrix()
      footprints.setMatrixAt(footprints.count++,stamp.matrix)
      if(age>1.16)continue
      for(let q=0;q<4;q++){
        if(haze.count>=count)break
        const a=age+.065*q,w=(.48+a*1.86)*k*1.25
        stamp.quaternion.identity()
        stamp.scale.set(w*1.35,w*.67,1)
        stamp.position.set(X+.6*ax*a+.22*Math.sin(i+q*23),y+.095+a*(.22+.11*q)*k,-s-.6*as*a+.27*Math.cos(q*4))
        stamp.updateMatrix()
        haze.setColorAt(haze.count,color.setRGB(.47*(1-age/1.16)**2,q*.7+age*.27,i%4*.29))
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
