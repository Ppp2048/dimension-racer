import {GLSL3,HalfFloatType,ShaderMaterial,UnsignedByteType,Vector2,Vector3,Vector4,WebGLRenderTarget} from 'three'
import {lamps as car} from './lamps.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// The light that makes the Alpine Pass feel real, shared with the other
// worlds: contact shadows, light that bounces off the ground onto walls and
// bodywork, sunbeams around silhouettes, haze that glows
// towards the sun, tail lamps that bloom red, and a crisp lens. Each world
// passes its own strengths, so its colours and mood stay its own.
const vertexShader='varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}'
const common=`
  uniform sampler2D airDepth;uniform vec2 airClip,airHalf;
  float metres(vec2 p){float z=textureLod(airDepth,p,0.).r;return airClip.x*airClip.y/(airClip.y-z*(airClip.y-airClip.x));}`
/** Paste into a final pass, then call breathe(colour,uv) on linear light. */
export const airGLSL=`${common}
  uniform sampler2D airMap,airGlow,airFrame;uniform vec2 airPixel,airTexel;uniform float airBounce;
  uniform vec3 airSun,airShade,airView;uniform vec4 airPower;uniform float airHaze;
  uniform vec3 airLampA,airLampB,airTail,airAhead,airUp;uniform vec4 airLit4;uniform vec4 airBody[2];
  // One headlamp: a wide low beam that is cut off above, and fades with distance.
  float beam(vec3 p,vec3 from){
    vec3 v=p-from;float r=length(v);v/=r;
    float a=dot(v,airAhead),up=dot(v,airUp);
    return smoothstep(.80,.985,a)*(1.-smoothstep(-.012,.045,up))*(1.-smoothstep(40.,85.,r))/(1.+r*r/190.);
  }
  vec3 breathe(vec3 c,vec2 uv){
    float d=metres(uv),open=step(airClip.y*.96,d);
    vec3 sum=vec3(0.),lit=vec3(0.);
    for(int i=0;i<4;i++){
      vec2 o=vec2(i%2==0?-.5:.5,i<2?-.5:.5)*airPixel;
      vec3 t=texture2D(airMap,uv+o).rgb;
      float k=1./(1.+60.*abs(t.b-d)/(d+.5))+.0001;
      sum+=vec3(t.rg,1.)*k;lit+=texture2D(airGlow,uv+o).rgb*k;
    }
    vec2 air=sum.xy/sum.z;
    // Sharpen fine detail by a small, bounded amount.
    vec3 round4=(texture2D(airFrame,uv+vec2(airTexel.x,0.)).rgb+texture2D(airFrame,uv-vec2(airTexel.x,0.)).rgb+
      texture2D(airFrame,uv+vec2(0.,airTexel.y)).rgb+texture2D(airFrame,uv-vec2(0.,airTexel.y)).rgb)*.25;
    vec3 fine=texture2D(airFrame,uv).rgb-round4,limit=.05+.22*c;
    if(!any(isnan(fine))&&!any(isinf(fine)))c+=clamp(fine,-limit,limit)*airPower.w;
    // The frame holds no surface colour, so take its hue and a middling grey.
    vec3 hue=max(c,0.);hue=(hue+.02)/(max(hue.r,max(hue.g,hue.b))+.02);
    c*=mix(airShade,vec3(1.),1.-air.x*airPower.x*(1.-open));
    // Dark paint seen close sends back far less of the road's light than stone does. Story shots only.
    float body=1.;
    for(int i=0;i<2;i++)if(airBody[i].w>0.)body=min(body,mix(.16,1.,smoothstep(airBody[i].w*.72,airBody[i].w,length(vec3((uv*2.-1.)*airHalf*d,-d)-airBody[i].xyz))));
    c+=hue*lit/sum.z*airBounce*body*(1.-open);
    if(airLit4.x+airLit4.y+airLit4.z>.001&&open<.5){
      vec3 at3=vec3((uv*2.-1.)*airHalf*d,-d),b3=at3-airTail;
      c+=hue*vec3(1.,.93,.82)*airLit4.x*(beam(at3,airLampA)+beam(at3,airLampB))*body;
      float behind=max(0.,-dot(b3,airAhead)+.05),spill=behind/(1.+dot(b3,b3)*1.7)*(1.-smoothstep(2.5,6.,length(b3)));
      c+=hue*(vec3(1.,.03,.012)*airLit4.y+vec3(.9,.95,1.)*airLit4.z)*spill;
    }
    vec3 ray=normalize(vec3((uv*2.-1.)*airHalf,-1.));
    float facing=max(0.,dot(ray,airView)),lobe=facing*facing;lobe*=lobe;
    float haze=(1.-exp(-d*airHaze))*(1.-open);
    c+=airSun*haze*(.10*lobe+.30*lobe*lobe);
    c+=airSun*air.y*airPower.y;
    vec3 near=textureLod(airFrame,uv,3.2).rgb,wide=textureLod(airFrame,uv,4.8).rgb;
    // Sand, embers and warm stone share a lamp's red. Only a deep red counts.
    float red=near.r*(1.-smoothstep(.12,.34,near.g/max(near.r,.001)))+1.4*wide.r*(1.-smoothstep(.16,.4,wide.g/max(wide.r,.001)));
    if(red<8.)c+=vec3(1.,.045,.012)*max(0.,red-.06)*airPower.z;
    return c;
  }`
