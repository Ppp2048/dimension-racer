import {weather} from './weather.js'
import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {extinction} from './extinction.js'
import {rift} from './rift.js'
import {frame,ramp,stops} from './course.js'

export const phase={value:0}
export const sunDir=new T.Vector3(.584,.107,-.806).normalize()
const skyLookup=`
uniform sampler2D horizon,field;
uniform float phase,dusk;
uniform vec3 sunDir;
varying vec3 wp;
vec3 skyAt(vec3 d){
 vec2 q=vec2(.5+atan(d.x,-d.z)/6.283185,.5+asin(clamp(d.y,-1.,1.))/3.1415926);
 return min(texture2D(horizon,q).rgb,vec3(100.,60.,30.))*.255;
}
`
function surface(shader,uniforms,kind){
 Object.assign(shader.uniforms,uniforms)
 shader.vertexShader=`varying vec3 wp;
 uniform float collapse;
 uniform vec3 well;
`+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 wp=(modelMatrix*vec4(position,1.)).xyz;
 // The far spans lift away before the final deck gives way under the car.
 float distanceToGate=length(wp-well);
 float routeEnd=smoothstep(30.,55.,abs(wp.x-well.x))+smoothstep(3.,14.,well.z+30.-wp.z);
 float loss=smoothstep(.32,.97,collapse)*min(1.,routeEnd)*smoothstep(34.,84.,distanceToGate);
 loss=max(loss,smoothstep(.75,1.,collapse));
 if(loss>0.){
   vec3 drift=vec3(sin(wp.z*.065)*29.,45.+sin(wp.x*.06)*26.,0.);
   wp=mix(wp,well,loss)+drift*sin(loss*3.141593);
   transformed=(inverse(modelMatrix)*vec4(wp,1.)).xyz;
 }`)
 shader.fragmentShader=skyLookup+`
 uniform sampler2D echoMap,wear;
 uniform mat4 mirrorMatrix;
 `+shader.fragmentShader
 const asphalt=`
   vec2 uv=wp.xz;
   float streak=texture2D(field,uv*.108).r;
   vec3 stain=texture2D(wear,uv*vec2(.067,.03)).rgb;
   float water=smoothstep(.44,.95,.44*streak+.63*stain.r+texture2D(field,uv*.42).r*.21);
   vec4 projection=mirrorMatrix*vec4(wp,1.);
   vec2 puddle=projection.xy/projection.w*.5+.5;
   vec2 micro=texture2D(field,uv*1.71).rg-.5;
   micro+=clamp(worldN.xz,-.21,.21)*1.75;
   puddle+=vec2(micro.x*.028,(micro.y+.31*micro.x)*.12)*(1.1-.76*water);
   vec3 reflected=texture2D(echoMap,clamp(puddle,.001,.999)).rgb;
   float fresnel=pow(1.-abs(dot(eye,worldN)),3.);
   float wet=clamp((.036+.46*fresnel)*(.17+.83*water),0.,.81);
   outgoingLight=mix(outgoingLight*(.79-.18*water)*(.68+stain.g*.68),reflected,wet);
   // A series of fault fronts propagate through the surface, then stall and rewind.
   float front=uv.x*.19+uv.y*.16+.9*sin(uv.x*.11-uv.y*.057);
   float zone=smoothstep(.31,.89,cos(front*.27-phase*.25));
   float jagged=texture2D(field,uv*.41).r+.28*texture2D(field,uv*1.54).r;
   float gap=abs(sin(front+.16*sin(uv.x*1.1)+.47*jagged+.083*micro.x));
   float branch=abs(sin(front*.62+uv.x*.62+.8*jagged+.11*micro.y));
   float chip=min(gap,branch*2.4+gap*.079);
   float aa=min(.024,fwidth(chip)*.45);
   float edge=1.-smoothstep(.008,.017+aa,chip);
   outgoingLight*=1.-zone*edge;
   vec3 magma=vec3(2.4,.27,.035)*(edge+.25*exp(-chip*21.));
   outgoingLight+=magma*zone*zone*(.13+.9*streak)*exp(-length(wp-cameraPosition)*.028);
 `
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 eye=normalize(wp-cameraPosition);
 vec3 worldN=inverseTransformDirection(normal,viewMatrix);
 ${kind==='Asphalt'?asphalt:''}
 ${kind==='Metal'?'outgoingLight+=skyAt(reflect(eye,worldN))*.075;':''}
 ${kind==='Signal'?'outgoingLight+=vec3(1.8,.61,.09);':''}
 #include <opaque_fragment>
 `).replace('#include <fog_fragment>',`
 float dist=length(wp-cameraPosition);
 float glare=pow(max(0.,dot(sunDir,eye)),7.);
 vec3 air=vec3(.082,.116,.178)+vec3(.71,.29,.116)*glare;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,air*(1.-.69*dusk),1.-exp(-dist*.0021));
 `)
}
export async function light(scene,r,model,sun,kit,center){
 const [field,sky]=await Promise.all([new T.TextureLoader().loadAsync('./Gneiss.png'),new HDRLoader().loadAsync('./sunset.hdr')])
 field.wrapS=field.wrapT=sky.wrapS=T.RepeatWrapping
 scene.environment=sky.clone()
 scene.environment.mapping=T.EquirectangularReflectionMapping
 scene.environment.needsUpdate=true
 scene.environmentRotation.y=Math.PI/2
 const [wear,steel]=await Promise.all(['wear','steel'].map(async name=>{
   const tex=await new T.TextureLoader().loadAsync('./'+name+'.webp')
   if(name!=='wear')tex.colorSpace=T.SRGBColorSpace
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=8
   return tex
 }))
 const small=matchMedia('(pointer:coarse)').matches
 const reflection=new T.WebGLRenderTarget(small?448:816,small?252:459,{type:r.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const reflected=new T.PerspectiveCamera(),direction=new T.Vector3()
 const uniforms={fold:{value:0},well:{value:center},collapse:{value:0},steel:{value:steel},wear:{value:wear},phase,field:{value:field},horizon:{value:sky},sunDir:{value:sunDir},
   dusk:{value:0},echo:{value:0},echoMap:{value:reflection.texture},mirrorMatrix:{value:new T.Matrix4()}}
 await rift(scene,kit,uniforms)
 const consume=await extinction(scene,uniforms)

 weather(scene,uniforms)
 scene.add(new T.Mesh(new T.SphereGeometry(1250,48,32),new T.ShaderMaterial({
  depthWrite:false,side:T.BackSide,uniforms,
  vertexShader:'varying vec3 wp; void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
  fragmentShader:skyLookup+`uniform sampler2D wear;
  void main(){
    vec3 d=normalize(wp);
    vec2 uv=d.xz/max(.12,d.y+.14);
    float front=texture2D(wear,uv*.058+vec2(.004*phase,0.)).g;
    vec3 cloud=skyAt(normalize(d+vec3(.012*sin(phase*.16),.14*max(d.y,0.),0.)));
    float sun=pow(max(dot(sunDir,d),0.),15.);
    float storm=smoothstep(.01,.41,d.y)*smoothstep(.09,.73,front);
    cloud*=mix(vec3(.69,.82,.92),vec3(.122,.185,.29),storm);
    cloud*=vec3(.31,.37,.49)*(1.-smoothstep(.02,.28,d.y)*.92);
    cloud+=vec3(.92,.41,.16)*sun;
    vec2 high=d.xz/max(.1,d.y+.28);
    float fog=texture2D(wear,high*.38+phase*.002).g;
    float dust=texture2D(wear,high*.97+front*.12+phase*.005).g;
    cloud*=.65+.38*front;
    cloud+=vec3(.28,.25,.24)*(.13+sun)*smoothstep(.21,.68,fog*.54+dust*.46)*smoothstep(.4,.96,1.-d.y);
    vec2 stars=vec2(atan(d.x,d.z),asin(d.y))*340.;
    float star=fract(sin(dot(floor(stars),vec2(12.98,79.55)))*43758.54);
    cloud+=step(.996,star)*(1.-smoothstep(0.,.37,length(fract(stars)-.5)))*vec3(.7,.85,1.);
    vec3 air=vec3(.082,.116,.178)+vec3(.71,.29,.116)*sun;
    gl_FragColor=vec4(mix(air,cloud,smoothstep(-.09,.13,d.y))*(1.-.83*dusk),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
 })))
 r.shadowMap.enabled=true
 r.shadowMap.autoUpdate=false
 r.shadowMap.type=T.PCFShadowMap
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-100,right:100,top:100,bottom:-100,near:1,far:800})
 sun.shadow.normalBias=.12
 sun.shadow.bias=-.00017
 model.traverse(obj=>{
  if(!obj.isMesh)return
  // Only render the authored viaduct. The source GLB and its survey are unchanged.
  obj.visible=/^(Refraction|Drop|Exchanges|Bypass|Overpass|Shear|Vault)/.test(obj.name)
  if(obj.material.name==='Paint')obj.visible=false
  if(!obj.visible)return
  const m=obj.material,kind=m.name
  obj.castShadow=obj.receiveShadow=true
  if(m.map)m.map.anisotropy=8
  if(kind==='Asphalt'){
    m.roughness=.82
    m.color.set(0xbac4da)
    m.normalScale?.set(.84,.84)
  }
  if(kind==='Metal'){
    m.map=steel
    m.color.set(0xc39158)
    m.roughness=.46
    m.metalness=.66
  }
  m.customProgramCacheKey=()=>kind
  m.onBeforeCompile=s=>surface(s,uniforms,kind)
 })
 // Reflect the skyline and the moving car in a plane tangent to this road segment.
 const n=new T.Vector3()
 return (camera,s,power,limited,collapse,fold)=>{
   uniforms.collapse.value=collapse
   uniforms.fold.value=fold
   consume(collapse)
   uniforms.dusk.value=power
   uniforms.echo.value=limited?0:ramp(s,stops[4][0]-100,stops[4][0]+50)
   const p=frame(s)
   n.set(-Math.sin(p.h)*Math.sin(p.pitch),Math.cos(p.pitch),Math.cos(p.h)*Math.sin(p.pitch))
   const delta=direction.copy(camera.position).sub(new T.Vector3(p.x,p.y,p.z)).dot(n)
   reflected.position.copy(camera.position).addScaledVector(n,-2*delta)
   reflected.up.set(0,1,0).reflect(n).negate()
   reflected.lookAt(camera.getWorldDirection(direction).reflect(n).add(reflected.position))
   reflected.projectionMatrix.copy(camera.projectionMatrix)
   reflected.updateMatrixWorld()
   uniforms.mirrorMatrix.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
   model.visible=false
   const refresh=r.shadowMap.needsUpdate
   r.shadowMap.needsUpdate=false
   r.setRenderTarget(reflection)
   r.render(scene,reflected)
   r.setRenderTarget(null)
   r.shadowMap.needsUpdate=refresh
   model.visible=true
 }
}
