import * as T from 'three'
import type {Sound} from '../strada-adoption/playable/audio/audio'

const {smoothstep}=T.MathUtils
// The existing fullscreen shadow quad carries a rotating accretion disc.
// The folded far edge and distorted stars share the same moving lens centre.
const stars=`
 varying vec2 uv0;
 uniform float time,aspect;
 uniform sampler2D finish;
 vec2 hash(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.xx+q.yz)*q.zy);
 }
 float noiseAt(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i).x,hash(i+vec2(1,0)).x,f.x),
              mix(hash(i+vec2(0,1)).x,hash(i+1.).x,f.x),f.y);
 }
 float field(vec2 p,float n,float speed,float fall){
   // Periodic azimuth, radial streaks, progressively shorter at release.
   vec2 cell=p*vec2(n,n*.5);
   cell.y-=speed*n;
   vec2 seed=hash(mod(floor(cell),n));
   vec2 d=fract(cell)-.5-(seed-.5)*vec2(.82,.34*(1.-fall));
   d.y*=mix(1.,.11,fall);
   float b=max(0.,1.-length(d)/(.025+.049*seed.y));
   return step(.59,seed.x)*b*b*seed.y;
 }
 float stream(float radial,float azimuth,float t){
   float r=radial*21.;
   float angle=azimuth*2.-t*2.+.08*r;
   float a=noiseAt(vec2(r,angle));
   float b=noiseAt(vec2(r*3.1+a*.7,angle*3.));
   return .29+.61*a+.43*b+.21*sin(4.*r+a*3.+b);
 }
 void main(){
   vec2 p=(uv0-.5)*vec2(aspect,1.);
   float t=time,open=smoothstep(.02,.39,t);
   float fall=1.-smoothstep(.06,.39,t);
   float coast=t*(1.-t*.46);
   vec2 center=vec2(-min(.32,aspect*.23)*open,.026+.115*open);
   vec2 d=p-center;
   float radius=.038+.155*open+.15*smoothstep(.41,.95,t);
   float tilt=.11+.36*coast;
   vec2 q=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*d/radius;
   float r=length(q);
   float angle=atan(q.y,q.x+.00001);
   float lens=1./(.48+r*r);
   float drive=.27*(1.-exp(-9.*t))+.043*t;
   vec2 orbit=vec2(angle*.159155+.5+.19*lens+.032*t,log(.03+r)*.17+.07*lens);
   float light=field(orbit,172.,drive,fall)+field(orbit,340.,drive*.69,fall)*.69;
   vec2 w=d*(1.-1.9*lens)+vec2(-.033*t,.12*t);
   vec2 a=mat2(3.4,4.2,-2.1,6.7)*w;
   float gas=.55*noiseAt(a)+.29*noiseAt(a*2.81)+.16*noiseAt(a*7.6);
   float band=exp(-7.*abs(w.y+.38*w.x-.12+.47*(gas-.5)));
   vec3 col=vec3(.006,.011,.028)+vec3(.085,.19,.32)*band*gas*gas+
     vec3(.18,.105,.14)*gas*gas*gas+light*vec3(.79,.9,1.17)*1.72;
   col*=smoothstep(.976,1.008,r);
   // Rays from the back of the disc lift into a pair of unequal arches.
   float y=q.y+.066;
   float arc=length(vec2(q.x,y*mix(.96,1.13,step(0.,y))));
   float az=q.x*.47+abs(q.y)*.38;
   float energy=stream(arc,az,t);
   float crown=exp(-11.*abs(arc-1.18))*smoothstep(.99,1.07,r);
   crown*=mix(.26,1.,smoothstep(-.35,.62,q.y));
   float front=y+.135+.045*sqrt(.05+q.x*q.x);
   float width=.056+.041*abs(q.x);
   float distanceToBand=abs(front)/width;
   float filaments=stream(1.+.23*front/width,q.x,t);
   float lane=exp(-distanceToBand)*filaments*exp(-.26*abs(q.x));
   float ring=exp(-138.*abs(r-1.013))+.21*exp(-17.*abs(r-1.01));
   float side=.69+.31*tanh(-q.x*1.8);
   float flux=side*(energy*crown*1.72+ring*1.2+lane*2.8);
   flux+=.12*exp(-2.6*abs(r-1.1))+.19*exp(-distanceToBand*.26-.33*abs(q.x));
   vec3 fire=mix(vec3(1.,.41,.18),vec3(1.,.85,.62),smoothstep(.12,1.46,flux));
   col+=fire*flux;
   col+=vec3(.15,.19,.28)*exp(-3.4*abs(r-1.))*(.36+.74*fall);
   col+=vec3(.14,.12,.08)*exp(-abs(front)*34.-.57*abs(q.x));
   col=1.-exp(-col*1.23);
   col*=1.-.42*smoothstep(.24,1.12,length(p));
   col=mix(col,vec3(.89,.88,.86),smoothstep(.53,.92,t)*.86);
   // The multisampled car is premultiplied in linear light. Keep the
   // landing transparent so the real paper road shows through behind it.
   vec4 paint=texture2D(finish,uv0);
   float alpha=1.-smoothstep(.65,.94,t);
   float cover=paint.a+alpha*(1.-paint.a);
   vec3 composite=paint.rgb+sRGBTransferEOTF(vec4(col,1.)).rgb*alpha*(1.-paint.a);
   gl_FragColor=sRGBTransferOETF(vec4(composite/max(.0001,cover),cover));
 }`

