import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// What the chapter adds to the last pass: the storm wall, marched through step by step, and gold at the edges
// of the picture for someone who has sat still too long. Free drive never compiles any of it.
// The march is far too dear for every pixel, and dust has no fine detail. It is done at half the size: how much
// light it adds, and how much it lets through. The last pass joins that to the picture along the outlines of things.
export function lens(){
  const uniforms={smoke:{value:billows()},eyeWorld:{value:new T.Matrix4()},
    // x: the foot of the wall, metres along. y: how much of it there is. z: how far inside it you are.
    front:{value:new T.Vector3(5000,0,0)},gold:{value:0},green:{value:0}}
  const half=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  uniforms.dustHalf={value:half.texture};uniforms.dustSize={value:new T.Vector2(1,1)}
  let march
  return {uniforms,
    before(renderer,all,size){
      const w=Math.max(1,Math.ceil(size.x/2)),h=Math.max(1,Math.ceil(size.y/2))
      if(half.width!==w||half.height!==h){half.setSize(w,h);uniforms.dustSize.value.set(w,h)}
      march??=new FullScreenQuad(new T.ShaderMaterial({uniforms:all,depthWrite:false,depthTest:false,toneMapped:false,
        vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:`varying vec2 coord;uniform float clock;${airReach}${marching}
          void main(){gl_FragColor=wall(vec4(0.,0.,0.,1.),coord);}`}))
      renderer.setRenderTarget(half);march.render(renderer)
    },
    head:`
      uniform sampler2D dustHalf;uniform vec2 dustSize;uniform float gold;
      vec3 veiled(vec3 c,vec2 uv){
        float z=metres(uv);ivec2 last=ivec2(dustSize)-1,mid=ivec2(uv*dustSize);vec4 sum=vec4(0.);float all=0.;
        for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
          ivec2 i=clamp(mid+ivec2(x,y),ivec2(0),last);vec2 at2=(vec2(i)+.5)/dustSize,off=(at2-uv)*dustSize;
          float k=exp(-dot(off,off)*.9)/(.0004+abs(metres(at2)-z)/(z+1.));sum+=texelFetch(dustHalf,i,0)*k;all+=k;
        }
        sum/=all;return c*sum.a+sum.rgb;
      }`,
    air:`        c=veiled(c,uv);\n`,
    tone:`        if(gold>0.){
          // Warm, and a little out of focus where you are not looking.
          float rim=smoothstep(.20,.86,length(axis*vec2(1.2,1.05)));
          vec3 soft=(sampleAt(uv,3.)+sampleAt(uv,4.))*.5;
          c=mix(c,c*.55+soft*.5,rim*gold*.75);
          c=c*mix(vec3(1.),vec3(1.26,.99,.68),gold*(.35+.65*rim))+vec3(.60,.275,.060)*rim*rim*gold*(.75+.25*sin(clock*.8));
        }
`}
}
// Depth of the picture in metres, as in series/air.js.
const airReach=`uniform sampler2D airDepth;uniform vec2 airClip,airHalf,airTexel;
  float metres(vec2 p){float z=textureLod(airDepth,p,0.).r;return airClip.x*airClip.y/(airClip.y-z*(airClip.y-airClip.x));}`
