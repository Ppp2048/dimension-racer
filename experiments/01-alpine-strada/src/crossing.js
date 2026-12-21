import * as T from 'three'
import {roadPoint,tunnels} from './route.js'
const APPROACH=tunnels[2][1]
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One tile of random values sampled at several scales. Mipmaps keep the
// distant threads from crawling as the vanishing point comes into view.
function turbulence(){
  const bytes=new Uint8Array(256*256)
  let seed=71
  for(let i=0;i<bytes.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    bytes[i]=seed>>>24
  }
  const map=new T.DataTexture(bytes,256,256,T.RedFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return {value:map}
}

const field=`
  uniform float clock,gain,arrival;
  uniform sampler2D mist;
  varying vec2 coord;
  float noise(vec2 p){return texture2D(mist,p/256.).r-.5;}
  float plume(vec2 p){
    mat2 rot=mat2(1.81,1.12,-1.12,1.81);
    float v=noise(p);
    p=rot*p;
    v+=.48*noise(p);
    p=rot*p;
    return v+.22*noise(p)+.11*noise(rot*p);
  }
  vec3 ice=vec3(.24,.58,1.);
  vec3 hot=vec3(.88,.96,1.);
  vec3 gold=vec3(1.,.58,.22);
`

// A luminous throat follows the actual exit plane. Depth testing keeps
// the tunnel lip, traffic and player in front. Its spill reaches the car
// and asphalt via the game's existing reflection passes.
function throat(uniforms){
  const g=new T.PlaneGeometry(12,12)
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 coord;void main(){
      coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:field+`
    void main(){
      float r=length(coord);
      vec2 axis=coord/max(.001,r);
      vec2 p=axis*3.+vec2(r*3.,clock*.48);
      float swirl=plume(p+plume(p*.75));
      float edge=r-.58-.095*swirl-.14*arrival;
      float haze=exp(-abs(edge)*6.);
      float core=exp(-r*r*6.)*(.66+.6*swirl);
      float arc=exp(-abs(edge)*75.)*(1.1+swirl);
      vec3 glow=ice*haze*(.75+swirl)+hot*(arc*1.9+core*.76);
      glow+=arrival*(hot*.74+ice*(.49+.45*swirl))*(1.-smoothstep(.54,.98,r));
      glow+=gold*exp(-abs(edge-.12)*28.)*max(0.,swirl+.16);
      gl_FragColor=vec4(glow*gain*(1.-smoothstep(.78,1.,r)),1.);
    }`
  }))
  mesh.position.copy(roadPoint(APPROACH+3,0,2.42))
  mesh.lookAt(roadPoint(APPROACH-4,0,2.42))
  return mesh
}