// A small HDR light probe catches the warm band and cool star light on
// curved bodywork. Three filters it once into roughness levels during priming.
function diskProbe(){
 const width=256,height=128
 const pixels=new Uint16Array(width*height*4)
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const u=x/width*Math.PI*2,v=(y/height-.5)*Math.PI
   const h=v-.22-.32*Math.sin(u-.4)
   const warm=Math.exp(-Math.abs(h)*34)*6.4+.33*Math.exp(-Math.abs(h)*3)
   const cool=Math.exp(-Math.abs(v-.81+.24*Math.cos(2*u))*14)*2.5
   const key=.12+.55*Math.max(0,Math.sin(v))
   const i=(y*width+x)*4
   pixels[i]=T.DataUtils.toHalfFloat(key*.68+warm+.55*cool)
   pixels[i+1]=T.DataUtils.toHalfFloat(key*.86+warm*.63+.8*cool)
   pixels[i+2]=T.DataUtils.toHalfFloat(key*1.3+warm*.33+1.2*cool)
   pixels[i+3]=T.DataUtils.toHalfFloat(1)
 }
 const map=new T.DataTexture(pixels,width,height,T.RGBAFormat,T.HalfFloatType)
 map.mapping=T.EquirectangularReflectionMapping
 map.needsUpdate=true
 return map
}

