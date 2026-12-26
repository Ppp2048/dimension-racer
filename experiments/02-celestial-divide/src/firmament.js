import * as T from 'three'

// A periodic 3D density field. Pre-filter the small octaves once, then sample
// the same volume from the road, planar reflection and moving body probes.
export function cloudField(n=96){
  let seed=55438
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const density=new Float32Array(n**3)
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
  uniform float clock, tempest;
  varying vec3 ray;
  float volume(vec3 p){return texture(field,p).r;}
  float hash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.131,.127,.103));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float stars(vec2 p,float f){
    vec2 uv=p*f,id=floor(uv);
    vec2 delta=fract(uv)-vec2(.2+.6*hash(id+12.),.2+.6*hash(id+8.));
    float b=hash(id);
    #ifdef DIVIDE
      // Integrate the star over the projected pixel. A point smaller than
      // a texel should fade into the Milky Way instead of blinking.
      vec2 footprint=fwidth(uv);
      float area=1.+15.*dot(footprint,footprint);
      return smoothstep(.88,1.,b)*exp(-dot(delta,delta)*190./area)/area;
    #endif
    return smoothstep(.88,1.,b)*exp(-dot(delta,delta)*190.)*(.85+.15*sin(clock*1.2+b*593.));
  }
  vec3 world(vec3 v,vec3 sun,vec3 bg){
    // Ray/sphere intersection with lit latitude bands and a tilted ring plane.
    #ifdef DIVIDE
      vec3 center=vec3(-1.32,1.18,-6.75);
    #else
      vec3 center=vec3(-3.47,1.83,-8.4);
    #endif
    vec3 axis=normalize(vec3(-.29,.92,.16));
    float d=dot(v,center),h=1.-dot(center,center)+d*d;
    float body=1e4;
    #ifdef DIVIDE
      // Integrate one and a half texels at the planet limb in the sky bake.
      float width=max(.001,fwidth(h)*.78);
      vec3 space=bg;
      if(h> -width&&d>0.){
    #else
      if(h>0.&&d>0.){
    #endif
      body=d-sqrt(max(h,0.));
      vec3 n=v*body-center;
      float lat=dot(n,axis);
      float vein=volume(n*.8+vec3(.002*clock,0.,0.));
      float bands=.52+.09*sin(68.*lat+vein*3.)+.17*vein;
      #ifndef DIVIDE
        bands+=.03*sin(380.*lat);
      #endif
      #ifdef DIVIDE
        vec3 distantSun=normalize(vec3(.94,.34,-.36));
        float terminator=max(dot(n,distantSun),0.);
        float edge=1.-max(0.,dot(n,-v));
        float sea=volume(n*.93+vein*.21);
        bands=mix(.11+.48*sea,bands,.57);
      #else
        float terminator=max(dot(n,sun),0.);
      #endif
      vec3 albedo=mix(vec3(.22,.22,.36),vec3(1.,.72,.5),bands);
      bg=albedo*(.046+1.6*terminator)+vec3(.32,.38,.65)*pow(1.-max(dot(n,-v),0.),3.)*(.22+terminator);
    }
    #ifdef DIVIDE
      if(body<100.){
        vec3 normal=normalize(v*body-center);
        float rim=pow(1.-max(0.,dot(normal,-v)),3.);
        bg+=vec3(.20,.42,1.)*rim*(.63+.57*normal.x);
        bg=mix(space,bg,smoothstep(-width,width,h));
      }
    #endif
    float distanceToRing=dot(center,axis)/dot(v,axis);
    if(distanceToRing>0.&&distanceToRing<body){
      vec3 p=v*distanceToRing-center;
      float r=length(p);
      if(r>1.32&&r<2.43){
        float response=1.;
        #ifdef DIVIDE
          response=1.-smoothstep(.003,.02,fwidth(r));
        #endif
        float opacity=(.48+response*(.13*sin(150.*r)+.08*sin(391.*r)))*smoothstep(1.32,1.66,r)*(1.-smoothstep(2.14,2.43,r));
        float light=dot(p,sun)<0.&&length(cross(p,sun))<1.?.09:.65;
        bg=mix(bg,vec3(1.,.77,.61)*light,opacity*(1.-.95*exp(-abs(r-2.02)*80.)));
      }
    }
    return bg;
  }
  vec3 beyond(vec3 v,vec3 sun){
    float u=atan(v.x,-v.z);
    vec2 uv=vec2(u,asin(v.y));
    vec3 p=1.12*v+vec3(.6,.27,.3);
    float gas=volume(p)+.39*volume(p*2.53)+.16*volume(p*8.7)+.085*volume(p*22.);
    float r=v.y-.43*v.x-.21;
    float band=exp(-4.6*abs(r+(gas-.8)*.29));
    float dust=volume(p*3.+gas*.24)+.34*volume(p*8.7)+.17*volume(p*31.);
    vec3 c=vec3(.005,.009,.033)+vec3(.041,.066,.157)*band*gas;
    c+=mix(vec3(.073,.14,.63),vec3(1.,.29,.21),smoothstep(.64,1.05,dust))
        *band*band*max(0.,gas-.58)*1.97;
    c*=1.-.84*smoothstep(.8,.99,dust)*band;
    c+=vec3(1.,.77,.51)*pow(band,5.)*smoothstep(.77,1.19,gas)*1.21;
    c+=vec3(.81,.89,1.)*(stars(uv,45.)*1.44+stars(uv,132.)*.59+stars(uv,285.)*band*.39);
    return world(v,sun,c);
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
    #ifdef DIVIDE
      float jitter=.5;
    #else
      float jitter=hash(floor(gl_FragCoord.xy))*.65+.15;
    #endif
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
      sum+=vec4(ambient+direct*sunlit*(.48+height),1.)*a;
      if(sum.a>.987)break;
    }
    return sum*fade;
  }
  void main(){
    vec3 v=normalize(ray);
      vec3 sun=normalize(vec3(.49,.077,-1.));
      float m=max(0.,dot(v,sun));
      vec3 c=beyond(v,sun);
      #ifdef DIVIDE
        float air=.72*exp(-max(v.y,0.)*21.);
        float lat=v.y-.16-.25*v.x+.035*sin(8.*v.x);
        vec3 p=v*1.76;
        float cloudlet=volume(p)+.38*volume(p*3.)+.12*volume(p*7.);
        float lane=exp(-abs(lat+(cloudlet-.69)*.37)*12.);
        vec3 ether=mix(vec3(.05,.11,.48),vec3(.74,.18,.48),smoothstep(.45,.92,cloudlet));
        c+=lane*ether*smoothstep(.43,.98,cloudlet)*smoothstep(.005,.18,v.y);
      #else
        float air=exp(-max(v.y,0.)*10.7);
      #endif
      c=mix(c,vec3(.176,.159,.24)+vec3(1.26,.51,.15)*pow(m,22.),air);
      c+=vec3(1.,.63,.34)*(1.04*pow(m,94.)+3.8*pow(m,1700.)+11.*smoothstep(.999921,.99995,m));
      c=mix(c,vec3(.165,.164,.26),1.-smoothstep(-.25,.01,v.y));
      vec4 cloud=clouds(v,sun,v.y<0.);
      c=c*(1.-cloud.a)+cloud.rgb;
    c=mix(c,c*vec3(.088,.185,.43)+vec3(.009,.021,.057)*(.4+cloud.a),tempest);
    #ifdef DIVIDE
      vec3 glow=vec3(.43,.34,.65)*exp(-abs(v.y-.065)*8.);
      c=c*vec3(.72,.83,1.05)+glow*.084+vec3(.009,.008,.024);
    #endif
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`

export function skyVolumes(group,tour=false){
  const field=cloudField(tour?64:96), clock={value:0},tempest={value:0}
  const steps=matchMedia('(pointer:coarse)').matches?9:15
  {
    const defines={STEPS:tour?6:steps,COVER:tour?'.642':'.594'}
    if(tour)defines.DIVIDE=1
    const material=new T.ShaderMaterial({
      uniforms:{clock,tempest,field:{value:field}},
      vertexShader,fragmentShader,defines,side:T.BackSide,depthWrite:false
    })
    const sky=new T.Mesh(new T.SphereGeometry(1,48,24),material)
    sky.frustumCulled=false
    sky.renderOrder=1000
    group.add(sky)
  }
  return (time,storm=0)=>{clock.value=time;tempest.value=storm}
}
