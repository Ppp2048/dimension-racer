// The night of the crash, written into Alpine's own shaders. Every line is
// behind night.x, which is zero outside the story, so free drive is untouched.
//   dawn: the same camera and wet road by daylight, for the rest of the chapter. Zero in free drive too.
//   night: how much of it is night, lightning, lorry hazard lamps, water on the lens
//   bolt:  bearing of the lightning, its shape, its brightness
export const beam=/*glsl*/`
// Two dipped lamps with their flat top edge, and a narrow main beam above it.
float lampBeam(vec3 p,vec3 at,vec3 way,float tilt){
  vec3 q=p-at-vec3(0.,.66,0.);
  float f=dot(q.xz,way.xz)-1.7;
  if(f<.15)return 0.;
  float r=dot(q.xz,vec2(-way.z,way.x)),w=1./(f+.8);
  float ay=q.y*w-tilt;
  float split=mix(.66,.0,smoothstep(3.,16.,f));
  float ax=(abs(r)-split)*w;
  float dipped=(exp(-ax*ax*6.5)+.24*exp(-ax*ax*.9))*(1.-smoothstep(-.025,.06,ay-max(0.,r*w)*.10))*smoothstep(-.8,-.12,ay);
  float ahead=r*w;
  float main=exp(-ahead*ahead*30.-ay*ay*34.);
  return (dipped*.92+main*1.05)*mix(.34,1.,smoothstep(2.,21.,f))*smoothstep(.15,2.6,f)/(1.+f*f/1500.);
}
`
/** The night on your own paint: the bridge lanterns sliding over it, and the storm drawing its outline. */
export const nightPaint=/*glsl*/`
uniform vec4 night,posts[6];uniform float dawn;uniform vec3 sun,keyLight,bounce;
float coatOf(vec3 n,vec3 v,vec3 l,float a2){
  vec3 h=normalize(l+v);float nh=max(0.,dot(n,h)),vh=max(.2,dot(v,h)),d=nh*nh*(a2-1.)+1.;
  return min(18.,a2/(d*d*vh*vh*4.))*max(0.,dot(n,l));
}
// The low sun on the lacquer. The probe knows whether a hill or a tunnel stands in front of it.
vec3 dayOn(vec3 here,vec3 n,vec3 base,samplerCube around){
  vec3 v=normalize(cameraPosition-here);float open=smoothstep(.45,.95,textureLod(around,sun,3.).r);
  // Sun and sky on the colour itself, under the lacquer.
  vec3 under_=base*(bounce*(.55+.45*n.y)*.75+keyLight*max(0.,dot(n,sun))*(.25+.75*open)*1.1);
  return dawn*under_+dawn*open*keyLight*(.10*coatOf(n,v,sun,.0035)+.05*coatOf(n,v,sun,.05));
}
vec3 nightOn(vec3 here,vec3 n,vec3 base){
  vec3 v=normalize(cameraPosition-here),sum=vec3(0.);
  if(posts[0].w>0.)for(int i=0;i<6;i++){
    vec3 q=posts[i].xyz-here;float r2=dot(q,q);q*=inversesqrt(r2);
    sum+=vec3(1.,.67,.36)*posts[i].w*(base*max(0.,dot(n,q))*.9+.075*coatOf(n,v,q,.012))*9./(5.+r2);
  }
  vec3 behind=normalize(vec3(-v.x,.46,-v.z));
  sum+=vec3(.60,.74,1.)*(.08+min(night.y,.7)*.5)*(base*.4+.05*coatOf(n,v,behind,.06))*(1.-.72*max(0.,n.y));
  return sum*night.x;
}
`
const storm=/*glsl*/`
uniform vec4 night,bolt;
uniform float dawn;
uniform vec3 hazardPos;
uniform float beamTilt;
// The lanterns on the lake bridge nearest the picture: where they hang, and how lit.
uniform vec4 posts[6];
`+beam+/*glsl*/`
vec3 postsAt(vec3 p){
  float e=0.;
  if(posts[0].w>0.)for(int i=0;i<6;i++){vec3 q=posts[i].xyz-p;float r2=dot(q,q);e+=posts[i].w*max(0.,q.y+1.)/((10.+r2)*sqrt(10.+r2));}
  return vec3(1.,.67,.36)*e*13.;
}
float lampAt(vec3 p){return lampBeam(p,playerPos,playerDir,beamTilt);}
vec3 hazardAt(vec3 p){vec3 q=hazardPos-p;return vec3(1.,.40,.05)*night.z*11./(5.+dot(q,q));}
// At night a surface is only the sky's faint light times its own colour, so its
// colour can be read back and lit again by the lamps.
vec3 lampLit(vec3 c,vec3 p){
  vec3 own=min(c/max(bounce*.92,vec3(.012)),vec3(.82));
  vec3 lit=own*night.x*(vec3(1.,.95,.86)*lampAt(p)*1.35+hazardAt(p)+postsAt(p)*1.3);
  return c+lit/(1.+.55*lit);
}
// Rain in the air scatters the beams back.
vec3 beamAir(vec3 c,vec3 p){
  vec3 ray=p-cameraPosition;
  float far=length(ray),reach=min(far,64.),glow=0.;
  vec3 dir=ray/max(.01,far),amber=vec3(0.);
  float j=fract(sin(dot(p.xy+p.zz,vec2(12.9898,78.233)))*43758.5453);
  for(int i=0;i<4;i++){
    vec3 q=cameraPosition+dir*reach*(float(i)+j)*.25;
    glow+=lampAt(q);amber+=hazardAt(q);
  }
  float drift=.62+.76*texture2D(fields,p.xz*.021+vec2(clock*.05,-clock*.031)).g;
  return c+night.x*reach*.25*drift*(vec3(.80,.89,1.)*glow*.0098+amber*.006);
}
`
export const lightEdits=[
  "    this.weather=0\n    this.local={}","    this.weather=0\n    this.u.night=U(new T.Vector4(0,0,0,0));this.u.bolt=U(new T.Vector4(0,0,0,0));this.u.hazardPos=U(V());this.u.beamTilt=U(0);this.u.dawn=U(0);this.u.posts=U(Array.from({length:6},()=>new T.Vector4()))\n    this.local={}",
  "vec3 aerial(vec3 col,vec3 p){",storm+"vec3 aerialWet(vec3 col,vec3 p){",
  "vec3 ambientLight(vec3 n,vec3 p){","vec3 aerial(vec3 col,vec3 p){\n  if(night.x>0.)col=lampLit(col,p);\n  return aerialWet(col,p);\n}\nvec3 ambientLight(vec3 n,vec3 p){",
  "export function makeSky(u){",`const stormSky=/*glsl*/\`
float jag(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash21(vec2(i,7.3)),hash21(vec2(i+1.,7.3)),f)-.5;}
float path(float h,float seed){return jag(h*8.+seed)*.17+jag(h*27.+seed*2.)*.055+jag(h*83.+seed*3.)*.017;}
vec3 stormSky(vec3 d,vec3 c){
  float h=d.y,az=atan(d.x,-d.z);
  vec2 q=d.xz/(abs(h)+.2);
  float n=texture2D(fields,q*.031+clock*.0009).g*.55+texture2D(fields,q*.094-clock*.0015).b*.3+texture2D(fields,q*.27).r*.15;
  float body=smoothstep(.30,.72,n);
  vec3 dark=mix(vec3(.034,.043,.064),vec3(.118,.138,.182),body)*mix(1.25,.8,smoothstep(0.,.6,h));
  c=mix(c,dark,night.x);
  float da=az-bolt.x;da-=6.2831853*floor(da/6.2831853+.5);
  float spread=exp(-da*da*2.2-max(0.,h-.25)*1.4);
  c+=vec3(.60,.69,.96)*night.y*(.12+1.05*spread)*(.18+1.25*body);
  if(bolt.z>0.&&h>-.01&&h<.75){
    float s=bolt.y,x=da-path(h,s),line=exp(-abs(x)*760.)+.30*exp(-abs(x)*60.)+.10*exp(-abs(x)*13.);
    for(int i=0;i<4;i++){
      float k=float(i),top=.16+.13*k+.05*hash21(vec2(k,s)),run=top-h;
      if(run<0.||run>.17)continue;
      float lean=(hash21(vec2(s,k+3.))>.5?1.:-1.)*(.5+.5*hash21(vec2(k,s+5.)));
      float b=da-path(top,s)-run*lean-jag(h*46.+k*9.+s)*.03;
      line+=(.62*exp(-abs(b)*1150.)+.12*exp(-abs(b)*80.))*(1.-run/.17);
    }
    c+=vec3(.88,.92,1.)*line*bolt.z*1.9;
  }
  return c;
}\`
export function makeSky(u){`,
  "    fragmentShader:common+skyFunctions+`","    fragmentShader:common+skyFunctions+stormSky+`"
]
/** Goes last in the sky's own main. */
export const skyEnd="        if(night.x>0.)c=beamAir(d.y>-.004?stormSky(d,c):mix(c,vec3(.022,.028,.042)+vec3(.13,.15,.21)*night.y,night.x),cameraPosition+d*300.);\n"