export async function spaceFlight(quad:T.BufferGeometry,rig:T.Group){
 const sky=new T.Scene(),phase={value:0},aspect={value:1}
 // Only the isolated vehicle needs multisampling. Resolve it once, then
 // combine it with the procedural sky in the original fullscreen draw.
 const plate=new T.WebGLRenderTarget(1,1,{samples:2,colorSpace:T.SRGBColorSpace})
 const output=new T.Scene(),size=new T.Vector2(),clearColor=new T.Color()
 const lens=new T.PerspectiveCamera()
 const probe=diskProbe()
 const surfaces=new Map<T.MeshStandardMaterial,{map:T.Texture|null,level:number,rough:number,turn:number}>()
 function refit(){
   surfaces.clear()
   rig.traverse(part=>{
     if(!(part instanceof T.Mesh))return
     const m=part.material
     if(!(m instanceof T.MeshStandardMaterial)||surfaces.has(m))return
     surfaces.set(m,{map:m.envMap,level:m.envMapIntensity,rough:m.roughness,turn:m.envMapRotation.y})
   })
 }
 refit()
 function reflect(t:number){
   // Retain original decals, base colour, normals, glass and light state.
   for(const [m,base] of surfaces){
     const polished=base.rough<.42||/Paint|Pearl|Glass|glazing|carbon|graphite/i.test(m.name)
     m.envMap=probe
     m.envMapRotation.y=base.turn+t*1.84
     m.roughness=polished?Math.min(.2,base.rough):base.rough
     m.envMapIntensity=polished?.91:.48
   }
 }
 function restore(){
   for(const [m,base] of surfaces){
     m.envMap=base.map;m.envMapIntensity=base.level
     m.envMapRotation.y=base.turn;m.roughness=base.rough
   }
 }
 const material=new T.ShaderMaterial({
   uniforms:{time:phase,aspect,finish:{value:plate.texture}},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(uv*2.-1.,.999998,1.);}',
   fragmentShader:stars
 })
 const skybox=new T.Mesh(quad,material)
 skybox.frustumCulled=false
 skybox.renderOrder=-100
 const sun=new T.DirectionalLight(0xffc794,3.1),rim=new T.DirectionalLight(0x81baff,3.2)
 sun.position.set(-4,5,3);rim.position.set(2,1,-4)
 output.add(skybox)
 sky.add(sun,rim,new T.HemisphereLight(0xc8d6ff,0x513c4c,.79))
 const pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3(),bank=new T.Euler()
 // Only local preview checkouts can provide an optional voice recording.
 const [clip]=Object.values(import.meta.glob<string>('./wake-up-to-reality.mp3',
   {query:'?url',import:'default',eager:true}))
 const voice=clip?await fetch(clip).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null):null
 let cue:GainNode|undefined,requested=false,played=false
 function speak(sound:Sound){
   const ctx=sound.context
   if(!ctx||sound.muted||ctx.state!=='running'||!voice||requested||phase.value>.34)return
   requested=true
   void ctx.decodeAudioData(voice).then(buffer=>{
     if(phase.value>.37||ctx.state==='closed')return
     const source=ctx.createBufferSource(),echo=ctx.createDelay(),tail=ctx.createGain()
     echo.delayTime.value=.217;tail.gain.value=.115
     cue=ctx.createGain()
     cue.gain.value=sound.muted?0:sound.volumes.master*sound.volumes.effects*.00016
     source.buffer=buffer
     source.connect(cue).connect(ctx.destination)
     source.connect(echo).connect(tail).connect(cue)
     source.start();played=true
   }).catch(()=>console.warn('Flight narration unavailable'))
 }
 return {
   refit,
   get active(){return phase.value<1},
   get progress(){return phase.value},
   get played(){return played},
   get assembly(){return 1000-910*smoothstep(phase.value,.51,.90)},
   advance(dt:number,sound:Sound){
     phase.value=Math.min(1,phase.value+Math.min(.12,dt)/5.7)
     if(phase.value>=.14)speak(sound)
     if(cue&&sound.context)cue.gain.setTargetAtTime(sound.muted?0:sound.volumes.master*sound.volumes.effects*.00016,sound.context.currentTime,.018)
     if(phase.value===1){material.dispose();probe.dispose();plate.dispose();surfaces.clear()}
   },
   draw(r:T.WebGLRenderer,world:T.Scene,camera:T.PerspectiveCamera,car:T.Group){
     const t=phase.value,land=smoothstep(t,.62,1)
     aspect.value=camera.aspect
     pos.copy(car.position);rot.copy(car.quaternion);scale.copy(car.scale)
     const visible=car.visible,clear=r.autoClear,target=r.getRenderTarget(),alpha=r.getClearAlpha()
     r.getClearColor(clearColor)
     try{
       if(t>.63){
         car.visible=false
         r.render(world,camera)
         r.autoClear=false;r.clearDepth()
       }
       car.visible=true;sky.add(car)
       reflect(t)
       const reveal=smoothstep(t,.028,.305)
       const sweep=Math.sin(Math.PI*smoothstep(t,.09,.87))
       car.scale.multiplyScalar((.012+.988*reveal)*T.MathUtils.lerp(Math.min(1,aspect.value/1.25),1,land))
       const range=10.6-3.65*sweep
       const frame=range*Math.tan(camera.fov*Math.PI/360)*2
       car.position.set(.154*sweep*frame*Math.min(1,aspect.value*.72),
         frame*(.018-.104*sweep+.029*Math.sin(t*10)),-range)
         .applyQuaternion(camera.quaternion).add(camera.position).lerp(pos,land)
       bank.set(-.15+.085*Math.cos(t*7.),Math.PI+1.02*Math.sin(t*5.54+.23),
         .245*Math.cos(t*7.9)-.026,'YXZ')
       sun.position.set(-3.8,1.1+t*4.,-2.6+6.*t).applyQuaternion(camera.quaternion)
       rim.position.set(2.8,1.4,1.3-5.*t).applyQuaternion(camera.quaternion)
       sun.intensity=1.35+1.66*reveal
       rim.intensity=1.6+1.5*sweep
       car.quaternion.setFromEuler(bank).premultiply(camera.quaternion).slerp(rot,land)
       lens.copy(camera,false)
       lens.near=T.MathUtils.lerp(1.4,camera.near,land)
       lens.updateProjectionMatrix()
       r.getDrawingBufferSize(size)
       plate.setSize(size.x,size.y)
       r.setRenderTarget(plate)
       r.setClearColor(0,0)
       r.autoClear=true
       r.render(sky,lens)
       r.setRenderTarget(target)
       r.setClearColor(clearColor,alpha)
       r.autoClear=t>.63?false:clear
       r.render(output,camera)
     }finally{
       if(r.getRenderTarget()!==target)r.setRenderTarget(target)
       r.setClearColor(clearColor,alpha)
       restore()
       r.autoClear=clear;world.add(car)
       car.position.copy(pos);car.quaternion.copy(rot);car.scale.copy(scale);car.visible=visible
     }
   }
 }
}
