import * as T from 'three'
import {model} from './link'

// Half width at the sills, half length and roof height (m). The GLB
// bounds include mirrors and wings, which don't reach down to the road.
const shells=[
  [.95,2.27,1.31],[.97,2.31,1.25],[1.01,2.37,1.32],[.94,2.55,1.33],
  [.99,2.44,1.14],[.98,2.45,1.28],[1.01,2.47,1.15],[1.02,2.48,1.40],
  [1.06,2.41,1.83],[1.01,2.46,1.15]
]

const stablePCF=T.ShaderChunk.shadowmap_pars_fragment.replaceAll(
  'interleavedGradientNoise( gl_FragCoord.xy ) * PI2','0.73')

// Allow the static scenery maps to shade the paint, but never bake the
// travelling body (or its footprint) into a cache that lives for many frames.
const treated=new WeakSet<T.Material>()
export function roadFinish(car:T.Object3D){
  car.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const m=o.material
    if(!(m instanceof T.MeshStandardMaterial))return
    o.castShadow=false
    o.receiveShadow=true
    if(treated.has(m))return
    treated.add(m)
    // Fixed PCF orientation on glossy panels. Screen-space noise on the
    // default filter crawls across a curved bonnet when the camera moves.
    const previous=m.onBeforeCompile,cache=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>cache+'-stable-paint'
    m.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer)
      shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',stablePCF)
    }
    m.needsUpdate=true
    if(!m.transparent&&/Paint_|Pearl|Carbon$|Piano black|lacquer|Forged$/.test(m.name)){
      m.roughness=Math.max(.265,m.roughness)
      if(m instanceof T.MeshPhysicalMaterial)m.clearcoatRoughness=Math.max(.19,m.clearcoatRoughness)
    }
  })
}

// One road-aligned receiver, no additional render target. Project sill,
// shoulder and cabin along the active key onto the suspension contact
// plane. The pre-existing driver supplies pitch, bank and airborne fade.
export function roadShade(shade:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>){
  const direction=new T.Vector3(),rotation=new T.Quaternion()
  const u={
    weight:shade.material.uniforms.weight??{value:1},
    ray:{value:new T.Vector2()},shell:{value:new T.Vector3()},
    sunlight:{value:0}
  }
  const m=shade.material
  m.uniforms=u
  m.vertexShader=`
    uniform vec2 ray;
    uniform vec3 shell;
    varying vec2 p;
    void main(){
      vec2 reach=ray*shell.z;
      p=(uv-.5)*(2.*shell.xy+vec2(1.4)+abs(reach))+.5*reach;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);
    }`
  m.fragmentShader=`
    varying vec2 p;
    uniform vec2 ray;
    uniform vec3 shell;
    uniform float weight,sunlight;
    float box(vec2 v,vec2 halfSize,float corner){
      vec2 q=abs(v)-halfSize+corner;
      return length(max(q,0.))+min(max(q.x,q.y),0.)-corner;
    }
    float swept(vec2 pt,vec2 a,vec2 b,vec2 size,float rounding){
      vec2 v=b-a;
      float t=clamp(dot((pt-a)/size,v/size)/max(dot(v/size,v/size),.0001),0.,1.);
      return box(pt-a-t*v,size,rounding);
    }
    void main(){
      vec2 h=shell.xy;
      vec2 roof=ray*shell.z;
      float base=box(p,h*vec2(.97,.92),.38);
      float tyre=box(abs(p)-vec2(h.x-.13,h.y*.58),vec2(.14,.23),.085);
      float contact=.6*(1.-smoothstep(-.36,.38,base));
      contact=max(contact,.9*(1.-smoothstep(-.05,.16,tyre)));
      float body=swept(p,ray*.13,roof*.51,h,.39);
      float cabin=swept(p-vec2(0.,.19),roof*.41,roof,h*vec2(.81,.52),.46);
      float edge=.09+.047*length(roof);
      float silhouette=max(1.-smoothstep(-edge,edge,body),1.-smoothstep(-edge*1.6,edge*1.6,cabin));
      float shade=1.-(1.-contact)*(1.-sunlight*silhouette);
      gl_FragColor=vec4(.009,.012,.021,weight*shade);
    }`
  m.needsUpdate=true
  shade.frustumCulled=false
  let key:T.DirectionalLight|undefined
  shade.onBeforeRender=(_renderer,scene)=>{
    if(key?.parent!==scene)key=scene.children.find((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight)
    u.shell.value.fromArray(shells[model]??shells[0])
    if(!key){u.sunlight.value=0;return}
    rotation.copy(shade.quaternion).invert()
    direction.subVectors(key.position,key.target.position).normalize().applyQuaternion(rotation)
    const elevation=direction.z
    u.ray.value.set(-direction.x,-direction.y).multiplyScalar(1/Math.max(.28,elevation))
    const energy=key.intensity*key.color.g
    u.sunlight.value=.54*T.MathUtils.smoothstep(energy,.12,2)*T.MathUtils.smoothstep(elevation,-.03,.15)
  }
}
