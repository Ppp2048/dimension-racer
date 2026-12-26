import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// A reality that is still being drawn, by a child, in plain pencil. Beyond
// the black hole there is only blank paper and cardboard. Pencils sketch the
// outlines ahead, then shade them. The car is drawn the same way as it
// travels. There is no colour here except the paper and the board.
const vertexShader='varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}'
export function lens(renderer:T.WebGLRenderer){
 const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 const plate=new T.WebGLRenderTarget(1,1,{type,samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const crease=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const shared={depth:{value:plate.depthTexture},near:{value:.1},far:{value:500},half0:{value:new T.Vector2()},texel:{value:new T.Vector2()}}
 const read=`uniform sampler2D depth;uniform float near,far;uniform vec2 half0,texel;varying vec2 uv0;
  float metres(vec2 p){float z=texture2D(depth,p).r;return near*far/(far-z*(far-near));}
  vec3 at(vec2 p){float d=metres(p);return vec3((p*2.-1.)*half0*d,-d);}`
 const contact=new FullScreenQuad(new T.ShaderMaterial({uniforms:shared,vertexShader,depthTest:false,depthWrite:false,fragmentShader:`${read}
  void main(){
    vec3 p=at(uv0);
    if(-p.z>110.){gl_FragColor=vec4(1.);return;}
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    float turn=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
    float sum=0.;
    for(int i=0;i<12;i++){
      float k=(float(i)+.5)/12.,a=turn+float(i)*2.39996;
      float reach=i%2==0?.42:1.9;
      vec2 step0=vec2(cos(a),sin(a))*sqrt(k)*reach/(half0*2.*-p.z);
      vec3 v=at(uv0+clamp(step0,-.16,.16))-p;
      float d2=dot(v,v);
      sum+=max(0.,dot(v,n)-.012+.0009*p.z)/(sqrt(d2)+.02)*(1.-smoothstep(reach*.6,reach*1.5,sqrt(d2)));
    }
    gl_FragColor=vec4(mix(clamp(1.-sum/12.*1.9,0.,1.),1.,smoothstep(70.,110.,-p.z)));
  }`}))
 const uniforms={...shared,frame:{value:plate.texture},crease:{value:crease.texture},station:{value:0},aspect:{value:1},
  eye:{value:new T.Matrix4()},car:{value:new T.Matrix4()},drawn:{value:1},boil:{value:0},tips:{value:[new T.Vector4(),new T.Vector4()]},pixel:{value:1}}
 const final=new FullScreenQuad(new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,toneMapped:false,fragmentShader:`${read}
  uniform sampler2D frame,crease;uniform float station,aspect,drawn,boil,pixel;uniform mat4 eye,car;uniform vec4 tips[2];
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
  // Outlines come from gaps in depth, folds between planes and printed marks.
  float outline(vec2 p,float width){
    // Read whole pixels, or uneven steps in depth look like folds.
    p=(floor(p/texel)+.5)*texel;width=max(1.,floor(width+.5));
    vec2 h=vec2(texel.x*width,0.),v=vec2(0.,texel.y*width);
    float c=1./metres(p),l=1./metres(p-h),r=1./metres(p+h),t=1./metres(p+v),b=1./metres(p-v);
    float fold=(abs(l+r-2.*c)+abs(t+b-2.*c))/c;
    float mark=lum(abs(texture2D(frame,p+h).rgb-texture2D(frame,p-h).rgb))+lum(abs(texture2D(frame,p+v).rgb-texture2D(frame,p-v).rgb));
    float base=lum(texture2D(frame,p).rgb);
    return clamp(smoothstep(.010,.05,fold)+.85*smoothstep(.16,.62,mark/(base+.16)),0.,1.);
  }
  // One layer of pencil strokes lying on a surface. Darker means wider.
  float strokes(vec2 p,float freq,float angle,float dark){
    float s=sin(angle),c=cos(angle);
    p=mat2(c,-s,s,c)*p;
    p.y+=.06/freq*sin(p.x*freq*.35);
    float y=p.y*freq,id=floor(y),blur=clamp(fwidth(y),.04,1.);
    float press=noise(vec2(p.x*freq*.16+id*7.3,id*3.1));
    float w=.5*dark*(.55+.75*press);
    float line=1.-smoothstep(w-blur*.6,w+blur*.6,abs(fract(y)-.5));
    return mix(line,w*2.,smoothstep(.45,.9,blur))*step(.02,dark);
  }
  float hatch(vec2 p,float d,float freq,float angle,float dark){
    float level=log2(max(d,2.)/5.),k=floor(level),f=freq*exp2(-k);
    return mix(strokes(p,f,angle,dark),strokes(p,f*.5,angle,dark),smoothstep(.55,1.,fract(level)));
  }
  void main(){
    vec2 px=gl_FragCoord.xy/pixel;
    // A hand never repeats a line exactly, so redraw it a few times a second.
    vec2 wob=vec2(noise(px*.021+boil*17.),noise(px*.021+40.+boil*31.))-.5;
    vec2 fine=vec2(noise(px*.11+boil*9.),noise(px*.11+80.+boil*5.))-.5;
    vec2 q1=uv0+(wob*4.2+fine*1.5)*pixel*texel,q2=uv0+(-wob.yx*6.5+fine.yx*1.2)*pixel*texel;
    vec3 vp=at(uv0);
    float d=-vp.z,sky=step(far*.96,d);
    vec2 h=texel*1.5;
    vec3 r=at(uv0+vec2(h.x,0.))-vp,l=vp-at(uv0-vec2(h.x,0.)),t=at(uv0+vec2(0.,h.y))-vp,b=vp-at(uv0-vec2(0.,h.y));
    vec3 vn=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
    vec3 wp=(eye*vec4(vp,1.)).xyz,wn=mat3(eye)*vn;
    vec3 body=(car*vec4(wp,1.)).xyz;
    float mine=(1.-sky)*step(abs(body.x),1.22)*step(abs(body.z),2.72)*step(-.70,body.y)*step(body.y,1.02);
    if(mine>.5){wp=body*1.6;wn=mat3(car)*wn;}
    vec3 an=abs(wn);
    vec2 face=an.y>max(an.x,an.z)?wp.xz:an.x>an.z?wp.zy:wp.xy;
    // How far the drawing has got here: outlines first, then shading. Each
    // pencil brings the street around its own tip to life.
    float patchy=noise(wp.xz*.23+wp.y*.31)*.6+noise(wp.xz*.9+wp.y)*.4;
    float started=smoothstep(180.,330.,station),edge=d+44.*(patchy-.5);
    float lines=1.-smoothstep(mix(150.,62.,started),mix(250.,120.,started),edge);
    float graphite=1.-smoothstep(mix(70.,40.,started),mix(150.,78.,started),edge);
    for(int i=0;i<2;i++){
      float near=1.-smoothstep(5.,17.,length(wp-tips[i].xyz)+9.*(patchy-.5));
      lines=max(lines,near*tips[i].w*(1.-sky));graphite=max(graphite,near*tips[i].w*.6*(1.-sky));
    }
    // A faint first guess at what is still to come.
    lines=max(lines,.16*(1.-smoothstep(170.,260.,d)));
    if(mine>.5){
      float sweep=drawn*2.7-(2.7-body.z)/5.4-.22*(noise(body.xy*4.)-.5);
      lines=mix(.32,1.,smoothstep(.0,.2,sweep));graphite=smoothstep(.0,.3,sweep-1.);
    }
    vec4 shot=texture2D(frame,uv0);
    vec3 c=shot.rgb;
    float ao=0.;
    for(int i=0;i<4;i++)ao+=texture2D(crease,uv0+vec2(i%2==0?-1.5:1.5,i<2?-1.5:1.5)*texel).r*.25;
    c*=mix(.42,1.,ao);
    float high=max(c.r,max(c.g,c.b)),y=mix(lum(c),high*.86,.62),dark=clamp(1.02-1.05*pow(max(y,0.),.42),0.,1.);
    float sat=(high-min(c.r,min(c.g,c.b)))/max(high,.02);

    // Cartridge paper: warm white, with a tooth and a few loose fibres.
    float tooth=noise(px*.62)*.5+noise(px*1.31+7.)*.5,fleck=noise(px*.045);
    float hair=smoothstep(.93,.985,noise(vec2(px.x*.045+px.y*.02,px.y*.5-px.x*.16)));
    vec3 paper=vec3(.955,.945,.92)*(.965+.045*fleck)-.024*tooth-.03*hair;
    // Cardboard: brown pulp with specks and the ribs showing through.
    float board=smoothstep(.12,.27,sat)*(1.-smoothstep(.62,.80,sat))*(1.-sky)*(1.-mine);
    float rib=.5+.5*cos(face.x*78.),ribs=1.-smoothstep(9.,26.,d);
    vec3 kraft=vec3(.80,.705,.575)*(.93+.10*noise(face*2.3))-.045*tooth-.05*smoothstep(.80,.95,noise(px*.33+face*3.))-.035*rib*ribs;
    vec3 ink=mix(paper,kraft,board*.92);
    // Graphite: one direction for half-tones, a second for deep shade.
    float g1=hatch(face,d,mine>.5?20.:11.,.92,smoothstep(.16,.92,dark));
    float g2=hatch(face,d,mine>.5?22.:12.,-.55,smoothstep(.46,1.05,dark));
    float g3=smoothstep(.60,1.,dark)*.62;
    float lead=clamp(g1*.42+g2*.42+g3,0.,.93)*graphite*(1.-sky);
    lead*=.62+.62*smoothstep(.18,.75,tooth);
    // Two passes of the outline, like a child going over it again.
    float stroke=max(outline(q1,1.15*pixel),.55*outline(q2,1.*pixel))*lines;
    stroke*=mix(1.,.45,smoothstep(40.,170.,d)*(1.-mine))*(1.-sky*.2);
    stroke*=.70+.42*smoothstep(.15,.7,tooth);
    // Flat ground needs no outline of its own near the horizon.
    stroke*=1.-smoothstep(70.,125.,d)*step(normalize(mat3(eye)*vp).y,-.003)*(1.-sky);
    // The page beyond the drawing: a sky scribbled in, and a smiling sun.
    vec3 ray=normalize(mat3(eye)*vec3((uv0*2.-1.)*half0,-1.));
    float yaw=atan(ray.x,-ray.z),up=ray.y;
    if(sky>.5){
      vec2 s=vec2(yaw*9.,up*9.);
      float cloud=0.;
      for(int i=0;i<3;i++){
        vec2 cell=vec2(floor(yaw*1.6+float(i)*.37),float(i)),o=vec2((fract(yaw*1.6+float(i)*.37)-.5)/1.6,up-.20-.11*float(i)-.06*hash(cell));
        o.x+=.12*(hash(cell+4.)-.5);
        float blob=1e3;
        for(int j=0;j<4;j++){vec2 k=vec2((float(j)-1.5)*.052,.016*sin(float(j)*2.1+hash(cell)*6.));blob=min(blob,length((o-k)*vec2(1.,1.25))-.036-.013*hash(cell+float(j)));}
        blob+=.006*(noise(s*4.+boil*3.)-.5);
        cloud=max(cloud,1.-smoothstep(0.,.002,blob));
        stroke=max(stroke,(1.-smoothstep(.0008,.0032,abs(blob)))*.62*smoothstep(-.02,.05,up));
      }
      float air=strokes(s,2.4,.2+.12*sin(yaw*3.),.9)*smoothstep(.04,.2,up)*(1.-cloud);
      air*=smoothstep(140.,1150.,station)*smoothstep(.14,.5,tooth+.2)*(.55+.45*noise(s*.5));
      ink=mix(ink,ink*.80,air*.62);
      // The first suns are quick sketches. This one stays for the drive.
      float dawn=smoothstep(1240.,1330.,station);
      vec2 o=vec2(mod(yaw+.42+3.1416,6.2832)-3.1416,up-.33);
      float rad=length(o)+.004*(noise(s*3.+boil*5.)-.5),a=atan(o.y,o.x);
      float disc=1.-smoothstep(.066,.069,rad);
      float rays=step(.082,rad)*(1.-smoothstep(.118,.13,rad+.018*sin(a*7.)))*smoothstep(.55,.8,cos(a*14.));
      ink=mix(ink,vec3(.955,.945,.92),disc*dawn);
      stroke=max(stroke,max(disc*.30*strokes(s,7.,.8,.55),rays*.75)*dawn);
      float smile=(1.-smoothstep(.0015,.0035,abs(length(o-vec2(0.,.004))-.034)))*step(o.y,-.006);
      float eyes=1.-smoothstep(.004,.0065,length(vec2(abs(o.x)-.021,(o.y-.017)*.75)));
      stroke=max(stroke,max(max(smile,eyes),1.-smoothstep(.001,.0035,abs(rad-.067)))*.85*dawn);
    }
    vec3 graphiteInk=vec3(.155,.15,.17);
    ink=mix(ink,graphiteInk,clamp(lead,0.,.95)*.82);
    ink=mix(ink,graphiteInk*.75,clamp(stroke,0.,1.)*.92);
    // The pencils themselves are real, so show them as a camera would.
    float real=1.-smoothstep(.06,.22,abs(shot.a-.5));
    ink=mix(ink,pow(clamp(c*1.15,0.,1.),vec3(.4545)),real);
    vec2 v=(uv0-.5)*vec2(aspect*.72,1.);
    ink*=1.-.20*smoothstep(.14,.8,dot(v,v));
    gl_FragColor=vec4(ink,1.);
  }`}))
 const size=new T.Vector2(),still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 renderer.info.autoReset=false
 return (scene:T.Scene,camera:T.PerspectiveCamera,station:number,car?:T.Object3D,drawn=1,calm=false,tips?:T.Vector4[])=>{
   renderer.info.reset()
   renderer.getDrawingBufferSize(size)
   if(plate.width!==size.x||plate.height!==size.y){
     plate.setSize(size.x,size.y);crease.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
     shared.texel.value.set(1/size.x,1/size.y)
   }
   shared.near.value=camera.near;shared.far.value=camera.far
   // Read the matrix itself, so shifted and zoomed views stay correct.
   shared.half0.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
   uniforms.station.value=station;uniforms.aspect.value=camera.aspect
   uniforms.pixel.value=Math.max(1,size.y/900)
   uniforms.boil.value=still||calm?0:Math.floor(performance.now()/170)%7
   renderer.setRenderTarget(plate);renderer.render(scene,camera)
   uniforms.eye.value.copy(camera.matrixWorld)
   for(let i=0;i<2;i++)if(tips)uniforms.tips.value[i].copy(tips[i]);else uniforms.tips.value[i].w=0
   if(car){uniforms.car.value.copy(car.matrixWorld).invert();uniforms.drawn.value=drawn}
   renderer.setRenderTarget(crease);contact.render(renderer)
   renderer.setRenderTarget(null);final.render(renderer)
 }
}