/** Wet asphalt at night. Light is added up as real light adds up, on squared colours, and only then
 *  turned back into a picture. Asphalt under water loses its own colour and becomes a poor mirror:
 *  2% straight down, nearly everything at a glancing look. So a lit road is dark from behind the
 *  lamps, blinding from in front of them, and every lamp is pulled into a long streak. */
const wetRoad=/*glsl*/`
float skinOf(vec3 n,vec3 v,vec3 l,float a){
  vec3 h=normalize(l+v);float nh=max(0.,dot(n,h)),vh=max(.045,dot(v,h)),a2=a*a,d=nh*nh*(a2-1.)+1.,f=1.-vh;
  float f2=f*f;
  return a2/(3.1416*d*d)*(.02+.98*f2*f2*f)*.25/(vh*vh+.02)*max(0.,dot(n,l));
}
`

const nightRoad=`
  if(dawn>0.){
    // The storm has passed over, and the road is still wet from it. The asphalt is dark, the sky lies in the ruts
    // and the gutter, and the low sun burns a path along it.
    float rut=exp(-sq((lane-1.12)*2.5))+exp(-sq((lane-2.78)*2.5));
    float film=sat(.20+moisture*.75+.26*rut+.22*sideGutter);
    float pond=smoothstep(.57,.75,water+.085*rut+.09*sideGutter-.035);
    float stone=rock.b*.62+grit.b*.38;
    vec3 lit=base*(amb+sunColor*shadow+artificial*.84)*occlusion*ao;
    vec3 own=lit*lit*mix(.95,.40,film)*(.50+1.10*stone*stone)*(1.-.62*pond);
    own=mix(vec3(dot(own,vec3(.3,.5,.2))),own,.70);
    vec3 wn=normalize(norm+vec3(bump.x,0.,bump.y)*mix(.155,.012,pond));
    float a=mix(mix(.36,.21,film),.05,pond);
    vec3 shine=keyLight*keyLight*1.2*min(skinOf(wn,v,sun,a),30.)*shading*mix(film,1.,pond);
    shine/=1.+max(shine.r,max(shine.g,shine.b))*.75;
    float nv=max(.02,dot(norm,v)),f=1.-nv;f*=f*f*f*f;
    float smear=mix(.075,.004,pond)*(.35+.65*smoothstep(3.,30.,dist));
    float sharp=min(3.,footprint)+mix(2.1,.15,pond);
    vec3 around=vec3(0.);float all=0.;
    for(int i=-2;i<=2;i++){
      float t=float(i),w=exp(-t*t*.32);
      vec3 e=textureLod(mirrorMap,clamp(uvRefl+vec2(0.,(t+.4*(rock.a-.5))*smear*.5),.002,.998),sharp).rgb;
      around+=e*e*(1.+1.6*smoothstep(.80,1.,max(e.r,e.g)))*w;all+=w;
    }
    around=mix(mist*mist*.7,around/all,valid*(1.-smoothstep(110.,240.,dist)));
    vec3 sum=own+shine*(1.-.4*lines)+around*(.022+.978*f)*mix(film*.95,1.,pond)*mix(1.,ao,.75)*(1.-.35*lines);
    c=mix(c,sqrt(max(sum,vec3(0.))),dawn*(1.-inside));
  }
  if(night.x>0.){
    // Tyres have worn two ruts in each lane, and that is where the water stands.
    float rut=exp(-sq((lane-1.12)*2.5))+exp(-sq((lane-2.78)*2.5));
    float film=sat(.30+moisture*.75+.22*rut);
    float pond=smoothstep(.60,.80,water+.085*rut+.05*sideGutter-.05)*(1.-inside*.9);
    float stone=rock.b*.62+grit.b*.38;
    // Its own colour, soaked: about a third of what it is when dry. The stones stand out, the tar sinks.
    vec3 own=base*base*mix(.62,.30,film)*(.42+1.25*stone*stone)*(1.-.72*pond);
    float gl=lines*(1.-.55*pond);
    vec3 E=amb*amb*1.15+vec3(.30,.36,.52)*night.y*night.y*.32;
    float lamp=lampAt(P);
    vec3 toLamp=normalize(playerPos+vec3(0.,.66,0.)-P);
    // Glass beads in the white paint throw a lamp back to whoever stands behind it.
    float home=max(0.,dot(v,toLamp));home*=home;home*=home;
    vec3 L=vec3(1.,.93,.80)*lamp*(2.1+gl*3.2*home)+hazardAt(P)*hazardAt(P)*1.1+postsAt(P)*1.5;
    // The glow of tail lamps lying on the asphalt.
    float far0=distance(P,playerPos);
    vec3 red=max(vec3(0.),artificial-wash);L+=red*red*vec3(1.6,.5,.5)/(1.+far0*far0*.05);
    vec3 sum=own*(E+L)*occlusion*ao;
    // The wet skin.
    vec3 wn=normalize(norm+vec3(bump.x,0.,bump.y)*mix(.150,.012,pond));
    float a=mix(mix(.34,.20,film),.045,pond);
    vec3 dir=playerDir,across=vec3(-dir.z,0.,dir.x),shine=vec3(0.);
    if(dist<190.)for(int i=0;i<4;i++){
      bool front=i<2;
      vec3 q=playerPos+across*(mod(float(i),2.)<.5?-.66:.66)+dir*(front?2.05:-2.2)+vec3(0.,front?.64:.70,0.)-P;
      float far2=dot(q,q);q*=inversesqrt(far2);
      float out_=front?max(0.,-dot(q,dir)):max(0.,dot(q,dir));
      if(out_<=0.)continue;
      vec3 hue=front?vec3(1.,.93,.80)*(.8+30.*pow(out_,14.)):vec3(1.,.035,.012)*(1.5+3.2*brakePower)*out_;
      shine+=hue*min(skinOf(wn,v,q,a),60.)/(1.+far2*(front?.045:.16));
    }
    if(posts[0].w>0.)for(int i=0;i<6;i++){
      vec3 q=posts[i].xyz-P;float far2=dot(q,q);q*=inversesqrt(far2);
      shine+=vec3(1.,.64,.30)*posts[i].w*8.*min(skinOf(wn,v,q,a),34.)/(1.+far2*.05);
    }
    if(night.z>0.){
      vec3 q=hazardPos-P;float far2=dot(q,q);q*=inversesqrt(far2);
      shine+=vec3(1.,.30,.03)*night.z*13.*min(skinOf(wn,v,q,a),40.)/(1.+far2*.10);
    }
    shine*=film*mix(2.3,1.,pond)*mix(1.,ao,.6);
    // A shoulder: a streak keeps its colour and its shape instead of burning out.
    sum+=shine/(1.+max(shine.r,max(shine.g,shine.b))*1.1);
    // What stands around it, upside down and smeared towards you.
    float nv=max(.02,dot(norm,v)),f=1.-nv;f*=f*f*f*f;
    float smear=mix(.085,.004,pond)*(.35+.65*smoothstep(3.,30.,dist));
    float sharp=min(3.,footprint)+mix(2.3,.15,pond);
    vec3 around=vec3(0.);float all=0.;
    for(int i=-2;i<=2;i++){
      float t=float(i),w=exp(-t*t*.32);
      vec3 e=textureLod(mirrorMap,clamp(uvRefl+vec2(0.,(t+.4*(rock.a-.5))*smear*.5),.002,.998),sharp).rgb;
      float top_=max(e.r,max(e.g,e.b));
      // The mirror holds nothing brighter than white. A lamp in it was far brighter than that.
      around+=e*e*(1.+4.*smoothstep(.70,1.,top_)*(1.-min(1.,night.y*1.6)))*w;all+=w;
    }
    around=mix(mist*mist*.8,around/all,valid*(1.-smoothstep(110.,240.,dist)));
    sum+=around*(.02+.98*f)*mix(film*.62,1.,pond)*mix(1.,ao,.75)*(1.-.4*gl);
    sum+=vec3(.75,.86,1.)*crown*crown*.40;
    c=mix(c,sqrt(max(sum,vec3(0.))),night.x);
  }
`
export const surfaceEdits=[
  "void main(){\n  vec3 norm=normalize(N);\n  vec3 v=cameraPosition-P;\n  float dist=length(v);\n  v/=dist;\n  float lane=abs(coord.x);\n  float d=coord.y;\n  vec2 uv=vec2(coord.x,d);\n  if(passId>1.5){",
  wetRoad+"void main(){\n  vec3 norm=normalize(N);\n  vec3 v=cameraPosition-P;\n  float dist=length(v);\n  v/=dist;\n  float lane=abs(coord.x);\n  float d=coord.y;\n  vec2 uv=vec2(coord.x,d);\n  if(passId>1.5){",
  "vec3 artificial=localLight(P,playerPos,playerDir,brakePower,max(inside,lampsOn),grain,lampOutput[0],ao);",
  `vec3 artificial=localLight(P,playerPos,playerDir,brakePower,max(inside,lampsOn),grain,lampOutput[0],ao);
  float crown=0.;vec3 wash=vec3(0.);
  if(night.x>0.){
    float lamp=lampAt(P);
    wash=night.x*(vec3(1.,.95,.85)*lamp*1.05+hazardAt(P)*1.2);
    artificial=artificial*mix(1.,.55,night.x)+wash;
    if(dist<34.){
      // Drops bursting on the asphalt.
      for(int i=0;i<2;i++){
        vec2 g=P.xz*(i==0?3.7:5.9)+float(i)*3.1,id=floor(g);
        float t=clock*(i==0?5.1:6.7)+hash21(id)*9.,k=fract(t),n=floor(t);
        vec2 c0=vec2(hash21(id+n),hash21(id.yx+n*1.7))*.64+.18;
        float r=length(fract(g)-c0);
        crown+=step(k,.55)*(1.-k*1.8)*(1.-smoothstep(.02+.10*k,.05+.17*k,r));
      }
      crown*=(1.-smoothstep(14.,34.,dist))*rain*(.05+lamp*1.25+night.y*.55);
    }
  }`,
  "c+=artificial*(.21+moisture*.31+fine*.14);","c+=(artificial-wash*.84)*(.21+moisture*.31+fine*.14);",
  "  c*=ao;\n  gl_FragColor=vec4(aerial(c,P),1.);\n}`\nconst groundFrag","  c*=ao;\n"+nightRoad+"  gl_FragColor=vec4(night.x>0.?aerialWet(c,P):aerial(c,P),1.);\n}`\nconst groundFrag"
]
export const weatherEdits=[
  "  varying float intensity;\n  const vec3 dimensions","  varying float intensity;\n  varying vec3 tone;\n  uniform vec4 night;\n  uniform vec3 playerPos,playerDir,hazardPos;\n  uniform float beamTilt;\n"+beam+"  const vec3 dimensions",
  "    intensity=fade*strength*(1.-dusk*.234)*(1.-canopy*.162);",`    intensity=fade*strength*(1.-dusk*.234)*(1.-canopy*.162);
    tone=vec3(-1.);
    if(night.x>0.){
      vec3 at=cameraPosition+local;
      vec3 q=hazardPos-at;
      float lit=lampBeam(at,playerPos,playerDir,beamTilt);
      vec3 amber=vec3(1.,.42,.06)*night.z*10./(5.+dot(q,q));
      tone=vec3(.10,.125,.17)+vec3(.95,.97,1.)*lit*1.5+amber+vec3(.8,.88,1.1)*night.y*.8;
      intensity*=.62+3.4*lit+1.8*amber.r+night.y*1.5;
      width*=1.5;trace*=1.7;
    }`,
  "  varying float intensity;\n  uniform vec3 mist;","  varying float intensity;\n  varying vec3 tone;\n  uniform vec3 mist;",
  "gl_FragColor=vec4(mist*.819+.348,","gl_FragColor=vec4(tone.r<0.?mist*.819+.348:tone,"
]
export const opticsEdits=[
  // A real lens is sharp at one distance only. In a story shot what lies nearer or farther melts into discs.
  "  vec3 develop(vec2 uv){\n    vec4 sm=texture2D(accumulated,uv);\n    vec3 c=sm.rgb;",
  `  uniform vec4 focus;uniform float clipNear;
  vec3 lensBlur(vec2 uv,vec4 sm){
    float near=sm.a*sm.a*.3156167/clipNear,r=min(abs(near-focus.x)*focus.y,focus.z);
    if(near<=focus.x*.02)r=min(focus.x*focus.y,focus.z);
    vec3 sum=sm.rgb*sm.rgb;float all=1.,turn=noise(gl_FragCoord.xy)*6.2832,wide=r;
    vec2 k=vec2(1./aspect,1.);
    // How far does anything around here spill? Look first, so that every tap lands where it counts and a sharp place stays clean.
    for(int i=0;i<8;i++){
      float b=float(i)*.7854+.3,far=mod(float(i),2.)<.5?.45:.9;
      float q=texture2D(accumulated,uv+vec2(cos(b),sin(b))*far*focus.z*k).a,n=q*q*.3156167/clipNear;
      if(n<near)wide=max(wide,min(abs(n-focus.x)*focus.y,focus.z));
    }
    if(wide<.0008)return sm.rgb;
    for(int i=0;i<26;i++){
      float t=(float(i)+.5)/26.,b=turn+float(i)*2.39996;
      vec2 at=uv+vec2(cos(b),sin(b))*sqrt(t)*wide*k;
      vec4 q=texture2D(accumulated,at);
      float n=q.a*q.a*.3156167/clipNear,own=min(abs(n-focus.x)*focus.y,focus.z);
      // A neighbour only spills over here if it is itself out of focus that far, or lies behind.
      float reach=n>near?own:min(own,r),w=smoothstep(sqrt(t)*wide*.86,sqrt(t)*wide*1.04+.0006,reach);
      float top=max(q.r,max(q.g,q.b));
      sum+=q.rgb*q.rgb*w*(1.+5.*smoothstep(.75,1.,top));all+=w*(1.+3.*smoothstep(.75,1.,top));
    }
    return sqrt(sum/all);
  }
  vec3 develop(vec2 uv){
    vec4 sm=texture2D(accumulated,uv);
    vec3 c=sm.rgb;
    bool soft=focus.y>0.&&max(night_,dawn)>0.;
    if(soft)c=lensBlur(uv,sm);`,
  "    }else{\n      vec3 a=texture2D(accumulated,uv+displayPixel","    }else if(!soft){\n      vec3 a=texture2D(accumulated,uv+displayPixel",
  "const final=/*glsl*/`","const final=/*glsl*/`\n  uniform vec4 night;uniform float dawn;\n  #define night_ night.x",
  // Vijay's car has its own movement, as yours does. Judged by the road's movement its edges boil.
  "uniform mat4 worldFlow,bodyFlow,skyFlow;","uniform mat4 worldFlow,bodyFlow,skyFlow,rivalFlow;uniform float rivalOn;",
  "    else if(raw.a<.95)history*=.39;","    else if(rivalOn>.5&&raw.a>.44&&raw.a<.69)prev=rivalFlow*clip;\n    else if(raw.a<.95)history*=.39;",
  "    this.oldVP.copy(vp);this.oldBody.copy(car.matrixWorld)","    if(u.rivalNow.value){\n      this.oldRival??=u.rivalNow.value.clone()\n      u.rivalFlow.value.copy(u.rivalNow.value).invert().multiply(inv).premultiply(this.oldRival).premultiply(this.oldVP)\n      this.oldRival.copy(u.rivalNow.value)\n    }\n    this.oldVP.copy(vp);this.oldBody.copy(car.matrixWorld)",
  "bodyFlow:unit(new M()),","bodyFlow:unit(new M()),rivalFlow:unit(new M()),rivalNow:u.rivalNow??=unit(null),rivalOn:u.rivalOn??=unit(0),",
  "weatherRain:u.rainCloud,","weatherRain:u.rainCloud,night:u.night,dawn:u.dawn,offEdge:u.offEdge,keyLight:u.keyLight,bounce:u.bounce,sun:u.sun,smoke:u.smoke??=unit(null),ground:u.ground??=unit(0),eyeWorld:unit(new M()),focus:u.focus??=unit(new T.Vector4()),shock:u.shock??=unit(new T.Vector4()),",
  "    float beams=aura.a*(.23+.77*air)*fog;","    float beams=aura.a*(.23+.77*air)*fog*(1.+2.6*dawn);",
  "    u.clipNear.value=cam.near;u.clipFar.value=cam.far\n","    u.clipNear.value=cam.near;u.clipFar.value=cam.far\n    u.eyeWorld.value.copy(cam.matrixWorld)\n",
  "  void main(){gl_FragColor=vec4(develop(uv0),1.);}\n`",`  uniform vec4 shock;
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  // AgX, the camera curve Blender uses: sixteen stops of light laid out like film, and colours that burn
  // towards white as they get brighter, so a tail lamp has a pale heart and a red halo.
  // After Troy Sobotka's AgX, in the compact form of three.js (MIT).
  vec3 filmic(vec3 c){
    c=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859)*c;
    c=clamp((log2(max(c,vec3(1e-10)))+12.47393)/16.5,0.,1.);
    vec3 a=c*c,b=a*a;
    c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
    // The "medium high contrast" look.
    float y=dot(c,vec3(.2126,.7152,.0722));
    c=pow(max(vec3(0.),mix(vec3(y),c,1.22)),vec3(1.13))*1.06;
    c=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405)*c;
    return clamp(c,0.,1.);
  }
  // The front that closes the road: a wall of dust and cloud as high as the hills, marched through step by step.
  // The low sun stands opposite and lights every billow; behind the first metres there is no light at all.
  uniform sampler3D smoke;uniform mat4 eyeWorld;uniform vec4 offEdge;uniform vec3 sun,keyLight,bounce;uniform vec2 viewExtent,viewShift;uniform float ground;
  float thick(vec3 p,float s,float detail){
    float h=p.y-ground;
    float far=step(1.5,offEdge.w); // seen from far off, the same cloud is larger and softer
    vec3 q=vec3(p.x,p.y*.9,p.z)*mix(.0105,.0036,far)+vec3(0.,-elapsed*.012,0.);
    vec4 big=texture(smoke,q),mid=texture(smoke,q*2.3+vec3(elapsed*.013,-elapsed*.035,.3));
    float swell=(big.r-.55)*78.+(mid.g-.55)*46.+(texture(smoke,q*.21+.37).g-.5)*70.;
    // It leans over the road at the height of the trees and sends a low tongue of dust ahead.
    swell+=16.*smoothstep(6.,46.,h)*(1.-smoothstep(70.,170.,h))+16.*exp(-max(0.,h)*.35)*big.b-10.;
    float d=s+swell;
    if(detail>.5)d+=(texture(smoke,q*9.3+vec3(0.,-elapsed*.11,elapsed*.03)).b-.5)*17.;
    d-=max(0.,h-150.-150.*big.g)*.8;
    return smoothstep(0.,mix(11.,46.,far),d+24.*far);
  }
  vec3 front(vec3 c,vec2 uv,float a){
    if(offEdge.w<.5||dawn<=0.)return c;
    vec3 d=vec3((uv*2.-1.+viewShift)*viewExtent,-1.);float len=length(d);
    // Distance is stored in 256 steps, tens of metres apart out there. Noise hides them.
    float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+elapsed*7.31);
    float deepness=max(0.,a+(j-.5)/255.);
    float far=a<.002?900.:min(900.,len/max(1e-5,deepness*deepness*.3156167/clipNear));
    d=normalize(mat3(eyeWorld)*d);vec3 o=eyeWorld[3].xyz;
    float s0=offEdge.z-dot(o.xz,offEdge.xy),ds=-dot(d.xz,offEdge.xy);
    // While the coast folds up like a page, the storm stands behind it.
    float back=offEdge.w>1.5?210.:0.,lo=-62.+back,hi=95.+back,t0,t1;
    if(abs(ds)<1e-4){if(s0<lo)return c;t0=0.;t1=260.;}
    else{float x=(lo-s0)/ds,y=(hi-s0)/ds;t0=max(0.,min(x,y));t1=max(x,y);}
    t1=min(min(t1,t0+420.),far);if(t1<=t0)return c;
    const int N=40;float dt=(t1-t0)/float(N),through=1.;
    // Low sun on wet dust is a dull gold. The rest of the cloud is slate.
    float gold=dot(keyLight,vec3(.3,.55,.15)),grey=dot(bounce,vec3(.3,.55,.15));
    vec3 rim=mix(vec3(gold),keyLight,.38)*vec3(1.02,.98,.90),slate=grey*vec3(.86,.94,1.10);
    vec3 light=vec3(0.);
    float strike=pow(max(0.,sin(elapsed*1.7)*sin(elapsed*2.9+1.)),10.)*(.5+.5*sin(elapsed*61.));
    for(int i=0;i<N;i++){
      float t=t0+(float(i)+j)*dt;vec3 p=o+d*t;float s=offEdge.z-dot(p.xz,offEdge.xy);
      s-=back;float k=thick(p,s,1.)*smoothstep(2.,14.,t);
      if(k<.004)continue;
      vec3 q=p+sun*9.;float shade=thick(q,offEdge.z-back-dot(q.xz,offEdge.xy),1.);
      q=p+sun*30.;shade+=thick(q,offEdge.z-back-dot(q.xz,offEdge.xy),0.);
      q=p+vec3(0.,15.,0.);float over=thick(q,offEdge.z-back-dot(q.xz,offEdge.xy),0.);
      float deep=smoothstep(6.,52.,s);
      // Its own roof shades the foot; only the heads high up still see the sun.
      float up=smoothstep(4.,75.,p.y-ground);
      vec3 hue=rim*exp(-shade*3.1)*(.05+.95*up)*(1.-.45*k)*(back>0.?.16:.78)+slate*mix(back>0.?.34:.24,.46,up)*mix(.45+.95*(1.-over),.42+.40*(1.-over),step(1.,back));
      hue=mix(hue,slate*.19,deep*.90);
      // Lightning, somewhere inside.
      hue+=vec3(.55,.62,.95)*strike*smoothstep(.55,.80,texture(smoke,p*.006+floor(elapsed*1.1)*.37).r)*.9;
      float w=1.-exp(-k*dt*.19);light+=through*w*hue;through*=1.-w;
      if(through<.01)break;
    }
    return c*through+light;
  }
  // Beads on the front of the lens. Each one shows the scene upside down.
  vec2 beads(vec2 uv,float size,float rate){
    vec2 g=uv*vec2(aspect,1.)*size;
    float col=h21(vec2(floor(g.x),size));
    g.y+=elapsed*rate*(.2+col);
    vec2 id=floor(g),f=fract(g)-.5;
    float h=h21(id+size),life=fract(elapsed*.19+h*7.);
    float r=(.05+.13*h21(id+3.7))*smoothstep(0.,.05,life)*(1.-smoothstep(.3,.8,life))*step(.80,h);
    vec2 c=(vec2(h21(id+1.3),h21(id+8.1))-.5)*.5;
    vec2 q=(f-c)*vec2(1.,.62);q.x+=.05*sin(f.y*9.+h*20.);
    float d=length(q)/max(r,.0001);
    return d<1.?-q*(.9+.9*d*d)/size*(1.-smoothstep(.45,1.,d)):vec2(0.);
  }
  void main(){
    float shot=max(night.x,dawn);
    if(shot<=0.){gl_FragColor=vec4(develop(uv0),1.);return;}
    vec2 uv=uv0;
    if(night.w>0.)uv+=(beads(uv+.37,13.,.05)+beads(uv+.71,27.,.0))*night.w*vec2(1./aspect,1.);
    // A blow smears the picture outwards from its middle and splits its colours.
    vec2 out2=(uv-.5)*shock.x*.05;
    vec3 c=develop(uv);
    if(shock.x>.01){c.r=develop(uv+out2).r;c.b=develop(uv-out2).b;c=mix(c,develop(uv-out2*1.7),.35);}
    // Light spills far in a wet lens: a wide, faint veil round every lamp, redder the farther it gets.
    vec3 spill=vec3(0.);// The dither is white, like grain. An ordered one would print a screen of dots over the dark.
    vec2 px=mod(gl_FragCoord.xy,997.);float spin=h21(px)*6.2832,slip=h21(px.yx+31.);
    for(int i=0;i<40;i++){
      float t=(float(i)+slip)/40.,b=spin+float(i)*2.39996,far=t*sqrt(t)*.115+.004;
      vec3 q=texture2D(veil,uv+vec2(cos(b)/aspect,sin(b))*far).rgb;
      spill+=q*q*mix(vec3(1.),vec3(1.25,.74,.52),t)*exp(-t*2.1);
    }
    c=front(max(c,vec3(0.)),uv,texture2D(accumulated,uv).a);
    float peak=max(c.r,max(c.g,c.b));
    float hot=min(1.,peak*peak);hot*=hot;
    vec3 lin=c*c*(1.+mix(6.,.55,dawn)*hot*hot)+spill*mix(.030,.011,dawn);
    vec2 o=uv0-.5;
    lin*=1.-dot(o,o)*(mix(.95,.55,dawn)+shock.y*2.4)*shot;
    // Low sun is gold, and film keeps it so. The curve would bleach it.
    if(dawn>0.){
      // Evening haze turns mauve in this palette, and nothing in a photograph does: give it back its green.
      lin.g=mix(lin.g,max(lin.g,min(lin.r,lin.b)*.93),.62*dawn);
      // Sunlit things warm, shadows open and cool, as they are when only the sky lights them.
      float l1=dot(lin,vec3(.3,.55,.15));
      lin*=mix(vec3(1.),mix(vec3(.93,1.00,1.12)*1.30,vec3(1.07,1.,.90),smoothstep(.015,.24,l1)),dawn);
      float l0=dot(lin,vec3(.3,.55,.15));lin=max(vec3(0.),mix(vec3(l0),lin,1.+.17*dawn))*mix(vec3(1.),vec3(1.025,1.,.965),dawn);}
    c=mix(c,filmic(lin*mix(2.25,2.35,dawn)),shot);
    float y=lum(c);
    c=mix(c,vec3(y)*vec3(.95,1.,1.04),shock.z);
    // Grain: silver, not static. Finest in the lights, heaviest just above black.
    vec2 g=gl_FragCoord.xy+fract(elapsed*7.3)*311.;
    float grain=h21(g)+h21(g.yx*1.31+17.)-1.;
    c+=grain*(.030*smoothstep(.0,.10,y)*(1.-smoothstep(.25,.95,y))+.006)*max(night.x,dawn*.55);
    gl_FragColor=vec4(c,1.);
  }
`+"`"
]