const marching=`
      uniform sampler3D smoke;uniform mat4 eyeWorld;uniform vec3 front;uniform float green;
      const vec3 sunAt=vec3(-.5501,.2621,-.7929);
      float hush1(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      // Metres into the dust, or out of it. The front is one great wall of cauliflower: swellings on swellings,
      // round where they push out and sharp where two of them meet, all of it climbing and rolling forwards.
      float body(vec3 p,bool fine){
        float h=max(0.,p.y),s=-p.z-front.x;
        vec3 q=vec3(p.x,p.y*1.18,s*.8)*.00150+vec3(0.,-clock*.0060,clock*.0022);
        vec4 big=texture(smoke,q);
        float d=s+(big.r-.52)*150.+(big.g-.5)*46.;
        // It leans over the desert at the shoulder and drags its foot.
        d+=52.*smoothstep(16.,150.,h)-64.*smoothstep(210.,400.,h)+62.*exp(-h*.085)*big.r;
        if(fine){vec4 mid=texture(smoke,q*3.1+vec3(.37,-clock*.017,.11));d+=(mid.r-.52)*30.+(mid.g-.5)*11.+(texture(smoke,q*8.7+vec3(0.,-clock*.040,.6)).g-.5)*5.;}
        float crown=385.+210.*(texture(smoke,vec3(p.x*.00055+.2,.31,clock*.0012)).b-.4)+(big.r-.5)*34.+(big.g-.5)*9.-h;
        float k=clamp(.5+.5*(crown-d)/90.,0.,1.);return mix(crown,d,k)-90.*k*(1.-k);
      }
      const vec3 sunny=vec3(.60,.300,.120),dusk=vec3(.20,.100,.048),lampAt=normalize(vec3(-.74,.50,.45));
      // Loose sand streaming over the ground in long low snakes, brightest where you look towards the sun.
      vec4 running(vec4 c,vec3 o,vec3 d,float far,float j,float much){
        much*=smoothstep(.16,-.02,d.y);if(much<=.002)return c;
        float near=min(far,260.),run=0.;
        for(int i=0;i<7;i++){
          float u=(float(i)+j)/7.;u*=u;vec3 p=o+d*u*near;float over=p.y-(o.y-3.0);
          // Snakes lie along the wind, which crosses the valley.
          vec2 w=vec2(p.x*.92+p.z*.39,p.z*.92-p.x*.39);
          float s1=texture(smoke,vec3(w.x*.0032-clock*.070,.5,w.y*.0190+clock*.006)).g,s2=texture(smoke,vec3(w.x*.0100-clock*.190,.2,w.y*.052)).g;
          run+=exp(-abs(over)*.42)*smoothstep(.46,.80,s1*.72+s2*.34)*(.3+1.4*u);
        }
        // And drawn on the sand itself, where you can see each one slide by.
        vec3 g=o+d*far;float low=smoothstep(7.,1.5,abs(g.y-(o.y-3.0)))*smoothstep(170.,40.,far);vec2 v=vec2(g.x*.92+g.z*.39,g.z*.92-g.x*.39);
        v.y+=2.2*sin(v.x*.07+clock*.8)+.9*sin(v.x*.19-clock*1.3);
        float snake=texture(smoke,vec3(v.x*.0060-clock*.105,.7,v.y*.050)).g*.62+texture(smoke,vec3(v.x*.021-clock*.30,.1,v.y*.17)).g*.38;
        run+=low*smoothstep(.44,.74,snake)*170./max(near,30.);
        float lit=.62+.75*pow(max(dot(d,normalize(vec3(-.55,.05,-.79))),0.),4.);
        return mix(c,vec4(vec3(.62,.355,.165)*lit*mix(1.,.62,front.y),0.),(1.-exp(-run*near*.0016))*much*smoothstep(4.,26.,far));
      }
      vec4 wall(vec4 c,vec2 uv){
        if(front.y<=0.){
          vec3 d=vec3((uv*2.-1.)*airHalf,-1.);float len=length(d),z=metres(uv);d=normalize(mat3(eyeWorld)*d);
          return running(c,eyeWorld[3].xyz,d,z>airClip.y*.96?900.:z*len,fract(hush1(gl_FragCoord.xy)+clock*7.31),.62);
        }
        vec3 d=vec3((uv*2.-1.)*airHalf,-1.);float len=length(d),z=metres(uv);
        // A silhouette belongs to whatever is behind it, or it would be drawn round in bright sky.
        for(int i=0;i<4;i++)z=max(z,metres(uv+(i<2?vec2(i==0?1.:-1.,0.):vec2(0.,i==2?1.:-1.))*airTexel));
        float far=z>airClip.y*.96?2600.:z*len,j=fract(hush1(gl_FragCoord.xy)+clock*7.31);
        d=normalize(mat3(eyeWorld)*d);vec3 o=eyeWorld[3].xyz;vec4 seen=c;
        if(front.z<.62){
          float s0=-o.z-front.x,ds=-d.z,t=max(0.,s0<-270.?(ds>.02?(-270.-s0)/ds:1e5):0.),b=-1.;bool hit=false;
          for(int i=0;i<54;i++){
            if(t>far||t>2600.)break;
            vec3 p=o+d*t;if(p.y>620.&&d.y>0.)break;
            b=body(p,b>-70.);if(b>0.){hit=true;break;}
            t+=clamp(-b*.62,2.2+t*.004,90.);
          }
          if(hit){
            t-=min(b,8.)*.6;vec3 p=o+d*t;float h=max(p.y,0.),e=5.+t*.004,at=body(p,true);
            vec3 n=-normalize(vec3(body(p+vec3(e,0.,0.),true),body(p+vec3(0.,e,0.),true),body(p+vec3(0.,0.,e),true))-at+1e-4);
            // Light finds its way round a lobe and dies in the cracks between them.
            float lost=max(0.,body(p+lampAt*16.,true)+6.)*.040+max(0.,body(p+lampAt*52.,false)+10.)*.012+max(0.,body(p+lampAt*120.,false))*.004;
            float lit=pow(clamp(dot(n,lampAt)*.62+.38,0.,1.),1.4)*exp(-lost),crack=exp(-max(0.,body(p+n*11.,true)+11.)*.10);
            float up=smoothstep(0.,210.,h);
            vec3 hue=sunny*lit*(.42+.62*up)+dusk*(.35+.65*crack)*(.52+.40*n.y+.34*up);
            // The sun is behind it. Where the crown is thin you can tell.
            hue+=vec3(1.25,.60,.22)*exp(-max(0.,body(p+sunAt*46.,false))*.050)*pow(max(dot(d,sunAt),0.),5.)*smoothstep(120.,330.,h);
            // Now and then it lights itself, deep down, where the sand rubs against the sand.
            float beat=floor(clock*.17),age=fract(clock*.17)*5.9;vec3 spark=vec3((fract(sin(beat*12.9)*4375.5)-.5)*760.,70.+130.*fract(sin(beat*7.7)*951.1),0.);
            vec3 way=vec3(p.x,p.y,(-p.z-front.x)*.6)-spark;hue+=vec3(1.,.70,.46)*exp(-dot(way,way)/13000.)*smoothstep(0.,.12,age)*exp(-age*3.4)*.85;
            vec3 g=p-vec3(0.,16.,-2976.);hue+=vec3(.13,.25,.17)*green*exp(-dot(g,g)/3600.)*.55;
            // Hundreds of metres of warm haze lie between you and it, thickest near the ground.
            hue=mix(hue,vec3(.47,.245,.105),(1.-exp(-t*.00075))*(.86-.34*up));
            // Its edge is dust, not rock.
            float deep=max(0.,body(p+d*7.,true))+max(0.,body(p+d*19.,true))*.7+2.*j,soft=(1.-exp(-deep*.16))*smoothstep(0.,26.,far-t);
            seen=mix(c,vec4(hue,0.),soft);
          }
          // Sand running over the ground ahead of it, knee high and fast.
          seen=running(seen,o,d,far,j,.30+.70*smoothstep(520.,60.,-s0));
        }
        if(front.z>0.){
          // Inside there is no shape left to see, only sand going past: sheets of it, near and far, and gaps between them.
          float reach=min(far,190.),through=1.;vec3 light=vec3(0.),blow=vec3(-46.,2.5,30.);
          for(int i=0;i<11;i++){
            float u=reach*pow((float(i)+j)/11.,1.6),du=reach*1.6*pow((float(i)+.5)/11.,.6)/11.;vec3 p=o+d*u,w=p-blow*clock;
            float sheet=texture(smoke,w*vec3(.0046,.019,.0112)).g,wisp=texture(smoke,w*vec3(.013,.075,.034)+.3).g;
            float k=.0042+.040*smoothstep(.40,.86,sheet)*(.45+.9*wisp)+.022*exp(-max(0.,p.y-o.y+2.6)*.6)*wisp;
            // More light comes down from above than from anywhere else, and a little of it still knows where the sun is.
            vec3 hue=mix(vec3(.175,.088,.040),vec3(.60,.330,.150),clamp(.34+d.y*1.15+.42*(sheet-.5),0.,1.))+vec3(.52,.24,.075)*pow(max(dot(d,normalize(vec3(-.55,.30,-.79))),0.),7.);
            vec3 g=p-vec3(0.,16.,-2976.);hue=mix(hue,vec3(.24,.36,.24),green*.62);
            float a=1.-exp(-k*du*(1.-.80*green));light+=through*a*hue;through*=1.-a;
          }
          float last=far>400.?0.:1.;through*=mix(.06,1.,last);
          vec4 within=c*through+vec4(light+(1.-last)*vec3(.40,.215,.098)*(through<.07?.34:0.),0.);
          seen=mix(seen,within,smoothstep(.0,.55,front.z));
        }
        return mix(c,seen,front.y);
      }`