/** The same, for story shots: things that touch the ground also keep the sun off it. */
export const airStory=airGLSL.replace('uniform vec4 airPower;','uniform vec4 airPower;uniform float airTouch;')
  .replace('vec3 sum=vec3(0.),lit=vec3(0.);','vec3 sum=vec3(0.),lit=vec3(0.);float touch=0.;')
  .replace('vec3 t=texture2D(airMap,uv+o).rgb;','vec4 t4=texture2D(airMap,uv+o);vec3 t=t4.rgb;')
  .replace('lit+=texture2D(airGlow,uv+o).rgb*k;','lit+=texture2D(airGlow,uv+o).rgb*k;touch+=t4.a*k;')
  .replace('// Dark paint seen close',`{float sun=dot(c,vec3(.3,.59,.11));c*=1.-(1.-open)*airTouch*(touch/sum.z)*smoothstep(.01,.12,sun);}
    // Dark paint seen close`)
// Light in the round, for the story. Along two lines across the picture every
// surface nearby covers part of the half circle above this point, kept as 32
// bits. What a surface newly covers is how much of its light arrives here, and
// what stays uncovered is open sky. Thin things let light past behind them.
// After Therrien, Levesque and Gilet, "Screen Space Indirect Lighting with
// Visibility Bitmask", 2023.
export const airRound=`
    uint cover(vec2 h){
      uint a=uint(clamp(h.x,0.,1.)*32.),n=uint(ceil(clamp(h.y-h.x,0.,1.)*32.));
      return n==0u||a>31u?0u:((n>=32u?0xFFFFFFFFu:(1u<<n)-1u)<<a);
    }
    float count(uint x){x-=(x>>1u)&0x55555555u;x=(x&0x33333333u)+((x>>2u)&0x33333333u);x=(x+(x>>4u))&0x0F0F0F0Fu;return float((x*0x01010101u)>>24u);}
    uniform vec3 airView;
    void around(vec3 p,vec3 n,float d,out float shade,out vec3 glow,out float touch){
      vec3 v=normalize(-p);float reach=clamp(d*.42,1.6,30.),thick=.10+.035*d,open=0.;glow=vec3(0.);
      float turn=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),step0=fract(turn*7.13+.37*mod(gl_FragCoord.x+2.*gl_FragCoord.y,4.));
      vec2 far=min(vec2(reach)/(airHalf*2.*d),vec2(.32));
      for(int s=0;s<2;s++){
        float phi=(float(s)+turn)*1.5707963;vec2 way=vec2(cos(phi),sin(phi));
        vec3 dir=vec3(way,0.),flat3=dir-v*dot(dir,v),axis=normalize(cross(dir,v)),pn=n-axis*dot(n,axis);
        float len=max(length(pn),1e-4),tilt=sign(dot(flat3,pn))*acos(clamp(dot(pn,v)/len,-1.,1.));
        uint seen=0u;
        for(int k=0;k<12;k++){
          float side=k<6?1.:-1.,q=(float(k%6)+step0+.15)/6.;
          vec2 e=at+way*side*far*q*q*(1.+.0);
          if(e.x<0.||e.y<0.||e.x>1.||e.y>1.)continue;
          vec3 w=place(e)-p;float l=length(w);if(l<.004*d)continue;
          vec3 to=w/l,back=normalize(w-v*thick*(1.+q));
          vec2 h=vec2(acos(clamp(dot(to,v),-1.,1.)),acos(clamp(dot(back,v),-1.,1.)));
          h=clamp((side*h-tilt+1.5707963)/3.1415927,0.,1.);h=side>0.?h.xy:h.yx;if(h.x>h.y)h=h.yx;
          uint mine=cover(h),fresh=mine&~seen;
          float near=1.-smoothstep(reach*.55,reach*1.3,l);
          if(near<.5)mine=0u;
          float part=count(fresh)/32.*near*max(0.,dot(n,to));
          if(part>0.){
            vec3 c=textureLod(airFrame,e,1.5+3.*q).rgb;
            if(!any(isnan(c)))glow+=min(c,vec3(4.))*part*smoothstep(0.,.08,min(min(e.x,1.-e.x),min(e.y,1.-e.y)));
          }
          seen|=mine;
        }
        open+=1.-count(seen)/32.;
      }
      shade=clamp((1.-open*.5)*1.25-.10,0.,1.);glow*=.5*3.1;
      // Short shadows that no shadow map is fine enough for: under sills, tyres, leaves and stones.
      touch=0.;float facing=dot(n,airView);
      if(facing>.02&&d<90.){
        float run=.05*d+.12;vec3 q0=p+n*.006*d;
        for(int i=0;i<10;i++){
          float t=(float(i)+step0)/10.;vec3 q=q0+airView*run*t*t;if(q.z>-.1)break;
          vec2 e=vec2(q.xy/(airHalf*-q.z))*.5+.5;if(e.x<0.||e.y<0.||e.x>1.||e.y>1.)break;
          float gap=-q.z-metres(e);
          if(gap>.004*d&&gap<.10+.03*d){touch=(1.-t*t)*smoothstep(.02,.2,facing);break;}
        }
        touch*=1.-smoothstep(60.,90.,d);
      }
    }`
