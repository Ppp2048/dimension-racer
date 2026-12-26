import * as T from 'three'
import {height} from './desert.js'

// Thick, slanted buildings, shaped by wind and heat before anything else.
// Each one faces the prevailing wind with a long ramp and hides its openings
// in deep slits on the sheltered side. All sit well outside the driving line.
const sites=[
 [-385,470,1.05,.35],[372,760,.92,-.3],[-356,1010,1.25,.22],[392,1350,1.4,-.38],
 [-392,1680,1.1,.3],[372,1790,.8,-.2],[-362,2150,1.35,.34],[388,2500,1.2,-.32],[-372,2680,.95,.26]
]
// The mass itself is sculpted in art/worn.py.
export function strongholds(scene,build){
  const root=new T.Group()
  for(const [x,s,k,turn] of sites){
    const place=build()
    place.position.set(x,height(x,s)-16,-s)
    place.rotation.y=turn+(x>0?Math.PI:0)
    place.scale.setScalar(k*.86)
    place.userData.s=s
    root.add(place)
  }
  scene.add(root)
  return s=>{for(const o of root.children)o.visible=Math.abs(o.userData.s-s)<1250}
}

// Something vast swims below the dunes. It surfaces as a moving ridge of
// sand that crosses the valley far ahead, then dives long before the driver
// gets there. It is scenery: it has no effect on the car.
const COLS=20,ROWS=44,WIDE=25,LONG=95
export function wake(scene,sand,noise){
  const n=(COLS+1)*(ROWS+1),g=new T.BufferGeometry(),index=[]
  const attr=(name,size)=>{const a=new T.BufferAttribute(new Float32Array(n*size),size).setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a}
  const pos=attr('position',3),normal=attr('normal',3),uv=attr('uv',2),tone=attr('color',3)
    for(let i=0;i<ROWS;i++)for(let j=0;j<COLS;j++){
    const a=i*(COLS+1)+j,b=a+COLS+1
    index.push(a,b,a+1,b,b+1,a+1)
  }
  g.setIndex(index)
  const mound=new T.Mesh(g,sand)
  mound.frustumCulled=false;mound.receiveShadow=true
  const COUNT=150
  const puff=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1)),seeds=new Float32Array(COUNT*4)
  for(let i=0;i<COUNT;i++)for(let j=0;j<4;j++)seeds[i*4+j]=(Math.sin(i*127.1+j*311.7)*43758.5453%1+1)%1
  puff.setAttribute('grain',new T.InstancedBufferAttribute(seeds,4))
  puff.instanceCount=COUNT
  const u={head:{value:new T.Vector3()},rise:{value:0},clock:{value:0},dust:{value:noise}}
  const dust=new T.Mesh(puff,new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`uniform vec3 head;uniform float rise,clock;attribute vec4 grain;varying vec2 tex;varying float a,id;
      void main(){
        tex=uv;id=grain.w;
        float t=fract(grain.x+clock*.23);
        vec3 p=head+vec3((grain.y-.5)*(12.+t*30.),t*(4.+grain.w*12.)*rise,6.+t*66.+grain.z*18.);
        vec4 v=viewMatrix*vec4(p,1.);
        v.xy+=position.xy*(5.+t*19.)*(.7+.6*grain.w);
        a=rise*sin(3.14159*t)*.62*smoothstep(12.,46.,-v.z);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`uniform sampler2D dust;varying vec2 tex;varying float a,id;
      void main(){
        float m=texture2D(dust,tex*.47+id).g*.6+texture2D(dust,tex*.9-id).r*.4;
        gl_FragColor=vec4(vec3(.74,.37,.155),a*smoothstep(.2,.75,m)*(1.-smoothstep(.12,.5,length(tex-.5))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  dust.frustumCulled=false
  scene.add(mound,dust)
  // Driver from, driver to, creature from, creature to, side it comes from.
  // The stretches it swims through hold no monuments, strips or animals.
  const passes=[[430,640,640,865,1],[770,905,935,1062,-1]]
  const a=new T.Vector3(),b=new T.Vector3()
  return ({s,time})=>{
    const run=passes.find(([from,to])=>s>from&&s<to)
    mound.visible=dust.visible=!!run
    if(!run)return 0
    const [from,to,begin,end,side]=run,t=(s-from)/(to-from)
    const front=begin+(end-begin)*t
    const rise=Math.min(1,1.5*Math.sin(Math.PI*t))
    // Lengthways it follows the valley. Sideways it cuts over the driving line.
    const across=q=>side*(30-60*T.MathUtils.smoothstep(q,begin-70,end))
    const swim=q=>across(q)+4*Math.sin(q*.06+time*.9)
    for(let i=0;i<=ROWS;i++)for(let j=0;j<=COLS;j++){
      const k=i*(COLS+1)+j,q=i/ROWS,v=j/COLS*2-1
      const ps=front-q*LONG,px=swim(ps)+v*WIDE/2
      const body=Math.min(1,q*7)*(1-q)**.8*(1+.13*Math.sin(q*52-time*3))
      const crest=Math.max(0,1-Math.sqrt(v*v*2.1+.012)+.11)
      const flat=(1-v*v)
      pos.setXYZ(k,px,height(px,ps)-.35+flat*rise*body*(6.2*crest+.8)*(1+.16*Math.sin(px*1.7+ps*.9)*Math.sin(ps*1.3)),-ps)
      uv.setXY(k,px*.24,ps*.24)
      // Freshly turned sand is darker, darkest where the crest splits open.
      const raw=1-.62*rise*body*flat*(.45+.55*crest)
      tone.setXYZ(k,raw,raw*.96,raw*.9)
    }
    for(let i=0;i<=ROWS;i++)for(let j=0;j<=COLS;j++){
      const k=i*(COLS+1)+j,l=i*(COLS+1)+Math.max(0,j-1),r=i*(COLS+1)+Math.min(COLS,j+1)
      const f=Math.max(0,i-1)*(COLS+1)+j,c=Math.min(ROWS,i+1)*(COLS+1)+j
      a.fromBufferAttribute(pos,r).sub(b.fromBufferAttribute(pos,l))
      const ax=a.x,ay=a.y,az=a.z
      a.fromBufferAttribute(pos,c).sub(b.fromBufferAttribute(pos,f))
      b.set(a.y*az-a.z*ay,a.z*ax-a.x*az,a.x*ay-a.y*ax).normalize()
      normal.setXYZ(k,b.x,b.y,b.z)
    }
    for(const at of [pos,normal,uv,tone])at.needsUpdate=true
    u.head.value.set(swim(front),height(swim(front),front)+1,-front)
    u.rise.value=rise;u.clock.value=time
    return rise
  }
}