// One block of tiling cloud. Red and green are packed bubbles, large and small: round heads, sharp seams between them.
// Blue is the softer swelling the bubbles ride on.
function billows(n=64){
  let seed=77;const rnd=()=>((seed=seed*16807%2147483647)/2147483647),data=new Uint8Array(n*n*n*4)
  const cells=c=>{const r=new Float32Array(c*c*c*3);for(let i=0;i<r.length;i++)r[i]=rnd();return {c,r}}
  const bubbles=({c,r},x,y,z)=>{
    const X=x*c,Y=y*c,Z=z*c,i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z);let best=9
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let d=-1;d<2;d++){
      const q=(((i+a+c)%c)+((j+b+c)%c)*c+((k+d+c)%c)*c*c)*3,u=i+a+r[q]-X,v=j+b+r[q+1]-Y,w=k+d+r[q+2]-Z,e=u*u+v*v+w*w;if(e<best)best=e
    }
    return Math.max(0,1-best**.5*1.05)
  }
  const A=cells(4),B=cells(8),C=cells(16)
  let q=0
  for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const a=x/n,b=y/n,c=z/n,one=bubbles(A,a,b,c),two=bubbles(B,a,b,c),three=bubbles(C,a,b,c)
    data[q++]=255*Math.min(1,one*.74+two*.30+.06);data[q++]=255*Math.min(1,two*.70+three*.34+.06);data[q++]=255*one;data[q++]=255
  }
  const t=new T.Data3DTexture(data,n,n,n);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true
  return t
}
