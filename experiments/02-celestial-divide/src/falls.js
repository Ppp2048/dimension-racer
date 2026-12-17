import * as T from 'three'

// Cross section of the outlets in the waterfront masonry, in local metres.
// The ribs of water emerge at different velocities and fan out in free fall.
const outlets=[
  [-7.35,.44,2.42],[-6.6,.76,3.3],[-5.45,1.36,3.4],[-3.86,2.12,4.4],
  [-1.88,1.77,4.15],[-.12,2.5,4.72],[1.91,2.31,4.33],[3.71,1.26,3.94],
  [5.28,1.65,3.25],[6.61,.39,2.83],[7.24,.62,3.11]
]
function streams(){
  const positions=[],uv=[],index=[],flow=[]
  const steps=40,cols=6
  for(const [center,width,speed] of outlets){
    for(let i=0;i<=steps;i++)for(let j=0;j<=cols;j++){
      const t=i/steps,seconds=t*3.8,u=j/cols,x=center+(u-.5)*width
      const k=positions.length/3
      const v=speed+.18*Math.cos(5*x)+.23*Math.sin(x*2.3)
      positions.push(x*(1.+.4*t*t)+t*t*2,.09-4.905*seconds*seconds,24.04+seconds*v)
      uv.push(u,t)
      flow.push(x,center)
      if(i&&j)index.push(k-cols-2,k-1,k,k,k-cols-1,k-cols-2)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('flow',new T.Float32BufferAttribute(flow,2))
  g.setIndex(index)
  g.computeBoundingSphere()
  g.boundingSphere.radius+=4
  return g
}

const noise=`
  float hash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float field(vec2 p){
    vec2 i=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
  }`
const vertexShader=`
  uniform float clock;
  attribute vec2 flow;
  varying vec4 water;
  varying float distanceFade;
  void main(){
    float age=uv.y*3.8;
    float phase=age-clock+flow.y;
    vec3 p=position;
    p.xz+=uv.y*vec2(.36*sin(phase*4.+flow.x),.41*cos(phase*8.3+flow.x*4.));
    vec4 v=modelViewMatrix*vec4(p,1.);
    distanceFade=1.-smoothstep(140.,325.,length(v.xyz));
    water=vec4(uv,flow.x,phase);
    gl_Position=projectionMatrix*v;
  }`
const fragmentShader=noise+`
  varying vec4 water;
  varying float distanceFade;
  void main(){
    float t=water.y;
    float surge=field(vec2(water.z*1.74,water.w*2.6));
    float x=water.z+(surge-.5)*(.08+t*.36);
    float thread=field(vec2(x*12.,water.w*5.));
    float lace=field(vec2(x*28.,water.w*12.));
    float edge=abs(water.x-.5)+(.47-surge)*(.19+t*.36);
    float cover=(1.-smoothstep(.22,.5,edge))*(1.-smoothstep(.49,.98,t+thread*.12));
    float foam=smoothstep(.22,.85,.45*surge+.39*thread+.16*lace+.19*t);
    vec3 c=mix(vec3(.048,.20,.24),vec3(1.24,1.48,1.63),foam);
    c*=.64+.36*smoothstep(.0,.17,t)+.42*pow(lace,4.);
    gl_FragColor=vec4(c,distanceFade*cover*(.58+.39*foam));
    #include <colorspace_fragment>
  }`

// Spray drifts in front of the streams. Expand each quad in view space
// so the mirrored road camera sees the same drifting plumes.
function spray(uniforms){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      uniform float clock;
      varying vec2 st;
      varying float density,phase;
      void main(){
        vec4 center=instanceMatrix[3];
        phase=center.x+center.z;
        center.x+=sin(clock*.68+phase)*1.7;
        center.y+=cos(clock*.9+phase)*.85;
        vec4 v=modelViewMatrix*center;
        density=(1.-smoothstep(115.,260.,length(v.xyz)))*(.3+.1*sin(clock+phase));
        v.xy+=position.xy*instanceMatrix[0][0];
        st=uv-.5;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:noise+`
      uniform float clock;
      varying vec2 st;
      varying float density,phase;
      void main(){
        vec2 p=st*4.+vec2(phase-clock*.17,clock*.33);
        float vapor=.64*field(p)+.24*field(p*2.83)+.12*field(p*7.4);
        float a=1.-smoothstep(.06,.5,length(st)+.35*(.57-vapor));
        gl_FragColor=vec4(vec3(.74,.92,1.1),a*density*vapor*1.75);
        #include <colorspace_fragment>
      }`
  })
  const mist=new T.InstancedMesh(new T.PlaneGeometry(),material,29)
  for(let i=0;i<mist.count;i++){
    const t=.19+.51*((i*13)%29)/29
    const width=3+19*t
    const m=new T.Matrix4().makeScale(width,width,width)
    m.setPosition(Math.sin(i*2.4)*(5+t*8),-71*t*t,24.4+19*t)
    mist.setMatrixAt(i,m)
  }
  mist.computeBoundingSphere()
  mist.boundingSphere.radius+=3
  mist.renderOrder=1
  return mist
}

export function spillway(){
  const clock={value:0},geometry=streams()
  const water=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,side:T.DoubleSide,
    forceSinglePass:true,vertexShader,fragmentShader
  }))
  const mist=spray({clock})
  return {
    create(){
      const group=new T.Group()
      group.add(water.clone(),mist.clone())
      return group
    },
    update(t){clock.value=t}
  }
}
