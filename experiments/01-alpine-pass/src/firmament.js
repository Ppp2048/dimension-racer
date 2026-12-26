import * as T from 'three'

// A periodic 3D density field. Pre-filter the small octaves once, then sample
// the same volume from the road, planar reflection and moving body probes.
export function cloudField(){
  let seed=55438
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const n=96, density=new Float32Array(n**3)
  for(const [f,weight] of [[4,.51],[8,.25],[16,.135],[32,.07],[64,.035]]){
    const lattice=Float32Array.from({length:f**3},random)
    const mix=(a,b,t)=>a+(b-a)*t
    const row=Array.from({length:n},(_,i)=>{
      const u=i*f/n,a=Math.floor(u),t=u-a
      return [a,(a+1)%f,t*t*(3-2*t)]
    })
    let i=0
    for(const [z,w,t] of row)for(const [y,v,s] of row){
      const a=(z*f+y)*f,b=(z*f+v)*f,c=(w*f+y)*f,d=(w*f+v)*f
      for(const [x,u,r] of row){
        const lerp=base=>mix(lattice[base+x],lattice[base+u],r)
        density[i++]+=weight*mix(mix(lerp(a),lerp(b),s),mix(lerp(c),lerp(d),s),t)
      }
    }
  }
  const tex=new T.Data3DTexture(Uint8Array.from(density,v=>v*255),n,n,n)
  tex.format=T.RedFormat
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}

const vertexShader=`
  varying vec3 ray;
  void main(){
    ray=position;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position.z=gl_Position.w*.999999;
  }`
const fragmentShader=`
  precision highp sampler3D;
  uniform sampler3D field;
  uniform sampler2D ridge;
  uniform float clock;
  varying vec3 ray;
  float volume(vec3 p){return texture(field,p).r;}
  float hash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.131,.127,.103));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float sampleCloud(vec3 q){
    float rough=volume(3.34*q+vec3(.25,.03,.13));
    return volume(q)+.21*(rough-.49);
  }
  vec4 clouds(vec3 v,vec3 sun,bool lower){
    // World-space wind, finite cloud base and summit, front-to-back opacity.
    float y=lower?-v.y:v.y;
    float base=lower?30.+cameraPosition.y:224.-cameraPosition.y;
    float thick=lower?66.:143.;
    float stepSize=thick/(float(STEPS)*max(y,.03));
    float start=base/max(y,.03);
    float fade=1.-smoothstep(lower?185.:1100.,lower?520.:3200.,start);
    if(fade<.001)return vec4(0.);
    vec3 wind=vec3(clock*2.3,0.,clock*.88);
    vec3 light=normalize(vec3(sun.x,.49,sun.z));
    vec3 stretch=lower?vec3(.0024,.0047,.0024):vec3(.00115,.00196,.00115);
    float phase=pow(max(0.,dot(v,sun)),6.);
    float jitter=hash(floor(gl_FragCoord.xy))*.65+.15;
    vec4 sum=vec4(0.);
    for(int i=0;i<STEPS;i++){
      float f=(float(i)+jitter)/float(STEPS);
      vec3 pos=cameraPosition+v*(start+stepSize*(float(i)+jitter));
      vec3 q=(pos+wind)*stretch;
      float shell=(f-.49)*(f-.49);
      float rho=sampleCloud(q)-COVER-.72*shell+(lower?.127:0.);
      if(rho<=0.)continue;
      float shade=volume(q+light*.081)-.45-.46*shell;
      float sunlit=exp(-max(0.,shade)*9.);
      float a=(1.-exp(-rho*stepSize*(lower?.13:.061)))*(1.-sum.a);
      float height=lower?1.-f:f;
      vec3 ambient=mix(vec3(.034,.052,.105),vec3(.25,.28,.39),height);
      vec3 direct=mix(vec3(.41,.218,.185),vec3(1.14,.72,.37),phase);
      ambient*=1.26; direct=vec3(.7,.66,.57)*(.64+phase*.92);
      sum+=vec4(ambient+direct*sunlit*(.48+height),1.)*a;
      if(sum.a>.987)break;
    }
    return sum*fade;
  }
  void main(){
    vec3 v=normalize(ray);
    vec3 sun=normalize(vec3(-.87,.24,-.49));
    // Retain only the distant alpine relief in front of the storm volume.
    vec2 uv=vec2(.46+atan(v.x,-v.z)/2.47,.18+asin(v.y)/.865);
    vec3 land=texture2D(ridge,uv).rgb;
    float m=dot(v,sun);
    vec3 c=mix(vec3(.53,.61,.68),vec3(.046,.136,.28),smoothstep(.0,.54,v.y));
    c+=vec3(1.35,.65,.26)*pow(max(m,0.),12.);
    vec4 cloud=clouds(v,sun,false);
    c=mix(land,cloud.rgb+c*(1.-cloud.a),smoothstep(.34,.66,uv.y));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`

export function skyVolumes(earth,ridge){
  const field=cloudField(), clock={value:0}
  ridge.wrapS=T.MirroredRepeatWrapping
  const steps=matchMedia('(pointer:coarse)').matches?9:15
  const defines={STEPS:steps,COVER:'.425'}
  const material=new T.ShaderMaterial({
    uniforms:{clock,field:{value:field},ridge:{value:ridge}},
    vertexShader,fragmentShader,defines,side:T.BackSide,depthWrite:false
  })
  const sky=new T.Mesh(new T.SphereGeometry(1,48,24),material)
  sky.frustumCulled=false
  sky.renderOrder=1000
  earth.add(sky)
  return time=>clock.value=time
}
