import * as T from 'three'
import {SimplexNoise} from 'three/addons/math/SimplexNoise.js'

// A continuous eroded basin gives the suspended rock a surface to break from.
// Cache sunlight visibility and concavity in the grid instead of redrawing a
// second large shadow atlas for the distant mountains.
export function caldera(scene,uniforms,rock,normal){
  let seed=7345
  const simplex=new SimplexNoise({random:()=> (seed=seed*16807%2147483647)/2147483647})
  const n=(x,z)=>simplex.noise(x,z)
  const cells=matchMedia('(pointer:coarse)').matches?208:336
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
    p.setY(i,-112+range*(76+chain*saddle*(44+peaks*129+ridge*86))+ridge*19)
  }
  const sun=uniforms.sunDir.value
  for(let i=0;i<p.count;i++){
    const h=p.getY(i)
    let block=0
    for(let j=1;j<82;j++){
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
      uniform sampler2D stone,grain,wear;
      uniform vec3 sunDir;
      uniform float dusk,phase,collapse;
      void main(){
        vec3 d=p-cameraPosition;
        float dist=length(d);
        vec3 dir=d/dist;
        vec2 uv=vec2(p.x*.74+p.z,p.y+.13*p.x)*.024;
        vec3 detail=texture2D(stone,uv).rgb;
        float vein=texture2D(wear,uv*.12).g;
        vec3 nn=normalize(n+vec3(texture2D(grain,uv).xy-.5,0.)*.72);
        float light=max(0.,dot(nn,sunDir))*occlusion.x;
        vec3 stoneColor=detail*vec3(.74,.68,.71)*(.6+.6*vein);
        vec3 c=stoneColor*(vec3(.17,.24,.42)*(.62+.38*nn.y)+vec3(3.6,1.65,.82)*light)*occlusion.y;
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
  scene.add(mesh)
}
