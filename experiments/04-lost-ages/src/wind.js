import * as T from 'three'
import {whirlwinds,vortex,height} from './desert.js'

// Each funnel is a spiralling volume of soft dust puffs. The visible cores,
// the navigation display and the car all sample the same moving centres.
export function wind(scene,noise,mobile){
  let seed=178
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const count=mobile?530:880
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
  const keys=[]
  for(let i=0;i<count;i++)keys.push(rnd(),rnd(),rnd(),rnd())
  g.setAttribute('grain',new T.InstancedBufferAttribute(new Float32Array(keys),4))
  g.instanceCount=count
  const phase={value:0}
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{phase,dust:{value:noise}},
    vertexShader:`
      uniform float phase;
      attribute vec4 grain;
      varying vec2 tex;
      varying vec3 colour;
      varying float alpha,id;
      void main(){
        id=grain.w;
        float t=phase+modelMatrix[3].z*.014;
        float q=fract(grain.x+t*.095);
        float h=q*147.;
        float a=grain.z*6.28+t*1.63-h*.119+.32*sin(phase+grain.z*8.);
        float r=(4.+q*q*37.+13.*exp(-h*.16))*(.5+.61*grain.y)*(.95+.23*sin(q*26.-t+grain.z*3.));
        float size=(5.+q*24.+exp(-h*.14)*11.)*(.82+grain.w*.67);
        if(grain.w<.23){
          h=q*9.;
          r=5.+q*47.;
          size=(6.+grain.y*13.);
        }
        vec3 p=vec3(r*cos(a)+h*.13+sin(t*.5+q*6.)*q*18.,h,r*sin(a)+q*9.);
        vec4 view=modelViewMatrix*vec4(p,1.);
        view.xy+=position.xy*size*length(modelMatrix[0].xyz);
        gl_Position=projectionMatrix*view;
        float lit=.5-.49*cos(a);
        float haze=1.-exp(-.0021*length(view.xyz));
        colour=mix(mix(vec3(.059,.037,.025),vec3(1.03,.56,.24),lit),vec3(1.,.58,.28),haze);
        tex=uv;
        alpha=smoothstep(0.,.07,q)*(1.-smoothstep(.61,1.,q))*.29*(1.-haze*.94)*(1.-smoothstep(520.,860.,length(view.xyz)));
      }`,
    fragmentShader:`
      varying vec2 tex;
      varying float alpha,id;
      varying vec3 colour;
      uniform sampler2D dust;
      void main(){
        float radius=length(tex-.5);
        if(radius>.5)discard;
        float puff=texture2D(dust,.41*tex+id).g;
        float curl=texture2D(dust,tex*.53-id+puff*.18).r;
        float mask=smoothstep(.17,.83,.58*puff+.42*curl);
        gl_FragColor=vec4(colour,alpha*(1.-smoothstep(.07,.5,radius))*mask*1.92);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const storms=whirlwinds.map(()=>{
    const mesh=new T.Mesh(g,mat)
    mesh.frustumCulled=false
    scene.add(mesh)
    return mesh
  })
  const spray=new T.BufferGeometry(),points=new Float32Array(360*3),ages=new Float32Array(360).fill(1)
  spray.setAttribute('position',new T.BufferAttribute(points,3))
  spray.setAttribute('age',new T.BufferAttribute(ages,1))
  const trail=new T.Points(spray,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{dust:{value:noise}},
    vertexShader:`attribute float age;varying float a;
      void main(){
        a=age;
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp((260.+1700.*a)/max(1.,-p.z),1.,190.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`uniform sampler2D dust;varying float a;
      void main(){
        float alpha=(1.-a)*.084*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5)));
        gl_FragColor=vec4(vec3(1.3,.73,.32),alpha*texture2D(dust,gl_PointCoord*.64).g);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  trail.frustumCulled=false
  scene.add(trail)
  let cursor=0,last=0
  const tread=tracks(scene)
  return (d,dt,limited)=>{
    phase.value=limited?d.time*.33:d.time
    storms.forEach((m,i)=>{
      const q=vortex(i,d.time)
      m.visible=Math.abs(d.s-q.s)<930
      if(!m.visible)return
      m.position.set(q.x,height(q.x,q.s)-2,-q.s)
      m.scale.setScalar(q.scale)
    })
    if(d.time<last)ages.fill(1)
    tread(d,d.time<last)
    last=d.time
    for(let i=0;i<360;i++){
      ages[i]=Math.min(1,ages[i]+dt*.97)
      points[i*3+1]+=dt*(1+i%7*.36)
      points[i*3]+=dt*(i%11-5)*.62
    }
    if(d.speed>2&&dt>0){
      for(let i=0;i<Math.ceil(dt*(85+235*d.slip));i++){
        const j=cursor++%360,side=j%2?1:-1
        const x=d.x-1.6*Math.sin(d.h)+side*.83*Math.cos(d.h)
        const s=d.s-1.6*Math.cos(d.h)-side*.83*Math.sin(d.h)
        points.set([x+rnd()*.38-.19,height(x,s)+rnd()*.45,-s+rnd()*.8],j*3)
        ages[j]=rnd()*.18
      }
    }
    spray.attributes.position.needsUpdate=spray.attributes.age.needsUpdate=true
  }
}

// Twin compressed tyre grooves follow the rear axle, including during a drift.
// A finite strip per wheel limits memory use independent of driving time.
function tracks(scene){
  const capacity=160
  const pos=new T.BufferAttribute(new Float32Array(capacity*12),3).setUsage(T.DynamicDrawUsage)
  const uv=new T.BufferAttribute(new Float32Array(capacity*8),2)
  const index=[]
  for(let i=0;i<capacity;i++){
    for(let j=0;j<4;j++){
      const k=i*4+j
      uv.setXY(k,j%2,i/capacity)
      if(i&&j%2===0)index.push(k-4,k,k+1,k-4,k+1,k-3)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(index)
  geo.setAttribute('position',pos)
  geo.setAttribute('uv',uv)
  geo.setDrawRange(0,0)
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,
    vertexShader:`varying vec2 mark;
      void main(){
        mark=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 mark;
      void main(){
        float u=abs(mark.x-.5);
        float shade=(1.-smoothstep(.23,.5,u))*(1.-smoothstep(.55,1.,mark.y));
        gl_FragColor=vec4(.057,.024,.006,shade*(.33+.095*cos(43.*u)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const ribbon=new T.Mesh(geo,mat)
  ribbon.frustumCulled=false
  scene.add(ribbon)
  let count=0,x=0,s=0
  return (d,reset)=>{
    const c=Math.cos(d.h),t=Math.sin(d.h)
    const cx=d.x-t*1.49,cs=d.s-c*1.49
    const length=Math.hypot(cx-x,cs-s)
    if(reset||length>8)count=0
    if(count&&length<.21)return
    x=cx;s=cs
    pos.array.copyWithin(12,0,(capacity-1)*12)
    for(let i=0;i<4;i++){
      const off=(i<2?-.83:.83)+(i%2?.23:-.23)
      const a=x+off*c,b=s-off*t
      pos.setXYZ(i,a,height(a,b)+.037,-b)
    }
    pos.needsUpdate=true
    count=Math.min(capacity,count+1)
    geo.setDrawRange(0,(count-1)*12)
  }
}