// The ribbons are fixed to the surveyed course. Only the light propagates.
// Position, velocity, lane and wheel rotation remain in the same world.
function stream(surface,uniforms) {
  const positions=[],uv=[],index=[]
  const n=surface?1:68
  for(let d=-160;d<=116;d+=2){
    const s=d+APPROACH
    const flare=T.MathUtils.smoothstep(d,-12,116)
    for(let j=0;j<=n;j++){
      const angle=-.33+(Math.PI+.66)*j/n
      const x=surface?8.4*(j-.5):4.56*Math.cos(angle)*(1+flare*8)
      const y=surface?.026:1.96+4.13*Math.sin(angle)*(1+flare*7)
      const k=positions.length/3
      const point=roadPoint(s,x,y)
      positions.push(point.x,point.y,point.z)
      uv.push(j/n,d)
      if(j&&d>-160)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  return new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{...uniforms,floorLayer:{value:+surface}},
    transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`varying vec2 coord; void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:field+`
      uniform float floorLayer;
      void main(){
        float a=coord.x,z=coord.y;
        float fade=smoothstep(-158.,-78.,z)*(1.-smoothstep(0.,42.,z));
        float t=clock;
        // Slower eddies break up faster, finer streamers. No repeating
        // colour wheel or parallel stripes around the bore.
        vec2 p=vec2(a*7.,z*.047-t*.69);
        float wind=plume(p*.8+vec2(.08*t,2.));
        p.x+=.78*wind+.22*sin(z*.057+t*.46);
        float veil=plume(p*vec2(2.6,1.3)-vec2(0.,t*1.65));
        float fine=plume(p*vec2(10.,2.3)+vec2(0.,-t*3.6));
        float gate=smoothstep(-.23,.47,wind+.62*veil+.1);
        float fold=p.x+.15*veil+.045*fine;
        float ridge=abs(sin(3.6*fold+.19*z*.05));
        float filament=exp(-ridge*22.)+.38*exp(-ridge*5.);
        float sparks=pow(max(0.,.5+noise(vec2(a*284.,z*2.-t*19.))),18.);
        float edge=abs(a*2.-1.);
        float breath=.62+.38*cos(z*.105-t*3.2+wind*3.);
        vec3 tint=mix(ice,vec3(.55,.31,.94),smoothstep(.07,.55,veil)*.76);
        tint=mix(tint,gold,smoothstep(.19,.41,wind-.42*veil));
        vec3 glow=tint*(.11+.62*gate)*(1.+.75*veil+.44*fine)*breath;
        glow+=mix(tint,hot,.53)*filament*(.23+gate)*(.61+fine)*2.5;
        glow+=gold*sparks*gate*1.3;
        // Short pools of grazing light leave the tyre contact and lane
        // markings legible even when a bolt fires beside the driver.
        if(floorLayer>.5){
          glow=(ice*.18+hot*(.16+.3*fine))*breath*(.45+gate)*(.1+edge*edge);
        }
        glow*=1.-smoothstep(.88,1.,edge);
        gl_FragColor=vec4(max(glow,vec3(0.))*fade*gain,1.);
      }`
  }))
}

// Branches of each strike share a single draw and intensity envelope.
function strike(start,end,scale,color,seed){
  const pieces=[]
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function bolt(a,b,r,main){
    const pts=[a,b]
    for(let i=0;i<(main?6:4);i++){
      for(let j=pts.length-1;j>0;j--){
        const p=pts[j-1].clone().lerp(pts[j],.5)
        const d=pts[j].distanceTo(pts[j-1])*.52
        p.addScaledVector(new T.Vector3(rng()-.5,rng()-.5,rng()-.5),d)
        pts.splice(j,0,p)
      }
    }
    pieces.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length,r,4,false))
    if(main)for(let i=6;i<52;i+=6){
      const dir=new T.Vector3(rng()-.5,rng()-.5,rng()-.5)
      bolt(pts[i],pts[i+9].clone().addScaledVector(dir,scale*33),r*.43,false)
    }
  }
  bolt(start,end,scale,true)
  const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(12),blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  pieces.forEach(g=>g.dispose())
  return mesh
}

// Sparks share one draw call. World positions give real parallax, depth
// occlusion and paint reflections, including in the cockpit camera.
function embers(uniforms){
  const xyz=[],phase=[]
  let seed=188
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<1800;i++){
    const d=APPROACH-rand()*134,angle=rand()*Math.PI
    const r=2.65+1.76*rand()
    const p=roadPoint(d,r*Math.cos(angle),1.28+r*Math.sin(angle))
    xyz.push(p.x,p.y,p.z)
    phase.push(rand(),rand())
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('seed',new T.Float32BufferAttribute(phase,2))
  return new T.Points(g,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec2 seed;
      uniform float clock,gain;
      varying vec3 energy;
      void main(){
        float phase=6.283*seed.x+clock*(1.25+seed.y*2.5);
        vec3 p=position+vec3(.17*cos(phase),.38*sin(phase),0.);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((44.+80.*seed.y)/max(1.,-mv.z),1.,16.);
        energy=mix(vec3(.43,.77,1.),vec3(1.,.62,.24),step(.72,seed.x))
          *gain*pow(.5+.5*cos(phase),4.)*smoothstep(1.,4.,-mv.z);
      }`,
    fragmentShader:`
      varying vec3 energy;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float d=dot(p,p);
        gl_FragColor=vec4(energy*(exp(-20.*d)*.48+exp(-102.*d)*2.),1.);
      }`
  }))
}

export function bridge(scene){
  const group=new T.Group(),clock={value:0},gain={value:0}
  scene.add(group)
  const uniforms={clock,gain,mist:turbulence(),arrival:{value:0}}
  group.add(stream(true,uniforms),stream(false,uniforms),throat(uniforms),embers(uniforms))
  group.visible=false
  const bolts=[]
  for(let j=0;j<10;j++){
    const s=APPROACH-122+j*12, side=j%2?1:-1
    const arc=strike(roadPoint(s,0,6),roadPoint(s+6,side*4.48,1.1),
      .039,j%3?0xafdbff:0xe1efff,j*337+11)
    group.add(arc)
    bolts.push(arc)
  }
  return (s,t,active,reduced=false)=>{
    group.visible=active
    if(!active)return
    const power=T.MathUtils.smoothstep(s,APPROACH-182,APPROACH-34)
    gain.value=power*(reduced?.47:1.18)
    uniforms.arrival.value=T.MathUtils.smoothstep(s,APPROACH-37,APPROACH)
    clock.value=t*(reduced?.23:1)
    for(const [i,arc] of bolts.entries()){
      const pulse=.5+.5*Math.cos(t*(1.98+i*.017)+i*13.71)
      arc.material.opacity=power*(reduced?.12:.032+.97*Math.pow(pulse,4))
      arc.visible=arc.material.opacity>.018
    }
  }
}
