import * as T from 'three'
import {STORY} from './story/on.js'
import {starlight} from './story/glow.js'
import {tile} from '../series/tiles.js'
import {SimplexNoise} from 'three/addons/math/SimplexNoise.js'

// A continuous eroded basin gives the suspended rock a surface to break from.
// Cache sunlight visibility and concavity in the grid instead of redrawing a
// second large shadow atlas for the distant mountains.
export function caldera(scene,uniforms,rock,normal){
  let seed=7345
  const simplex=new SimplexNoise({random:()=> (seed=seed*16807%2147483647)/2147483647})
  const n=(x,z)=>simplex.noise(x,z)
  const cells=matchMedia('(pointer:coarse)').matches?208:STORY?500:336
  const stride=cells+1,step=2420/cells
  const g=new T.PlaneGeometry(2420,2420,cells,cells).rotateX(-Math.PI/2)
  const p=g.attributes.position,shade=new Float32Array(p.count*2)
  const smooth=T.MathUtils.smoothstep
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z)
    const a=x+17*n(x*.003,z*.003),b=z+21*n(x*.003,z*.003+19)
    // Place mountain chains outside the longest sweep of the track.
    // Raised, staggered spurs alternate with deep views across the caldera.
    const range=smooth(d,545,940)
    const spur=smooth(n(a*.0019,b*.0019+43),-.5,.75)
    const chain=.23+.77*spur
    const peaks=.5+.5*n(a*.0013,b*.0013)
    let ridge=0,weight=1
    for(let k=0;k<6;k++){
      const freq=.00147*2**k
      const r=1-Math.abs(n(a*freq+8,b*freq))
      ridge+=weight*r*r*.49**k
      weight=.41+.59*r
    }
    const saddle=1-.62*smooth(-z,230,590)*(1-smooth(Math.abs(x+245),135,470))
    // Closer to: gullies that rain cut down the faces, and beds that stand out of them.
    let cut=0
    if(STORY){
      const g1=1-Math.abs(n(a*.0125+31,b*.0125)),g2=1-Math.abs(n(a*.031,b*.031+17)),up=range*(76+chain*saddle*(44+peaks*129+ridge*86))
      const bed=up*.062+1.1*n(a*.006,b*.006+7),f=bed-Math.floor(bed)
      cut=range*(-21*g1*g1*g1*g1-9*g2*g2*g2+16.1*(smooth(f,.55,.95)-f)*.62)*Math.min(1,up/60)
    }
    p.setY(i,cut-112+range*(76+chain*saddle*(44+peaks*129+ridge*86))+ridge*19)
  }
  const sun=uniforms.sunDir.value
  for(let i=0;i<p.count;i++){
    const h=p.getY(i)
    let block=0
    for(let j=1;j<(STORY?122:82);j++){
      const col=i%stride+Math.round(j*sun.x),row=Math.floor(i/stride)+Math.round(j*sun.z)
      if(col>=stride||row<0)break
      block=Math.max(block,(p.getY(row*stride+col)-h-j*step*sun.y)/(6+j*.35))
      if(block>1)break
    }
    shade[i*2]=1-smooth(block,.03,1)
    const cavity=i>stride&&i<p.count-stride?(p.getY(i+1)+p.getY(i-1)+p.getY(i+stride)+p.getY(i-stride))*.25-h:0
    shade[i*2+1]=1-.68*smooth(cavity,0,step*1.8)
  }
  g.computeVertexNormals()
  g.setAttribute('shade',new T.BufferAttribute(shade,2))
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{...uniforms,stone:{value:rock},grain:{value:normal}},
    vertexShader:`
      varying vec3 p,n;
      varying vec2 occlusion;
      attribute vec2 shade;
      uniform float collapse;
      uniform vec3 well;
      void main(){
        p=position;
        n=normal;
        occlusion=shade;
        float pull=smoothstep(.19,.98,collapse);
        vec3 q=mix(p,well,pull);
        q.y-=sin(pull*3.14159)*246.;
        gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
      }`,
    fragmentShader:`
      varying vec3 p,n;
      varying vec2 occlusion;
      uniform sampler2D stone,grain,wear;${STORY?starlight:''}
      uniform vec3 sunDir;
      uniform float dusk,phase,collapse;
      vec3 dx,dy;
      // Look at the rock from the two sides it faces most, so no scan is ever
      // stretched down a slope. Colour comes back in rgb, relief in bend.
      vec2 flat2(vec3 v,int axis){return axis==0?v.zy:axis==1?v.xz:v.xy;}
      vec3 face(int axis,float scale,vec2 shift,out vec2 relief){
        vec2 q=flat2(p,axis)*scale+shift,qx=flat2(dx,axis)*scale,qy=flat2(dy,axis)*scale;
        relief=textureGrad(grain,q,qx,qy).xy-.5;
        return textureGrad(stone,q,qx,qy).rgb;
      }
      vec3 lift(int axis,vec2 r){return axis==0?vec3(0.,r.y,r.x):axis==1?vec3(r.x,0.,r.y):vec3(r.x,r.y,0.);}
      void main(){
        vec3 d=p-cameraPosition;
        float dist=length(d);
        vec3 dir=d/dist;
        dx=dFdx(p);dy=dFdy(p);
        vec3 m=normalize(n),a=abs(m);
        int one=a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;
        a[one]=-1.;
        int two=a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;
        float wa=pow(abs(m[one]),5.),wb=pow(max(0.,abs(m[two])-.18),5.);
        float mixed=wb/(wa+wb);
        float vein=texture2D(wear,(p.xz+p.y*.6)*.0021).g;
        float patch0=texture2D(wear,p.zx*.0047+p.y*.003).r;
        vec2 bend=vec2(vein,patch0)*.35;
        vec2 r0,r1,r2;
        // A large cut of the scan gives the buttresses, a small one the cracks.
        vec3 big=face(one,.0085,bend,r0);
        vec3 fine=face(one,.047,bend*1.7,r1),turned=face(two,.047,bend*1.7,r2);
        vec3 detail=mix(fine,turned,mixed);
        float mass=dot(big,vec3(.33));
        detail*=.36+1.5*mass;
        // Hard and soft beds, tilted and broken, each with its own tone.
        float bed=(p.y+.13*p.x-.07*p.z)*.082+3.1*vein+1.2*mass;
        float layer=floor(bed),within=fract(bed);
        float tone=fract(sin(layer*91.7)*437.5);
        float ledge=smoothstep(.0,.16,within)*(1.-.75*smoothstep(.80,1.,within));
        float steep=1.-smoothstep(.62,.88,m.y);
        detail*=mix(1.,(.55+.45*ledge)*(.80+.42*tone),steep);
        // Loose scree and dust lie where the slope lets them.
        float scree=(1.-steep)*smoothstep(.25,.6,patch0);
        detail=mix(detail,vec3(.36,.33,.33)*(.7+.6*fine.g),scree*.55);
        vec3 nn=normalize(m+lift(one,r0)*1.5+(lift(one,r1)*(1.-mixed)+lift(two,r2)*mixed)*1.5
          -vec3(0.,1.,0.)*steep*.38*(1.-smoothstep(.0,.2,within)));
        float light=max(0.,dot(nn,sunDir))*occlusion.x;
        // Blue sky from above, and warm light off the sunlit ground below.
        vec3 stoneColor=detail*mix(vec3(.80,.68,.66),vec3(.70,.70,.76),tone*.6+.4*vein);
        vec3 ambient=vec3(.17,.24,.42)*(.62+.38*nn.y)+vec3(.21,.105,.06)*max(0.,.55-nn.y)*(.35+.65*occlusion.x);
        ${STORY?`{
          // Broken stone, not a printed one: finer cracks close by, more depth between light and dark.
          vec2 e0;vec3 chip=face(one,.23,bend,e0);float close=1.-smoothstep(90.,420.,dist);
          nn=normalize(nn+lift(one,e0)*.7*close);
          float g=dot(stoneColor,vec3(.33));stoneColor=mix(vec3(g),stoneColor,.62)*mix(1.,.86+.26*chip.g,close);
          stoneColor=(stoneColor*stoneColor*2.3+stoneColor*.24)*vec3(1.02,.96,.95);
          light=max(0.,dot(nn,sunDir))*occlusion.x;
        }
        ambient=vec3(.085,.122,.21)*(.50+.50*nn.y)+vec3(.24,.11,.055)*max(0.,.62-nn.y)*(.3+.7*occlusion.x)*(1.-.6*night);
        ambient+=fromStar(p,nn)*3.4*(.35+.65*occlusion.y);
        // The big shapes first: buttresses that stand out catch the light, gullies between them hold the dark.
        stoneColor*=mix(.50,1.22,smoothstep(.12,.52,mass))*mix(.72,1.12,vein);`:''}
        vec3 c=stoneColor*(ambient+vec3(3.6,1.65,.82)*light${STORY?'*mix(1.,.5,night)':''})*occlusion.y*(.62+.38*smoothstep(.1,.42,mass));
        float forward=pow(max(0.,dot(dir,sunDir)),9.);
        float dust=texture2D(wear,p.xz*.0022+vec2(phase*.003,0.)).g;
        float low=1.-smoothstep(-76.,64.,p.y+dust*31.);
        vec3 scatter=mix(vec3(.086,.116,.185),vec3(.18,.167,.205),low)+vec3(.8,.31,.1)*forward;
        float density=.00097+low*(.0013+.001*dust);
        c=mix(c,scatter,1.-exp(-dist*density));
        gl_FragColor=vec4(c*(1.-.89*dusk)*(1.-smoothstep(.55,.98,collapse)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  mesh.name='Basin'
  // Once the star starts pulling, the ground is no longer where its points say.
  scene.add(tile(mesh,2420/8,{loose:()=>uniforms.collapse.value>.15}))
}
