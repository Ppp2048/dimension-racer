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
    const hide=m.name==='Walker'
    m.material=new T.MeshStandardMaterial({vertexColors:hide,color:hide?0xffffff:0x211710,roughness:hide?.94:.39})
    m.material.onBeforeCompile=shader=>{
      deform(shader)
      if(!hide)return
      shader.uniforms.pelt={value:grain}
      shader.vertexShader='varying vec3 coat;\n'+shader.vertexShader.replace('#include <project_vertex>','coat=position;\n#include <project_vertex>')
      shader.fragmentShader='uniform sampler2D pelt; varying vec3 coat;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 uvCoat=coat.xy+coat.z*vec2(.6,.38);
        float hair=texture2D(pelt,uvCoat*vec2(7.,1.6)).g;
        diffuseColor.rgb*=.62+.83*hair;
      `)
    }
    m.material.customProgramCacheKey=()=>m.name
    m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
    m.customDepthMaterial.onBeforeCompile=deform
    m.castShadow=m.receiveShadow=true
    m.frustumCulled=false
  })
  return d=>{
    const x=walkerX(d),h=height(x,CROSSING)
    animal.visible=Math.abs(CROSSING-d.s)<420&&x<245
    if(!animal.visible)return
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
      const floor=height(x+offset,CROSSING-(i%2?1:-1)*.193*scale)
      pads.value[i].set(reach,lift+(floor-h-offset*slope-.042)/scale,lift)
    }
  }
}
