import {timeStream} from './threads.js'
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
export async function light(scene,r,sun,kit,center,current){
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
 const small=r.userData?.tour||matchMedia('(pointer:coarse)').matches
 const reflection=new T.WebGLRenderTarget(small?448:816,small?252:459,{type:r.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const reflected=new T.PerspectiveCamera(),direction=new T.Vector3()
 const uniforms={speed:{value:0},lane:{value:0},travel:{value:0},slip:{value:0},fold:{value:0},well:{value:center},collapse:{value:0},steel:{value:steel},wear:{value:wear},phase,field:{value:field},horizon:{value:sky},sunDir:{value:sunDir},
   dusk:{value:0},echo:{value:0},echoMap:{value:reflection.texture},mirrorMatrix:{value:new T.Matrix4()}}
 const tour=r.userData?.tour
 const shift=await rift(scene,kit,uniforms,tour)
 const consume=await extinction(scene,uniforms,tour)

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
 // Steering cues keep their own forward-running clock when the hills rewind.
 const streamClock={value:0}
 const model=timeStream({...uniforms,phase:streamClock,fold:{value:0},slip:{value:0}},tour,current)
 scene.add(model)
 // Reflect the skyline and the moving car in a plane tangent to the local current.
 const n=new T.Vector3(),origin=new T.Vector3()
 // Distant rubble costs hundreds of thousands of triangles in a small,
 // noisy reflection. Keep the sky, planet and black hole. The Tour's
 // full-resolution car and ghost pass need no second underside render.
 let mirrorReady=false,mirrorTime=-Infinity
 const lastEye=new T.Vector3(),lastLook=new T.Quaternion()
 return (camera,s,power,limited,collapse,fold,lane,speed,slip=0,time=phase.value)=>{
   streamClock.value=time
   uniforms.slip.value=slip
   model.update(s)
   uniforms.lane.value=lane
   uniforms.speed.value=speed
   uniforms.travel.value=s
   uniforms.collapse.value=collapse
   shift(slip)
   uniforms.fold.value=fold
   consume(collapse)
   uniforms.dusk.value=power
   uniforms.echo.value=limited?0:ramp(s,stops[4][0]-100,stops[4][0]+50)
   if(tour&&!mirrorReady){
     scene.traverse(o=>{
       if(!o.isInstancedMesh&&!o.isPoints&&o.name!=='Basin'&&!(o.isMesh&&o.layers.isEnabled(29)))o.layers.enable(28)
     })
     reflected.layers.set(28)
     mirrorReady=true
   }
   // Reproject the last complete reflection with its original matrix.
   // Refresh immediately for cuts or fast motion. The main view and the
   // steering cues above always run at presentation rate.
   if(tour){
     if(time>=mirrorTime&&time-mirrorTime<.032&&lastEye.distanceToSquared(camera.position)<2.25&&
       Math.abs(lastLook.dot(camera.quaternion))>.9998)return
     mirrorTime=time
     lastEye.copy(camera.position)
     lastLook.copy(camera.quaternion)
   }
   const p=frame(s)
   n.set(-Math.sin(p.h)*Math.sin(p.pitch),Math.cos(p.pitch),Math.cos(p.h)*Math.sin(p.pitch))
   const delta=direction.copy(camera.position).sub(origin.set(p.x,p.y,p.z)).dot(n)
   reflected.position.copy(camera.position).addScaledVector(n,-2*delta)
   reflected.up.set(0,1,0).reflect(n).negate()
   reflected.lookAt(camera.getWorldDirection(direction).reflect(n).add(reflected.position))
   reflected.projectionMatrix.copy(camera.projectionMatrix)
   reflected.updateMatrixWorld()
   uniforms.mirrorMatrix.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
   model.visible=false
   r.setRenderTarget(reflection)
   r.render(scene,reflected)
   r.setRenderTarget(null)
   model.visible=true
 }
}
