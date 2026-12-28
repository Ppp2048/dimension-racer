import {AdditiveBlending,BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,Mesh,NormalBlending,PlaneGeometry,ShaderMaterial,Vector3} from 'three'
import {burst,ignite,live,overlay} from './tour.js'
import {skills,trapped} from './skills.js'
import {stir} from './flocks.js'
import {trials} from './trials.js'

// Boost strips are painted onto each world's own road surface. The car's
// rendered position triggers them, so every physics model shares one rule.
const pads=[],gates=[]
const clock={value:0}
const tail=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`

/** Pick the straightest stretch in each window. Curvature is in 1/m. Pass
 *  the road height too, so a strip never throws the car off a ramp.
 *  @param {number} from
 *  @param {number} to
 *  @param {(s:number)=>number} curvature
 *  @param {{every?:number,run?:number,height?:(s:number)=>number,clear?:number}} [options] */
export function straights(from,to,curvature,{every=560,run=130,height,clear=290}={}){
  const spots=[]
  const count=Math.max(1,Math.round((to-from)/every)),size=(to-from)/count
  for(let i=0;i<count;i++){
    let best,least=Infinity
    for(let s=from+i*size+size*.12;s<from+(i+1)*size-size*.12;s+=10){
      let bend=0
      if(height&&jump(s,to,height,clear))continue
      // The boost carries the car well past the strip. Weigh the exit too.
      for(let d=-20;d<=run;d+=10)bend=Math.max(bend,Math.abs(curvature(Math.min(to,Math.max(from,s+d)))))
      if(bend<least-1e-6){least=bend;best=s}
    }
    // A strip that throws the car into a hairpin is worse than none.
    if(least<.012)spots.push(Math.round(best))
  }
  return spots
}

// The wheels leave a crest once v*v*k passes gravity. At 80 m/s that is
// a curvature of about .0015.
function jump(s,to,height,clear){
  for(let d=-10;d<=clear;d+=5){
    const x=s+d
    if(x+10>to)break
    if((2*height(x)-height(x-10)-height(x+10))/100>.0015)return true
  }
  return false
}

// Old worlds have no neon. There the strip is worn bronze let into the road:
// most of it is lit like the ground around it, with a slow glow in the grooves.
const inlay=`uniform float clock,flash,plate;uniform vec3 tint,metal,lamp;varying vec2 u;varying float far;varying vec3 at;
  float h(vec2 p){return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);}
  float soft(vec2 p){vec2 f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(p),h(p+vec2(1,0)),f.x),mix(h(p+vec2(0,1)),h(p+1.),f.x),f.y);}
  void main(){
    float side=abs(u.x-.5)*2.,w=fwidth(u.y)*4.+.025;
    float grit=soft(at.xz*9.),wear=soft(at.xz*1.3)*.6+soft(at.xz*3.7)*.4;
    float row=fract(u.y*4.+side*.55),step_=floor(u.y*4.+side*.55);
    float inside=smoothstep(.0,w,row)*(1.-smoothstep(.46,.46+w,row))*(1.-smoothstep(.74,.78,side));
    float rim=inside*(1.-smoothstep(.02,.07+w,row)+smoothstep(.39-w,.44,row)*.7);
    float rail=smoothstep(.86,.89,side)*(1.-smoothstep(.95,.98,side));
    float ends=smoothstep(0.,.10,u.y+.05*(grit-.5))*(1.-smoothstep(.90,1.,u.y+.05*(grit-.5)));
    float metalled=max(inside,rail)*smoothstep(.16,.40,wear+.25*grit);
    float beat=pow(.5+.5*sin(step_*1.25-clock*3.2),3.);
    vec3 c=metal*lamp*(.42+.75*grit*wear+.55*rim);
    float ember=max(rim,rail*.35)*(.30+.70*beat)*(.6+.4*grit);
    c=mix(lamp*.05,c,metalled)+tint*(ember*.85+inside*(.10+.16*beat)+flash*max(inside,rail)*1.6);
    float a=max(max(metalled*.92,ember*.8),plate*(.55+.45*wear)*(1.-smoothstep(.93,1.,side)))*ends;
    gl_FragColor=vec4(c,a*(1.-smoothstep(150.,300.,far)));${tail}
  }`

/** at(s,offset) returns a point on the road in scene space, in metres.
 *  Pass metal, and the colour of the light on the road, for a bronze inlay. */
export function lay(scene,at,spots,{width=3.4,length=10,layer=0,tint=0x35c8ff,plate=.68,metal=0,lamp=0xffffff}={}){
  const color=new Color(tint)
  // Two speed traps per world, each at the far end of a boost.
  for(const pick of new Set([0,spots.length>>1]))if(spots[pick]!==undefined){
    const spot=spots[pick],{s,offset=0}=typeof spot==='number'?{s:spot}:spot
    trap(scene,at,s+112,offset,layer)
  }
  for(const spot of spots){
    const {s,offset=0}=typeof spot==='number'?{s:spot}:spot
    const rows=Math.round(length/.5),cols=6
    const position=[],uv=[],index=[],spine=[]
    for(let i=0;i<=rows;i++){
      const d=s+(i/rows-.5)*length
      const mid=at(d,offset)
      spine.push(new Vector3(mid.x,mid.y,mid.z))
      for(let j=0;j<=cols;j++){
        const p=at(d,offset+(j/cols-.5)*width)
        position.push(p.x,p.y+.045,p.z)
        uv.push(j/cols,i/rows)
        if(i<rows&&j<cols){
          const a=i*(cols+1)+j,b=a+cols+1
          index.push(a,a+1,b,b,a+1,b+1)
        }
      }
    }
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(position,3))
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geometry.setIndex(index)
    const flash={value:0}
    const mesh=new Mesh(geometry,new ShaderMaterial({
      uniforms:{clock,flash,tint:{value:color},plate:{value:plate},metal:{value:new Color(metal)},lamp:{value:new Color(lamp)}},
      transparent:true,depthWrite:false,side:DoubleSide,
      polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
      vertexShader:`varying vec2 u;varying float far;varying vec3 at;
        void main(){u=uv;at=position;vec4 p=modelViewMatrix*vec4(position,1.);far=length(p.xyz);gl_Position=projectionMatrix*p;}`,
      fragmentShader:metal?inlay:`uniform float clock,flash,plate;uniform vec3 tint;varying vec2 u;varying float far;
        void main(){
          float side=abs(u.x-.5)*2.;
          float w=fwidth(u.y)*4.+.02;
          float wave=fract(u.y*4.+side*.55-clock*1.9);
          float arrow=smoothstep(.0,w,wave)*(1.-smoothstep(.42,.42+w,wave))*(1.-smoothstep(.72,.8,side));
          float rail=smoothstep(.86,.9,side)*(1.-smoothstep(.95,1.,side));
          float ends=smoothstep(0.,.06,u.y)*(1.-smoothstep(.94,1.,u.y));
          float lit=max(arrow*(.55+.45*u.y),rail*.8);
          vec3 c=mix(vec3(.008,.014,.026),tint*(1.5+2.6*flash)+vec3(.22+flash),lit);
          float a=mix(plate,.98,lit)*ends*(1.-smoothstep(150.,300.,far));
          gl_FragColor=vec4(c,a);${tail}
        }`
    }))
    mesh.name='Boost strip'
    mesh.renderOrder=3
    mesh.layers.set(layer)
    mesh.castShadow=mesh.receiveShadow=false
    scene.add(mesh)

    // Low light curtains make the lane readable over a crest or in haze.
    const wall=[],coords=[],faces=[]
    for(const k of [-1,1])for(let i=0;i<=rows;i++){
      const p=at(s+(i/rows-.5)*length,offset+k*width*.5)
      const n=wall.length/3
      wall.push(p.x,p.y+.03,p.z,p.x,p.y+1.25,p.z)
      coords.push(i/rows,0,i/rows,1)
      if(i<rows)faces.push(n,n+1,n+2,n+2,n+1,n+3)
    }
    const curtain=new BufferGeometry()
    curtain.setAttribute('position',new Float32BufferAttribute(wall,3))
    curtain.setAttribute('uv',new Float32BufferAttribute(coords,2))
    curtain.setIndex(faces)
    const glow=new Mesh(curtain,new ShaderMaterial({
      uniforms:{clock,flash,tint:{value:color},hush:{value:metal?.16:1}},
      transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
      vertexShader:mesh.material.vertexShader,
      fragmentShader:`uniform float clock,flash,hush;uniform vec3 tint;varying vec2 u;varying float far;
        void main(){
          float beat=.72+.28*sin(u.x*9.-clock*7.);
          float a=pow(clamp(1.-u.y,0.,1.),2.6)*beat*smoothstep(0.,.12,u.x)*(1.-smoothstep(.88,1.,u.x));
          gl_FragColor=vec4(tint*a*(.5*hush+1.7*flash*max(hush,.5))*(1.-smoothstep(150.,300.,far)),1.);${tail}
        }`
    }))
    glow.layers.set(layer)
    glow.renderOrder=4
    scene.add(glow)
    pads.push({spine,center:spine[spine.length>>1],reach:width*.5+.85,length,flash,armed:true})
  }
}

const telling=new URLSearchParams(globalThis.location?.search).has('story')
// A line of light across the lane between two slim beams. Nothing to hit.
function trap(scene,at,s,offset,layer){
  const flash={value:0},half=offset?2.1:4.2
  const p=[],uv=[]
  const quad=(a,b,c,d,v)=>{
    for(const q of [a,b,c,b,d,c])p.push(q.x,q.y,q.z)
    uv.push(0,v,1,v,0,v+1,1,v,1,v+1,0,v+1)
  }
  const on=(d,x,up)=>{const q=at(d,x);return {x:q.x,y:q.y+up,z:q.z}}
  const n=8
  for(let i=0;i<n;i++){
    const a=offset-half+i*2*half/n,b=a+2*half/n
    quad(on(s-.45,a,.05),on(s-.45,b,.05),on(s+.45,a,.05),on(s+.45,b,.05),0)
  }
  for(const side of [-1,1]){
    const x=offset+side*(half+.15)
    quad(on(s,x-.07,0),on(s,x+.07,0),on(s,x-.07,3.4),on(s,x+.07,3.4),2)
  }
  const shape=new BufferGeometry()
  shape.setAttribute('position',new Float32BufferAttribute(p,3))
  shape.setAttribute('uv',new Float32BufferAttribute(uv,2))
  const mesh=new Mesh(shape,new ShaderMaterial({
    uniforms:{clock,flash},transparent:true,depthWrite:false,side:DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,
    vertexShader:'varying vec2 u;varying float far;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);far=length(p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:`uniform float clock,flash;varying vec2 u;varying float far;
      void main(){
        bool post=u.y>1.5;float y=post?u.y-2.:u.y;
        float a=post?pow(1.-y,1.4):smoothstep(0.,.18,y)*(1.-smoothstep(.82,1.,y));
        vec3 c=mix(vec3(1.,.74,.2),vec3(1.),flash)*(post?1.7:1.25+.25*sin(clock*5.))*(1.+2.*flash);
        gl_FragColor=vec4(c,a*(post?.85:.8)*(1.-smoothstep(160.,300.,far)));${tail}
      }`
  }))
  mesh.name='Speed trap'
  mesh.visible=!telling // these belong to free drive
  mesh.layers.set(layer)
  mesh.renderOrder=3
  mesh.frustumCulled=false
  scene.add(mesh)
  const mid=at(s,offset),next=at(s+1,offset)
  gates.push({index:gates.length,center:new Vector3(mid.x,mid.y,mid.z),half:half+1.6,flash,side:0,
    along:new Vector3(next.x-mid.x,0,next.z-mid.z).normalize()})
}

// Twin jets behind the bumper. Metres in the car's frame, nose towards -Z.
const nozzles={zonda:[.1,.52,2.34],porsche:[.52,.3,2.24],gt:[.36,.34,2.26],car:[.36,.34,2.26],
 carbon:[.16,.42,2.38],aventador:[.14,.4,2.42],daytona:[.34,.38,2.42],amg:[.42,.3,2.4],
 fastback:[.52,.26,2.46],nocturne:[.16,.42,2.44],hybrid:[.4,.42,2.34]}
function jets(root,model,ink){
  const [x,y,z]=nozzles[model]||[.34,.36,2.36]
  const group=new Group(),power={value:0}
  const blending=ink?NormalBlending:AdditiveBlending
  const plume=new ShaderMaterial({
    uniforms:{clock,power},transparent:true,depthWrite:false,side:DoubleSide,blending,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float clock,power;varying vec2 u;
      float n(vec2 p){return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);}
      float soft(vec2 p){vec2 f=fract(p);f*=f*(3.-2.*f);return mix(mix(n(p),n(p+vec2(1,0)),f.x),mix(n(p+vec2(0,1)),n(p+1.),f.x),f.y);}
      void main(){
        float d=1.-u.y,reach=max(.001,power);
        float ragged=soft(vec2(u.x*5.,d*7.-clock*19.));
        float t=d/reach;
        float half_=mix(.3,.05,smoothstep(0.,1.,t))*(.78+.44*ragged);
        float x=abs(u.x-.5)/half_;
        float body=exp(-x*x*2.1)*(1.-smoothstep(.5+.3*ragged,1.,t));
        float core=exp(-x*x*11.)*(1.-smoothstep(.1,.62,t));
        float cells=.62+.38*pow(abs(cos(d*15.)),3.);
        vec3 c=mix(vec3(.14,.34,1.),vec3(.58,.16,.95),smoothstep(.25,.95,t))*body*1.5;
        c+=vec3(.78,.93,1.)*core*cells*2.3;
        ${ink?`// Light cannot add to white paper. Lay down washes of ink instead.
        c=mix(vec3(.02,.06,.5),vec3(.95,.1,.02),smoothstep(.1,.8,t));
        gl_FragColor=vec4(c,min(1.,body*1.7)*smoothstep(0.,.12,power));`:'gl_FragColor=vec4(c*smoothstep(0.,.12,power),1.);'}${tail}
      }`
  })
  const sheet=new PlaneGeometry(.62,2.3)
  sheet.rotateX(-Math.PI/2)
  sheet.translate(0,0,1.15)
  sheet.setAttribute('uv',new Float32BufferAttribute([0,1,1,1,0,0,1,0],2))
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const m=new Mesh(sheet,plume)
    m.position.set(side*x,y,z)
    m.rotation.z=i*Math.PI/3+Math.PI/6
    group.add(m)
  }
  const wash=new Mesh(new PlaneGeometry(4.6,7.4),new ShaderMaterial({
    uniforms:{clock,power},transparent:true,depthWrite:false,blending,
    vertexShader:plume.vertexShader,
    fragmentShader:`uniform float clock,power;varying vec2 u;
      void main(){float r=length((u-.5)*2.);float a=pow(max(0.,1.-r),2.2)*power*(.86+.14*sin(clock*61.));
        gl_FragColor=${ink?'vec4(.03,.1,.6,a*.34)':'vec4(vec3(.13,.3,.95)*a*.85,1.)'};${tail}}`
  }))
  wash.rotation.x=-Math.PI/2
  wash.position.set(0,.05,z+1.5)
  group.add(wash)
  // Match the shell's layers so mirrors and probes treat both alike.
  let mask=1
  root.traverse(o=>{if(o.isMesh)mask=o.layers.mask})
  group.traverse(o=>{o.layers.mask=mask;o.frustumCulled=false;o.renderOrder=6;o.castShadow=false})
  root.add(group)
  // An unlit flame adds nothing, yet costs a drawing step per sheet in every
  // pass. Draw it a few times first, so that its shader is ready.
  let drawn=0
  return level=>{power.value=level;group.visible=level>.001||drawn++<4}
}