/** @param {any} renderer
 *  @param {any} scene
 *  @param {any} camera
 *  @param {any} target rendered scene with a depth texture and mipmaps
 *  @param {{contact?:number,beams?:number,lamps?:number,crisp?:number,haze?:number,shade?:number[],bounce?:number}} [look] */
export function air(renderer,scene,camera,target,{contact=1,beams=.5,lamps=.5,crisp=.45,haze=.0012,shade=[.12,.13,.17],bounce=.9,head=.5,rich=false,touch=.55}={}){
  const type=renderer.extensions.has('EXT_color_buffer_float')?HalfFloatType:UnsignedByteType
  const make=()=>new WebGLRenderTarget(1,1,{type,depthBuffer:false,count:2})
  const first=make(),second=make(),size=new Vector2(),v=new Vector3(),from=new Vector3()
  const uniforms={
    airDepth:{value:target.depthTexture},airFrame:{value:target.texture},airMap:{value:second.textures[0]},airRaw:{value:first.textures[0]},
    airGlow:{value:second.textures[1]},airLit:{value:first.textures[1]},airBounce:{value:bounce},
    airClip:{value:new Vector2()},airHalf:{value:new Vector2()},airPixel:{value:new Vector2()},airTexel:{value:new Vector2()},
    airSun:{value:new Vector3()},airShade:{value:new Vector3(...shade)},airView:{value:new Vector3()},airSpot:{value:new Vector3()},
    airPower:{value:new Vector4(contact,beams,lamps,crisp)},airHaze:{value:haze},airAspect:{value:1},
    airLampA:{value:new Vector3()},airLampB:{value:new Vector3()},airTail:{value:new Vector3()},airAhead:{value:new Vector3()},airUp:{value:new Vector3()},airLit4:{value:new Vector4()},
    airBody:{value:[new Vector4(),new Vector4()]},airEase:{value:0},...rich&&{airTouch:{value:touch}}
  }
  const pass=body=>new FullScreenQuad(new ShaderMaterial({uniforms,vertexShader,glslVersion:GLSL3,fragmentShader:'layout(location=0) out vec4 airOut;layout(location=1) out vec4 airLight;'+body,depthTest:false,depthWrite:false,toneMapped:false}))
  const gather=pass(`${common}
    uniform sampler2D airFrame;uniform float airEase;varying vec2 at;
    vec3 place(vec2 p){float d=metres(p);return vec3((p*2.-1.)*airHalf*d,-d);}
    ${rich?airRound:''}void main(){
      vec3 p=place(at),glow=vec3(0.);float d=-p.z,shade=0.;
      ${rich?`float touch=0.;
      if(d<420.){
        vec2 h=1.5/vec2(textureSize(airDepth,0));
        vec3 r=place(at+vec2(h.x,0.))-p,l=p-place(at-vec2(h.x,0.)),t=place(at+vec2(0.,h.y))-p,b=p-place(at-vec2(0.,h.y));
        vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
        around(p,n,d,shade,glow,touch);
        float fade=1.-smoothstep(260.,420.,d);shade*=fade;glow*=fade;
      }`:`if(d<120.){
        vec2 h=1.5/vec2(textureSize(airDepth,0));
        vec3 r=place(at+vec2(h.x,0.))-p,l=p-place(at-vec2(h.x,0.)),t=place(at+vec2(0.,h.y))-p,b=p-place(at-vec2(0.,h.y));
        vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
        float turn=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
        for(int i=0;i<12;i++){
          float k=(float(i)+.5)/12.,a=turn+float(i)*2.39996,reach=i%2==0?.45:2.2;
          vec2 o=vec2(cos(a),sin(a))*sqrt(k)*reach/(airHalf*2.*d);
          vec3 q=place(at+clamp(o,-.14,.14))-p;
          float far=length(q);
          shade+=max(0.,dot(q,n)-.015-.0011*d)/(far+.03)*(1.-smoothstep(reach*.6,reach*1.5,far));
        }
        shade=min(1.,shade/12.*1.7)*(1.-smoothstep(70.,120.,d));
        // One bounce of light: gather what the lit surfaces nearby send back,
        // close by for the car and further out for walls and cliffs.
        for(int i=0;i<12;i++){
          float k=(float(i)+.5)/12.,a=turn*1.7+float(i)*2.39996,reach=i%2==0?5.:26.;
          vec2 e=at+clamp(vec2(cos(a),sin(a))*sqrt(k)*reach/(airHalf*2.*d),-.3,.3);
          if(e.x<0.||e.y<0.||e.x>1.||e.y>1.)continue;
          vec3 q=place(e)-p;
          float far=length(q),w=max(0.,dot(q,n)/(far+.05)-.06)*(1.-smoothstep(reach,reach*2.,far));
          // Let samples fade as they reach the edge of the picture, so there is no line where they stop.
          if(airEase>0.)w*=smoothstep(0.,.14,min(min(e.x,1.-e.x),min(e.y,1.-e.y)));
          if(w>0.){
            vec3 l=textureLod(airFrame,e,3.).rgb;
            if(!any(isnan(l)))glow+=min(l,vec3(3.))*w;
          }
        }
        glow*=.0833*(1.-smoothstep(80.,120.,d));
      }`}
      vec3 c=textureLod(airFrame,at,2.).rgb;
      float y=dot(c,vec3(.3,.59,.11));
      float open=step(airClip.y*.96,d)*smoothstep(.18,1.1,y);
      if(isnan(y)||isinf(y))open=0.;
      airOut=vec4(shade,open,d,${rich?'touch':'1.'});airLight=vec4(glow,1.);
    }`)
  const spread=pass(`uniform sampler2D airRaw,airLit;uniform vec2 airPixel;uniform vec3 airSpot;uniform float airAspect;varying vec2 at;
    void main(){
      float d=texture2D(airRaw,at).b,sum=0.,total=0.;vec3 glow=vec3(0.);${rich?'float touch=0.;':''}
      for(int y=0;y<4;y++)for(int x=0;x<4;x++){
        vec2 e=at+(vec2(float(x),float(y))-1.5)*airPixel;
        vec3 t=texture2D(airRaw,e).rgb;
        float k=1./(1.+40.*abs(t.b-d)/(d+.3));
        sum+=t.r*k;total+=k;glow+=texture2D(airLit,e).rgb*k;${rich?'touch+=texture2D(airRaw,e).a*k;':''}
      }
      float beam=0.;
      vec2 ray=airSpot.xy-at;
      float gap=length(ray*vec2(airAspect,1.));
      if(airSpot.z>.0&&gap<1.7){
        ray*=min(1.,.85/max(gap,.001));
        float turn=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
        for(int i=0;i<20;i++){
          float k=(float(i)+turn)/20.;
          vec2 q=at+ray*k,e=min(q,1.-q);
          beam+=texture2D(airRaw,q).g*(1.-.75*k)*clamp(min(e.x,e.y)*14.+.05,0.,1.);
        }
        beam*=airSpot.z*(1.-smoothstep(.25,1.7,gap))/20.;
      }
      airOut=vec4(sum/total,beam,d,${rich?'touch/total':'1.'});airLight=vec4(glow/total,1.);
    }`)
  let sun
  const aim={at:null,colour:new Vector3()}
  return {uniforms,aim,render(){
    if(!sun)scene.traverse(o=>{if(o.isDirectionalLight&&(!sun||o.intensity>sun.intensity))sun=o})
    size.set(target.width,target.height)
    const w=Math.ceil(size.x/2),h=Math.ceil(size.y/2)
    if(first.width!==w||first.height!==h)for(const t of [first,second])t.setSize(w,h)
    uniforms.airTexel.value.set(1/size.x,1/size.y)
    uniforms.airPixel.value.set(1/w,1/h)
    uniforms.airClip.value.set(camera.near,camera.far)
    const e=camera.projectionMatrix.elements
    uniforms.airHalf.value.set(1/e[0],1/e[5])
    uniforms.airAspect.value=camera.aspect
    if(sun){
      if(aim.at)v.copy(aim.at).sub(from.setFromMatrixPosition(camera.matrixWorld));else
      v.setFromMatrixPosition(sun.matrixWorld).sub(from.setFromMatrixPosition(sun.target.matrixWorld))
      v.transformDirection(camera.matrixWorldInverse)
      uniforms.airView.value.copy(v)
      const ahead=-v.z
      if(ahead>.05){v.applyMatrix4(camera.projectionMatrix);uniforms.airSpot.value.set(v.x*.5+.5,v.y*.5+.5,Math.min(1,(ahead-.05)*3))}
      else uniforms.airSpot.value.z=0
      uniforms.airSun.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(Math.min(1.5,sun.intensity/4))
      if(aim.at)uniforms.airSun.value.copy(aim.colour)
    }
    const lit=uniforms.airLit4.value,root=car.root
    if(root&&performance.now()-car.when<400){
      const see=(o,p)=>o.value.copy(p).applyMatrix4(root.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      see(uniforms.airLampA,car.front[0]);see(uniforms.airLampB,car.front[1]);see(uniforms.airTail,car.rear)
      uniforms.airAhead.value.set(0,-.035,car.nose).normalize().transformDirection(root.matrixWorld).transformDirection(camera.matrixWorldInverse)
      uniforms.airUp.value.set(0,1,0).transformDirection(root.matrixWorld).transformDirection(camera.matrixWorldInverse)
      lit.set((typeof head==='function'?head():head)*car.on,.10+.9*car.brake,.9*car.reverse,0)
    }else lit.set(0,0,0,0)
    renderer.setRenderTarget(first);gather.render(renderer)
    renderer.setRenderTarget(second);spread.render(renderer)
    renderer.setRenderTarget(null)
  }}
}
