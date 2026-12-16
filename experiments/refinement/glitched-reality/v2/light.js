import * as T from 'three'

// Camera motion and time are deliberately independent.
export const phase={value:0}
// World-space reflection and refraction use the same panorama as the sky.
const directions=`
uniform sampler2D horizon;
uniform sampler2D field;
uniform float phase;
varying vec3 wp;
vec3 skyAt(vec3 d){
 vec2 q=vec2(.5+atan(d.x,-d.z)/6.283185,.5+asin(clamp(d.y,-1.,1.))/3.1415926);
 return texture2D(horizon,q).rgb;
}
vec3 spectrum(float u){
 return .5+.5*cos(6.283185*(vec3(.0,.66,.33)+u));
}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
`
function materialHook(s,sky,kind,field){
 s.uniforms.field={value:field}
 s.uniforms.phase=phase
 s.uniforms.horizon={value:sky}
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;')
 s.fragmentShader=directions+s.fragmentShader
 const effects={
  Basalt:`
   float row=floor(wp.y*2.5+floor(phase*5.));
   float jump=hash(vec2(row,29.31));
   vec3 data=texture2D(field,wp.xz*.067+wp.y*.002).rgb;
   float slice=step(.985,jump)*step(.39,data.r);
   outgoingLight+=slice*(.49+.45*sin(3.*wp.y))*vec3(.014,.09,.16);
   outgoingLight*=.51+.8*data.r;
   float shift=step(.955,hash(vec2(row,8.)))*smoothstep(.88,1.,sin(2.*phase+wp.y*.74));
   outgoingLight+=shift*vec3(.09,.23,.29)*texture2D(field,wp.xz*.45).r;
  `,
  Asphalt:`
   vec2 road=wp.xz;
   float path=1.7*texture2D(field,wp.xz*.14).r-.91+sin(road.x*.54+road.y*.25)+sin(road.y*.42+road.x*.31)+sin(road.y*.76-road.x*.07);
   float caustic=smoothstep(1.35,2.83,path);
   vec3 split=spectrum(.16*road.x+.073*road.y+phase*.084+diffuseColor.r*.46);
   outgoingLight*=.85+.3*hash(floor(wp.xz*57.));
   outgoingLight+=split*caustic*.092+skyAt(reflect(eye,N))*.135*pow(1.-abs(dot(eye,N)),4.);
  `,
  Metal:`outgoingLight+=skyAt(reflect(eye,N))*.24;`,
  Prism:`
   vec3 reflection=reflect(eye,N);
   vec3 ray=refract(eye,N,.71);
   vec3 glass=vec3(skyAt(ray+N*.06).r,skyAt(ray).g,skyAt(ray-N*.06).b);
   float f=1.-abs(dot(eye,N));
   vec3 film=spectrum(dot(reflection,vec3(1.1,.6,.72))+.024*wp.y+phase*.062);
   outgoingLight=pow(glass,vec3(1.5))*.41+pow(skyAt(reflection),vec3(1.4))*1.18+pow(f,3.)*.41+film*.12+vec3(.015);
   vec3 lens=texture2D(field,wp.xz*.016+wp.y*.013).rgb;
   outgoingLight+=film*pow(lens.r,6.)*.55;
   float sparkle=smoothstep(.34,.58,skyAt(reflection).r);
   outgoingLight+=spectrum(.01*wp.z+.3*reflection.x)*.45*sparkle;
   diffuseColor.a=.53+.45*f;
  `,
  Water:`
   vec2 uv=vec2(wp.x*.18+wp.z*.016,wp.y*.008+phase*.104);
   float w=texture2D(field,uv).r;
   float spray=texture2D(field,uv*vec2(1.9,5.8)).r;
   outgoingLight=mix(vec3(.09,.21,.35),vec3(.84,.87,.95),.75*w+.43*spray);
   diffuseColor.a=(.04+pow(w,2.)*.37)*smoothstep(-79.,-15.,wp.y);
  `,
  Signal:`outgoingLight+=diffuseColor.rgb*1.34;`
 }
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 eye=normalize(wp-cameraPosition);
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 ${effects[kind]||''}
 outgoingLight*=.48+.52*smoothstep(-55.,4.,wp.y);
 #include <opaque_fragment>
 `).replace('#include <fog_fragment>',`
 vec3 air=mix(vec3(.23,.35,.53),vec3(.87,.59,.59),smoothstep(-.7,.65,eye.x));
 float dist=length(wp-cameraPosition);
 float fDepth=1.-exp(-pow(dist*fogDensity,1.65));
 float vapor=(1.-smoothstep(-85.,-3.,wp.y))*.86*step(.001,fogDensity);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,air,max(vapor,fDepth));
 `)
}
export async function light(scene,r,model,sun){
 const field=await new T.TextureLoader().loadAsync('./Gneiss.png')
 field.wrapS=field.wrapT=T.RepeatWrapping
 const sky=await new T.TextureLoader().loadAsync('./Eventide.png')
 sky.colorSpace=T.SRGBColorSpace
 sky.wrapS=T.RepeatWrapping
 const vapor=document.createElement('canvas')
 vapor.width=vapor.height=128
 const ctx=vapor.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(.48,'#ffffff65');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const plume=new T.CanvasTexture(vapor)
 const mist=[]
 let seed=541
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const [x,y,z] of [[-35,71,-7],[-82,15,27],[-110,15,27],[130,-42,38],[-17,47,36],[0,47,36],[93,54,-6],[-164,-36,51],[-158,-121,10],[148,135,2],[-141,105,4]]){
  for(let i=0;i<750;i++){
   const t=rand()
   mist.push(x+(rand()-.5)*(5+9*t),z-(z+80)*t*t,y+t*(3+rand()*11))
  }
 }
 for(let j=0;j<780;j++){
  const t=rand()
  mist.push(-17+Math.cos(j)*t*6,-6+rand()*(1-t)*7,52+Math.sin(j)*t*5)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(mist,3))
 scene.add(new T.Points(geo,new T.PointsMaterial({size:1.68,map:plume,transparent:true,opacity:.054,depthWrite:false,color:0xb7ddff})))
 const cloud=[]
 for(let i=0;i<650;i++)cloud.push((rand()-.5)*720,-65+rand()*28,(rand()-.5)*680)
 const bank=new T.BufferGeometry()
 bank.setAttribute('position',new T.Float32BufferAttribute(cloud,3))
 scene.add(new T.Points(bank,new T.PointsMaterial({size:164,map:plume,transparent:true,opacity:.23,depthWrite:false,color:0x948ba9})))
 scene.add(new T.Mesh(new T.SphereGeometry(1250,48,32),new T.ShaderMaterial({
  depthWrite:false,side:T.BackSide,uniforms:{horizon:{value:sky}},
  vertexShader:'varying vec3 wp; void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
  fragmentShader:directions+`void main(){gl_FragColor=vec4(skyAt(normalize(wp)),1.);
  #include <colorspace_fragment>
  }`
 })))
 r.shadowMap.enabled=true
 r.shadowMap.autoUpdate=false
 r.shadowMap.type=T.PCFShadowMap
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-188,right:188,top:188,bottom:-188,near:1,far:800})
 sun.shadow.normalBias=.17
 sun.shadow.bias=-.00017
 model.traverse(obj=>{
  if(!obj.isMesh)return
  const m=obj.material
  const kind=m.name
  if(kind==='Prism'){m.side=T.DoubleSide;m.transmission=0;m.forceSinglePass=true} // Custom shader already refracts the panorama.
  m.transparent=kind==='Prism'||kind==='Water'
  obj.castShadow=!m.transparent
  obj.receiveShadow=true
  if(m.transparent)m.depthWrite=false
  if(kind==='Water')m.forceSinglePass=true
  if(m.map){
   m.map.anisotropy=4
   m.bumpMap=m.map
   m.bumpScale=kind==='Asphalt'?.012:.265
  }
  m.customProgramCacheKey=()=>kind
  m.onBeforeCompile=s=>materialHook(s,sky,kind,field)
 })
}