/** Called once per rendered frame for the local car only. */
export function follower(root,model,world){
  const here=new Vector3(),old=new Vector3(),nose=new Vector3(),path=new Vector3()
  const course=world==='sand'?'desert':world
  let fired=false,moving=false
  let flame,level=0
  return (speed,dt)=>{
    clock.value=(clock.value+dt)%1000
    flame??=jets(root,model,world==='paper')
    root.getWorldPosition(here)
    stir(here,dt)
    path.subVectors(here,old);old.copy(here)
    const jumped=!moving||path.length()>25;moving=true
    fired=false
    for(const pad of pads){
      pad.flash.value*=Math.exp(-dt*2.4)
      const gap=here.distanceTo(pad.center)
      if(gap>pad.length+12){pad.armed=true;continue}
      if(!pad.armed||speed<3)continue
      if(pad.spine.some(p=>Math.hypot(p.x-here.x,p.z-here.z)<pad.reach&&Math.abs(p.y-here.y)<2.4)&&ignite()){
        pad.armed=false;fired=true
        pad.flash.value=1
        dispatchEvent(new CustomEvent('sp-whoosh',{detail:1}))
      }
    }
    for(const gate of gates){
      gate.flash.value*=Math.exp(-dt*2.6)
      const x=here.x-gate.center.x,z=here.z-gate.center.z,near=Math.hypot(x,z)<30&&Math.abs(here.y-gate.center.y)<4
      const side=near?Math.sign(x*gate.along.x+z*gate.along.z):0
      const across=Math.abs(x*gate.along.z-z*gate.along.x)
      if(gate.side<0&&side>=0&&near&&!jumped&&across<gate.half&&speed>8&&live()){
        gate.flash.value=1
        trapped(course,gate.index,speed)
      }
      gate.side=side
    }
    nose.set(0,0,-1).transformDirection(root.matrixWorld)
    const across=nose.x*path.z-nose.z*path.x,along=nose.x*path.x+nose.z*path.z
    const angle=along>.02?Math.atan2(across,along):0
    if(live()&&!jumped&&dt>0)skills(speed,angle,dt,{fired})
    trials(course,here,path.length(),speed,angle,dt,jumped)
    const target=burst()
    level+=(target-level)*(1-Math.exp(-dt*(target>level?16:6)))
    flame(level<.004?0:level)
    overlay(level,dt)
  }
}
export const stripCount=()=>pads.length
export const trapCount=()=>gates.length
