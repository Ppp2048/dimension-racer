import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {airRound} from './series/air.js'

// A reality that is still being drawn, by a child, in plain pencil. Beyond
// the black hole there is only blank paper and cardboard. Pencils sketch the
// outlines ahead, then shade them. The car is drawn the same way as it
// travels. There is no colour here except the paper and the board.
const vertexShader='varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}'
export type Ink=ReturnType<typeof ink>
/** What a chapter can do to the drawing. Free drive never makes one of these. */
export function ink(){return {
  front:{value:new T.Vector4(0,0,0,0)},   // ahead of this line nothing is drawn yet: normal x, z, distance, on
  brink:{value:new T.Vector4(0,0,0,0)},    // and beyond this one there is no paper
  sketch:{value:new T.Vector3(1,1,1)},    // your car: wheels, shell, shading, 0 to 1
  hub:{value:[new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()]},
  stains:{value:Array.from({length:7},()=>new T.Vector4())},kinds:{value:new Float32Array(7)}, // x, z, radius, how much; 1 coffee, 2 tears, 3 eraser
  other:{value:new T.Matrix4()},shadow:{value:0},rubbed:{value:0}, // the one who wears your shape
  whole:{value:0},air:{value:1}}}
export function lens(renderer:T.WebGLRenderer,tale?:Ink){
 const told=(code:string)=>tale?code:''
 const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 const plate=new T.WebGLRenderTarget(1,1,{type,samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),...tale&&{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}})
 const crease=new T.WebGLRenderTarget(1,1,{depthBuffer:false,...tale&&{type}})
 // In the story the model stands under a lamp, and is photographed once more with a small lens.
 const print=tale&&new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const shared={depth:{value:plate.depthTexture},near:{value:.1},far:{value:500},half0:{value:new T.Vector2()},texel:{value:new T.Vector2()}}
 const read=`uniform sampler2D depth;uniform float near,far;uniform vec2 half0,texel;varying vec2 uv0;
  float metres(vec2 p){float z=texture2D(depth,p).r;return near*far/(far-z*(far-near));}
  vec3 at(vec2 p){float d=metres(p);return vec3((p*2.-1.)*half0*d,-d);}`
 const lamp={airView:{value:new T.Vector3(0,1,0)},airFrame:{value:plate.texture},airHalf:shared.half0}
 const contact=new FullScreenQuad(new T.ShaderMaterial({uniforms:tale?{...shared,...lamp}:shared,vertexShader:tale?vertexShader.replaceAll('uv0','at'):vertexShader,depthTest:false,depthWrite:false,fragmentShader:tale?`${read.replace('vec3 at(vec2 p)','vec3 place(vec2 p)').replaceAll('uv0','at').replace('half0,texel','half0,texel,airHalf').replace('uniform sampler2D depth;','uniform sampler2D depth,airFrame;')}
  ${airRound}
  void main(){
    vec3 p=place(at);
    if(-p.z>240.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    vec2 h=1.5*texel;
    vec3 r=place(at+vec2(h.x,0.))-p,l=p-place(at-vec2(h.x,0.)),t=place(at+vec2(0.,h.y))-p,b=p-place(at-vec2(0.,h.y));
    vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b)),glow;float shade,touch;
    around(p,n,-p.z,shade,glow,touch);
    float g=dot(glow,vec3(.3,.59,.11));
    gl_FragColor=vec4(vec3(g)*mix(vec3(1.),clamp(glow/max(g,.001),.7,1.3),.25),(1.-shade)*(1.-.35*touch));
  }`:`${read}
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
  ...(tale??{}),...tale&&{...lamp,lampAt:{value:new T.Vector3(.4,.8,.3)},shadeMap:{value:null as any},castAt:{value:new T.Matrix4()}},
  eye:{value:new T.Matrix4()},car:{value:new T.Matrix4()},drawn:{value:1},boil:{value:0},tips:{value:[new T.Vector4(),new T.Vector4()]},pixel:{value:1}}
 const final=new FullScreenQuad(new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,toneMapped:false,fragmentShader:`${read}
  uniform sampler2D frame,crease;uniform float station,aspect,drawn,boil,pixel;uniform mat4 eye,car;uniform vec4 tips[2];${told(`uniform vec4 front,brink,stains[7];uniform float kinds[7],shadow,rubbed,whole,air;uniform vec3 sketch,hub[4];uniform mat4 other,castAt;uniform vec3 lampAt,airView;uniform highp sampler2DShadow shadeMap;
  // The lamp's own shadow, soft like card held a hand above the table.
  float inLamp(vec3 p,vec3 n,vec2 px){
    vec4 q=castAt*vec4(p+n*.06,1.);vec3 s=q.xyz/q.w;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;
    float turn=fract(52.98*fract(dot(px,vec2(.0671,.00584))))*6.283,sum=0.;
    for(int i=0;i<8;i++){float a=turn+float(i)*2.39996,r=sqrt((float(i)+.5)/8.)*.0030;sum+=texture(shadeMap,vec3(s.xy+vec2(cos(a),sin(a))*r,s.z-.0011));}
    vec2 e=min(s.xy,1.-s.xy);return mix(1.,sum/8.,smoothstep(0.,.06,min(e.x,e.y)));
  }`)}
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
    ${told('vec3 real0=wn;float offAll=0.,cloudy=1.,flatten=0.;')}
    vec3 body=(car*vec4(wp,1.)).xyz;
    float mine=(1.-sky)*step(abs(body.x),1.22)*step(abs(body.z),2.72)*step(-.70,body.y)*step(body.y,1.02);
    ${told(`vec3 there=wp;
    // The road under a dipping nose is not part of the car.
    float sole=min(min(hub[0].y,hub[1].y),min(hub[2].y,hub[3].y))-.35;
    if(brink.w>.5&&wn.y>.9&&body.y<sole+.26)mine=0.;`)}
    if(mine>.5){wp=body*1.6;wn=mat3(car)*wn;}
    ${told(`vec3 twin=(other*vec4(there,1.)).xyz;
    float his=shadow*(1.-sky)*(1.-mine)*step(abs(twin.x),1.3)*step(abs(twin.z),2.75)*step(-.70,twin.y)*step(twin.y,1.02);
    if(his>.5){wp=twin*1.6;wn=mat3(other)*wn;}`)}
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
      ${told(`float tyre=0.;
      for(int i=0;i<4;i++){
        vec3 q=body-hub[i];if(length(q.yz)>.41||abs(q.x)>.30)continue;
        float turn=fract((atan(q.y,q.z)+1.57)/6.2832);
        tyre=max(tyre,smoothstep(turn-.01,turn+.05,sketch.x*1.15*4.-float(i)*1.05));
      }
      float along=smoothstep(.0,.10,sketch.y*1.25-(2.6-body.z)/5.2-.10*noise(body.xy*3.)+.02);
      lines=max(tyre,along);graphite=max(tyre*.8,smoothstep(0.,.16,sketch.z*1.3-(2.6-body.z)/5.2-.2*noise(body.xy*5.)));`)}
    }
    ${told(`float tide=(patchy-.5)*5.+(noise(there.xz*2.6)-.5)*1.4;
    // A pixel of sky beside something undrawn must not outline it either.
    vec3 rim0=there;float open=sky;
    if(sky>.5)for(int i=0;i<4;i++){vec2 p=uv0+vec2(i%2==0?-1.:1.,i<2?-1.:1.)*texel*4.*pixel;float z=metres(p);if(z<far*.96){rim0=(eye*vec4(at(p),1.)).xyz;open=0.;}}
    // Nor may the ground round a car that is only half drawn.
    if(sketch.y<1.&&mine<.5)for(int i=0;i<4;i++){
      vec3 q=(car*eye*vec4(at(uv0+vec2(i%2==0?-1.:1.,i<2?-1.:1.)*texel*3.*pixel),1.)).xyz;
      if(abs(q.x)<1.22&&abs(q.z)<2.72&&q.y>-.70&&q.y<1.02)lines*=smoothstep(0.,.10,sketch.y*1.25-(2.6-q.z)/5.2);
    }
    float ahead=dot(rim0.xz,front.xy)-front.z+tide*(1.-sky),none=smoothstep(0.,2.2,ahead)*front.w*(1.-open)*(1.-mine);
    lines=max(lines,whole);graphite=max(graphite,whole*.72);
    // Light must not give away what nobody has drawn yet.
    flatten=1.-smoothstep(.04,.55,max(graphite,lines*.8));
    lines*=1.-none;graphite*=1.-none;
    float brown=0.,wash=0.,smear=0.,rim=0.;
    float low=(1.-sky)*(1.-mine)*(1.-his)*(1.-none);
    for(int i=0;i<7;i++){
      if(stains[i].w<.01)continue;
      vec2 q=there.xz-stains[i].xy;float R=stains[i].z,a=atan(q.y,q.x),wave=R*.045*(noise(vec2(a*2.3+R,R))+noise(vec2(a*5.1,R*2.))-1.);
      float r=length(q)+wave,on=stains[i].w*low;
      if(kinds[i]<1.5){
        float side=.55+.45*noise(vec2(a*1.7,R*3.)),w=R*.030+.35;
        brown=max(brown,on*side*(1.-smoothstep(w*.5,w*1.5,abs(r-R)))*smoothstep(.5,.9,an.y));
        brown=max(brown,on*.38*side*(1.-smoothstep(w*.3,w*1.1,abs(r-R*.93)))*smoothstep(.5,.9,an.y));
        brown=max(brown,on*.13*(1.-smoothstep(R*.9,R,r))*smoothstep(.5,.9,an.y));
      }else if(kinds[i]<2.5){
        float in0=1.-smoothstep(R*.86,R,r);wash=max(wash,on*in0);
        rim=max(rim,on*(1.-smoothstep(.0,.5+R*.045,abs(r-R*.94))));
      }else smear=max(smear,on*(1.-smoothstep(R*.55,R,r+R*.5*(noise(there.xz*.5+there.y)-.5))));
    }
    lines*=1.-.62*wash;graphite*=1.-.80*wash;
    lines*=1.-.80*smear;graphite*=1.-.93*smear;`)}
    vec4 shot=texture2D(frame,uv0);
    ${told('float blank=smoothstep(1.3,1.7,shot.a)*(1.-sky);lines*=1.-blank;graphite*=1.-blank;')}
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
    float board=smoothstep(.12,.27,sat)*(1.-smoothstep(.62,.80,sat))*(1.-sky)*(1.-mine)${told('*(1.-none)*(1.-blank)*(1.-his)*(1.-.45*smear)*(1.-.4*wash)')};
    float rib=.5+.5*cos(face.x*78.),ribs=1.-smoothstep(9.,26.,d);
    vec3 kraft=vec3(.80,.705,.575)*(.93+.10*noise(face*2.3))-.045*tooth-.05*smoothstep(.80,.95,noise(px*.33+face*3.))-.035*rib*ribs;
    vec3 ink=mix(paper,kraft,board*.92);
    ${told(`if(his>.5){lines=graphite=1.;dark=clamp(.60+.62*dark,0.,1.);}
    ink=mix(ink,ink*vec3(.80,.64,.47),clamp(brown,0.,1.)*.86);
    // Where something wet fell the sheet has cockled, and the graphite has run.
    float pucker=noise(there.xz*.62+vec2(3.,9.))-noise(there.xz*.62+vec2(3.4,9.5));
    ink*=1.+wash*(pucker*.42-.085)-rim*.20;
    // Rubbing out never gets it all: a grey smear, all in one direction.
    float drag=noise(vec2(dot(there.xz,vec2(.8,.6))*.35+there.y*.2,dot(there.xz,vec2(-.6,.8))*2.6+there.y*1.7));
    ink*=1.-smear*(.10+.19*drag);`)}
    // Graphite: one direction for half-tones, a second for deep shade.
    float g1=hatch(face,d,mine>.5?20.:11.,.92,smoothstep(.16,.92,dark));
    float g2=hatch(face,d,mine>.5?22.:12.,-.55,smoothstep(.46,1.05,dark));
    float g3=smoothstep(.60,1.,dark)*.62;
    float lead=clamp(g1*.42+g2*.42+g3,0.,.93)*graphite*(1.-sky);
    ${told(`if(his>.5){
      // Scribbled over and over until the paper shines, and rubbed away in strokes.
      float s1=strokes(face,15.,1.25,.80),s2=strokes(face,18.,-.95,.72);
      lead=clamp(.50+.26*s1+.24*s2,0.,1.)*mix(.62,1.,smoothstep(.55,.95,dark));
      float gone=smoothstep(0.,.18,rubbed*1.25-.22*noise(twin.zy*vec2(1.3,5.))-.8*clamp((twin.z+2.6)/5.2,0.,1.)*.98);
      lead*=1.-.93*gone;lines*=1.-.86*gone;
    }`)}
    lead*=.62+.62*smoothstep(.18,.75,tooth);
    // Two passes of the outline, like a child going over it again.
    float stroke=max(outline(q1,1.15*pixel),.55*outline(q2,1.*pixel))*lines;
    stroke*=mix(1.,${tale?'mix(.45,.95,whole)':'.45'},smoothstep(40.,170.,d)*(1.-mine))*(1.-sky*.2);
    stroke*=.70+.42*smoothstep(.15,.7,tooth);
    // Flat ground needs no outline of its own near the horizon.
    stroke*=1.-smoothstep(70.,125.,d)*step(normalize(mat3(eye)*vp).y,-.003)*(1.-sky)${told('*(1.-whole)')};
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
      ${told(`{
        // The clouds are cut out and stuck on, a little in front of the sky.
        float drop=0.;
        for(int i=0;i<3;i++){
          float y2=yaw+.016,u2=up+.020;vec2 cell=vec2(floor(y2*1.6+float(i)*.37),float(i)),o2=vec2((fract(y2*1.6+float(i)*.37)-.5)/1.6,u2-.20-.11*float(i)-.06*hash(cell));
          o2.x+=.12*(hash(cell+4.)-.5);float b2=1e3;
          for(int j=0;j<4;j++){vec2 k=vec2((float(j)-1.5)*.052,.016*sin(float(j)*2.1+hash(cell)*6.));b2=min(b2,length((o2-k)*vec2(1.,1.25))-.036-.013*hash(cell+float(j)));}
          drop=max(drop,1.-smoothstep(-.012,.016,b2));
        }
        cloudy=1.-.36*drop*(1.-cloud);ink=mix(ink,vec3(.975,.968,.95),cloud*.8);
      }`)}
      ink=mix(ink,vec3(.955,.945,.92),disc*dawn);
      stroke=max(stroke,max(disc*.30*strokes(s,7.,.8,.55),rays*.75)*dawn);
      float smile=(1.-smoothstep(.0015,.0035,abs(length(o-vec2(0.,.004))-.034)))*step(o.y,-.006);
      float eyes=1.-smoothstep(.004,.0065,length(vec2(abs(o.x)-.021,(o.y-.017)*.75)));
      stroke=max(stroke,max(max(smile,eyes),1.-smoothstep(.001,.0035,abs(rad-.067)))*.85*dawn);
    }
    ${told(`if(sky>.5){ink=mix(paper,ink,air);stroke*=air;}
    // Past the last of the paper there is only light, and your car is no longer a drawing.
    float beyond=dot(there.xz,brink.xy)-brink.z,off=brink.w*max(sky*step(.0,dot(ray.xz,brink.xy)),smoothstep(0.,.05,beyond+.28*(noise(vec2(dot(there.xz,vec2(-brink.y,brink.x))*1.7,3.))-.5)));
    offAll=off;
    if(mine<.5){
      float lit=smoothstep(-.35,.45,up);
      ink=mix(ink,mix(vec3(.93,.875,.79),vec3(.985,.965,.93),lit),off);lead*=1.-off;stroke*=1.-off;
      ink*=1.-.34*brink.w*(1.-sky)*(1.-smoothstep(0.,.55,abs(beyond-.30)))*step(.0,beyond);
      // The first real thing out here is your shadow.
      vec3 o=(car*vec4(eye[3].xyz,1.)).xyz,w=mat3(car)*ray;
      float reach=(sole-o.y)/min(w.y,-1e-4);
      vec2 q=(o+w*reach).xz,k=abs(q)-vec2(.62,1.95);
      float far0=length(max(k,0.))+min(max(k.x,k.y),0.);
      float dim=.60*(1.-smoothstep(-.10,.42,far0))+.26*(1.-smoothstep(.0,1.5,far0));
      ink*=mix(vec3(1.),vec3(.16,.13,.12),dim*off*step(w.y,-.002)*step(0.,reach));
    }`)}
    vec3 graphiteInk=vec3(.155,.15,.17);
    ink=mix(ink,graphiteInk,clamp(lead,0.,.95)*.82);
    ink=mix(ink,graphiteInk*.75,clamp(stroke,0.,1.)*.92);
    ${told(`{
      // Now the sheet itself is lit: a warm lamp from one side, the grey of the room from everywhere
      // else, and what the other sheets around it send back.
      vec4 round0=vec4(0.);
      for(int i=0;i<4;i++)round0+=texture2D(crease,uv0+vec2(i%2==0?-1.5:1.5,i<2?-1.5:1.5)*texel)*.25;
      vec3 nn=normalize(real0);
      if(board>.3&&d<30.)nn=normalize(nn+normalize(cross(nn,vec3(0.,1.,.01)))*sin(face.x*78.)*.20*ribs);
      float turned=dot(nn,lampAt),shut=sky>.5?1.:inLamp(there,real0,gl_FragCoord.xy);
      float key=sky>.5?.86:max(0.,(turned+.06)/1.06)*shut,through=max(0.,-turned)*.16;
      float pool=mix(.70,1.12,exp(-d*d/(70.*70.)))*(sky>.5?1.08-.62*length((uv0-vec2(.5+.22*sign(airView.x),.62))*vec2(1.,.8)):1.);
      vec3 room=vec3(.56,.58,.615)*(sky>.5?.7:(.68+.32*nn.y)*round0.a*(.35+.65*round0.a));
      vec3 back0=round0.rgb*vec3(1.,.87,.70)*(sky>.5?0.:1.05);
      vec3 light=(room+vec3(1.02,.945,.82)*(key+through)*1.02)*pool*mix(1.,cloudy,air)+back0;
      // Cut edges: the side towards the lamp shines, the side away from it holds a line of dark.
      if(sky<.5){
        vec2 way=normalize(airView.xy+vec2(1e-4))*texel*1.6*pixel;
        float toward=metres(uv0+way)-d,away=metres(uv0-way)-d,least=.25+.02*d;
        float near0=1.-smoothstep(45.,120.,d);
        light*=1.+near0*(.55*smoothstep(least,least*3.,toward)*shut-.30*smoothstep(least,least*3.,away));
      }
      vec3 plain=vec3(.96,.955,.94)*mix(.80,1.06,exp(-d*d/(80.*80.)));
      if(mine>.5)flatten=1.-smoothstep(.02,.3,max(graphite,lines));
      light=mix(light,plain,clamp(flatten,0.,1.)*(1.-sky));
      // While the car is only an idea, the page is just a page.
      light=mix(light,vec3(.93),1.-smoothstep(.35,1.,sketch.y));
      light=mix(light,vec3(1.),max(offAll,.55*whole));
      vec3 lin=pow(max(ink,vec3(0.)),vec3(2.2))*light*1.10;
      // Paper keeps its texture in the brightest light.
      lin=lin/(1.+max(vec3(0.),lin-.62)*.55);
      ink=mix(ink,pow(lin,vec3(.4545)),smoothstep(.0,.02,1.-offAll));
    }`)}
    // The pencils themselves are real, so show them as a camera would.
    float real=1.-smoothstep(.06,.22,abs(shot.a-.5));
    ${told('if(mine>.5)real=max(real,brink.w*smoothstep(-.3,.6,dot(there.xz,brink.xy)-brink.z));')}
    ink=mix(ink,pow(clamp(c*1.15,0.,1.),vec3(.4545)),real);
    vec2 v=(uv0-.5)*vec2(aspect*.72,1.);
    ink*=1.-.20*smoothstep(.14,.8,dot(v,v));
    gl_FragColor=vec4(ink,1.);
  }`}))
 // A small model seen through a real lens: sharp where you are, softer a street away.
 const develop=print&&new FullScreenQuad(new T.ShaderMaterial({uniforms:{...shared,print:{value:print.texture},whole:tale!.whole,pixel:uniforms.pixel},vertexShader,depthTest:false,depthWrite:false,toneMapped:false,fragmentShader:`${read}
  uniform sampler2D print;uniform float whole,pixel;
  void main(){
    float d=metres(uv0),soft=(smoothstep(38.,210.,d)*2.6+(1.-smoothstep(1.2,3.4,d))*2.)*pixel*(1.-whole);
    vec3 c=texture2D(print,uv0,-.5).rgb;
    if(soft>.25){
      float turn=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,sum=1.;
      for(int i=0;i<10;i++){
        float a=turn+float(i)*2.39996,r=sqrt((float(i)+.5)/10.)*soft;vec2 e=uv0+vec2(cos(a),sin(a))*r*texel;
        float z=metres(e),k=z>d-.06*d?1.:smoothstep(30.,90.,z);c+=textureLod(print,e,.6).rgb*k;sum+=k;
      }
      c/=sum;
    }
    vec3 wide=textureLod(print,uv0,5.).rgb;c+=max(wide-.80,vec3(0.))*.16;
    gl_FragColor=vec4(c,1.);
  }`}))
 let sun:T.DirectionalLight|undefined
 const size3=new T.Vector3(),size=new T.Vector2(),still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 renderer.info.autoReset=false
 return (scene:T.Scene,camera:T.PerspectiveCamera,station:number,car?:T.Object3D,drawn=1,calm=false,tips?:T.Vector4[])=>{
   renderer.info.reset()
   renderer.getDrawingBufferSize(size)
   if(plate.width!==size.x||plate.height!==size.y){
     print?.setSize(size.x,size.y);plate.setSize(size.x,size.y);crease.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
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
   if(tale){
     if(!sun||!sun.parent)scene.traverse(o=>{if(o instanceof T.DirectionalLight&&o.castShadow)sun=o})
     const u=uniforms as any
     if(sun){
       u.lampAt.value.setFromMatrixPosition(sun.matrixWorld).sub(size3.setFromMatrixPosition(sun.target.matrixWorld)).normalize()
       lamp.airView.value.copy(u.lampAt.value).transformDirection(camera.matrixWorldInverse)
       u.shadeMap.value=sun.shadow.map?.depthTexture??sun.shadow.map?.texture??null;u.castAt.value.copy(sun.shadow.matrix)
     }
   }
   for(let i=0;i<2;i++)if(tips)uniforms.tips.value[i].copy(tips[i]);else uniforms.tips.value[i].w=0
   if(car){uniforms.car.value.copy(car.matrixWorld).invert();uniforms.drawn.value=drawn}
   renderer.setRenderTarget(crease);contact.render(renderer)
   renderer.setRenderTarget(print||null);final.render(renderer)
   if(develop){renderer.setRenderTarget(null);develop.render(renderer)}
 }
}
