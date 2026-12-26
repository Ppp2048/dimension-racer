import {AdditiveBlending,BufferGeometry,Color,DoubleSide,Float32BufferAttribute,InstancedBufferAttribute,InstancedMesh,Matrix4,Points,ShaderMaterial,UniformsLib,UniformsUtils,Vector3} from 'three'

// Wildlife that notices the car. Each flock is one draw call, posed on the GPU.
const flocks=[],swarms=[]
const clock={value:0}
const tail=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>`

// Nose towards -Z, metres. The second value set marks wing tips and tail.
function bird(){
  const p=[],w=[]
  const tri=(...v)=>{for(const [x,y,z,t] of v){p.push(x,y,z);w.push(t)}}
  const nose=[0,.02,-.62,.2],top=[0,.12,-.1,0],low=[0,-.09,-.06,0],back=[0,.03,.42,0]
  for(const k of [-1,1]){
    const waist=[k*.1,.02,-.05,0]
    tri(nose,top,waist);tri(nose,waist,low);tri(top,back,waist);tri(waist,back,low)
    const elbow=[k*.52,.05,-.2,0],hinge=[k*.46,.02,.16,.15],tip=[k*1.12,.03,.1,1]
    tri([k*.07,.04,-.2,0],elbow,hinge);tri([k*.07,.04,-.2,0],hinge,[k*.07,.03,.16,0])
    tri(elbow,tip,hinge)
    tri(back,[k*.2,.03,.78,.8],[0,.05,.66,.5])
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('mark',new Float32BufferAttribute(w,1))
  return g
}

/** spots: [s, offset, height]. at(s,offset) returns a road point in metres. */
export function flock(scene,at,spots,{count=22,size=1.5,body=0xf4efe4,tip=0xd9a441,sun=[-.5,.6,-.6],flap=9,spread=9}={}){
  const shape=bird()
  spots.forEach(([s,offset,height],n)=>{
    const p=at(s,offset),a=at(s-4,0),b=at(s+4,0)
    const geometry=shape.clone()
    geometry.setAttribute('seed',new InstancedBufferAttribute(new Float32Array(
      Array.from({length:count*4},(_,i)=>{const x=Math.sin((i+1)*127.1+n*31.7)*43758.5453;return x-Math.floor(x)})),4))
    const uniforms=UniformsUtils.merge([UniformsLib.fog,{
      since:{value:0},origin:{value:new Vector3(p.x,p.y+height,p.z)},
      ahead:{value:new Vector3(b.x-a.x,0,b.z-a.z).normalize()},
      cross:{value:-Math.sign(offset)},body:{value:new Color(body)},tip:{value:new Color(tip)},
      sun:{value:new Vector3(...sun).normalize()},size:{value:size},flap:{value:flap},spread:{value:spread}
    }])
    uniforms.clock=clock
    const mesh=new InstancedMesh(geometry,new ShaderMaterial({
      uniforms,side:DoubleSide,fog:true,
      vertexShader:`
        #include <fog_pars_vertex>
        attribute vec4 seed;attribute float mark;
        uniform float clock,since,cross,size,flap,spread;uniform vec3 origin,ahead;
        varying float tint;varying vec3 spot;
        void main(){
          // Each bird takes off a moment after its neighbour.
          float t=max(0.,since-seed.w*.7),go=smoothstep(0.,1.1,t);
          float turn=seed.x*6.2832+clock*(.24+.16*seed.y);
          float r=spread*(.3+.7*seed.z)*(1.+t*.1);
          vec3 right=vec3(-ahead.z,0.,ahead.x);
          vec3 place=origin+vec3(cos(turn)*r,seed.y*spread*.5+.4*sin(clock*1.3+seed.x*9.),sin(turn)*r);
          place+=ahead*(t*(17.+9.*seed.z)+t*t*1.1);
          place+=right*cross*smoothstep(0.,3.4,t)*(16.+18.*seed.x);
          place.y+=go*(2.+4.*seed.y)+t*(2.+2.2*seed.z);
          vec3 glide=normalize(vec3(-sin(turn),.02,cos(turn)));
          vec3 dir=normalize(mix(glide,normalize(ahead+right*cross*.45*(1.-smoothstep(1.6,3.8,t))+vec3(0.,.2,0.)),go));
          vec3 side=normalize(cross_(dir));
          vec3 up=normalize(vec3(dir.y*side.z-dir.z*side.y,dir.z*side.x-dir.x*side.z,dir.x*side.y-dir.y*side.x));
          // Circle on still wings, then beat hard on take-off.
          float rate=mix(flap*.45,flap*1.7,go*(1.-.4*smoothstep(2.,5.,t)));
          float beat=sin(clock*rate+seed.x*40.)*mix(.24,.56,go);
          vec3 q=position;
          q.y+=abs(q.x)*beat+max(0.,abs(q.x)-.5)*beat*.7;
          q.x*=1.-.16*abs(beat);
          float grow=size*(.8+.4*seed.z)*(1.-smoothstep(7.,9.,t));
          vec3 world=place+(side*q.x+up*q.y-dir*q.z)*grow;
          tint=mark;spot=world;
          vec4 mvPosition=viewMatrix*modelMatrix*vec4(world,1.);
          gl_Position=projectionMatrix*mvPosition;
          #include <fog_vertex>
        }`.replace('void main(){','vec3 cross_(vec3 d){return vec3(-d.z,0.,d.x);}\n        void main(){'),
      fragmentShader:`
        #include <fog_pars_fragment>
        uniform vec3 body,tip,sun;varying float tint;varying vec3 spot;
        void main(){
          vec3 n=normalize(cross(dFdx(spot),dFdy(spot)));
          if(dot(n,cameraPosition-spot)<0.)n=-n;
          float lit=.5+.22*n.y+.75*max(0.,dot(n,sun))+.25*max(0.,dot(-n,sun));
          gl_FragColor=vec4(mix(body,tip,smoothstep(.3,.9,tint))*lit,1.);${tail}
        }`
    }),count)
    for(let i=0;i<count;i++)mesh.setMatrixAt(i,new Matrix4())
    mesh.name='Flock'
    mesh.frustumCulled=false
    mesh.castShadow=false
    mesh.visible=false
    scene.add(mesh)
    flocks.push({mesh,since:uniforms.since,origin:uniforms.origin.value,ahead:uniforms.ahead.value})
  })
}

/** Fireflies along both verges. They scatter from the car and glow brighter. */
export function fireflies(scene,at,from,to,{count=1900,tint=0xd8ff6a}={}){
  const position=[],seed=[]
  const rnd=i=>{const x=Math.sin(i*91.7+3.1)*43758.5453;return x-Math.floor(x)}
  for(let i=0;i<count;i++){
    const p=at(from+(to-from)*rnd(i*4),(rnd(i*4+1)<.5?-1:1)*(4.8+7*rnd(i*4+2)))
    position.push(p.x,p.y+.5+2.6*rnd(i*4+3),p.z)
    seed.push(rnd(i+9000))
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(position,3))
  g.setAttribute('seed',new Float32BufferAttribute(seed,1))
  const car={value:new Vector3()}
  const points=new Points(g,new ShaderMaterial({
    uniforms:{clock,car,tint:{value:new Color(tint)}},
    transparent:true,depthWrite:false,blending:AdditiveBlending,
    vertexShader:`attribute float seed;uniform float clock;uniform vec3 car;varying float glow;
      void main(){
        vec3 p=position;
        p+=vec3(sin(clock*.7+seed*50.),.6*sin(clock*.9+seed*80.),cos(clock*.6+seed*30.))*.7;
        vec3 away=p-car;float near=exp(-dot(away,away)*.012);
        p+=normalize(away+vec3(0.,.8,0.))*near*3.4;
        vec4 v=viewMatrix*modelMatrix*vec4(p,1.);
        float blink=pow(.5+.5*sin(clock*(1.1+seed)+seed*90.),3.);
        glow=(.12+.88*blink+1.6*near)*(1.-smoothstep(60.,110.,-v.z));
        gl_Position=projectionMatrix*v;
        gl_PointSize=glow<.01?0.:clamp(270./max(1.,-v.z),2.,24.);
      }`,
    fragmentShader:`uniform vec3 tint;varying float glow;
      void main(){float r=length(gl_PointCoord-.5)*2.;
        float a=exp(-r*r*7.)*1.7+exp(-r*r*30.)*2.;
        if(r>1.||glow<.01)discard;
        gl_FragColor=vec4(tint*a*glow,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  points.name='Fireflies'
  points.frustumCulled=false
  points.renderOrder=5
  scene.add(points)
  swarms.push(car.value)
}

const to=new Vector3()
export function stir(car,dt){
  clock.value=(clock.value+dt)%3600
  for(const spot of swarms)spot.copy(car)
  for(const {mesh,since,origin,ahead} of flocks){
    to.subVectors(origin,car)
    const gap=to.dot(ahead),range=Math.hypot(to.x,to.z)
    // Ready the flock again once the car is well short of it.
    if(gap>150)since.value=0
    if(since.value>0||(gap<105&&gap>-20&&range<140))since.value+=dt
    mesh.visible=range<460&&since.value<9.6
  }
}
