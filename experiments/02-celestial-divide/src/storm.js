import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {frame,LENGTH} from './course.js'
import {ramp,HIT,RELEASE,END} from './finale.js'
import {createZeus} from './zeus.js'

const V=(...args)=>new T.Vector3(...args)
const blue=new T.Color(.24,1.8,6.5),white=new T.Color(4,9,14)
const plasma=tint=>new T.MeshBasicMaterial({color:tint,fog:false})
function lance(){
  // The three blades sweep out before turning back towards a common point.
  // Keeping negative space between them matters at the very start of the cast.
  const fork=new T.Group(),bolts=[],cores=[]
  function tine(points,r,material){
    const path=new T.CatmullRomCurve3(points.map(([x,y])=>V(x,y,0)))
    material.push(new T.TubeGeometry(path,26,r,7,false))
  }
  tine([[0,-.47],[0,.07],[0,.46]],.012,bolts)
  for(const side of [-1,1]){
    tine([[0,.065],[side*.13,.142],[side*.157,.29],[side*.151,.376]],.013,bolts)
    tine([[0,.065],[side*.13,.142],[side*.157,.29],[side*.151,.376]],.005,cores)
  }
  tine([[0,-.45],[0,.46]],.005,cores)
  for(const i of [-1,0,1]){
    const tip=new T.OctahedronGeometry(.097,0).scale(.29,1,.28).translate(.15*i,i?.373:.47,0)
    bolts.push(tip)
  }
  const metal=new T.Mesh(mergeGeometries(bolts.map(g=>g.index?g.toNonIndexed():g)),plasma(blue))
  const heart=new T.Mesh(mergeGeometries(cores),plasma(white))
  heart.position.z=.01
  fork.add(metal,heart)
  return fork
}

// A single dynamic mesh for forked leaders and the three ion trails.
// Its ribbons keep a visible width in the forward view at racing speed.
function arcs(group){
  const geo=new T.BufferGeometry(),array=new Float32Array(1800*18)
  const position=new T.BufferAttribute(array,3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',position)
  const mesh=new T.Mesh(geo,plasma(new T.Color(.95,3,8)))
  mesh.material.side=T.DoubleSide
  mesh.frustumCulled=false
  group.add(mesh)
  let n=0
  function streak(a,b,r,seed,wobble){
    let x=a.x,y=a.y,z=a.z
    const dx=b.x-x,dy=b.y-y,dz=b.z-z
    const width=r/Math.max(.001,Math.hypot(dx,dy))
    const u=dy*width,v=-dx*width
    for(let i=1;i<=24;i++){
      const f=i/24,ripple=Math.sin(f*Math.PI)*wobble
      const X=a.x+dx*f+ripple*(Math.sin(i*53+seed)+.41*Math.sin(i*.82-seed))
      const Y=a.y+dy*f+ripple*(Math.cos(i*18.31-seed)+.53*Math.sin(i*.46+seed))
      const Z=a.z+dz*f
      array.set([x-u,y-v,z,x+u,y+v,z,X-u,Y-v,Z,X-u,Y-v,Z,x+u,y+v,z,X+u,Y+v,Z],n)
      n+=18
      x=X;y=Y;z=Z
    }
  }
  return {streak,flush(){
    position.needsUpdate=true
    geo.setDrawRange(0,n/3)
    n=0
  }}
}

function shrapnel(group){
  const shock=new T.Mesh(new T.RingGeometry(.958,1,96),
    new T.MeshBasicMaterial({color:blue,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
  const chips=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({roughness:.39,metalness:.61}),136)
  chips.frustumCulled=false
  const item=new T.Object3D()
  for(let i=0;i<chips.count;i++)chips.setColorAt(i,i%4?new T.Color(.24,.17,.11):blue)
  group.add(shock,chips)
  return (p,t,limited)=>{
    shock.visible=chips.visible=t>=0&&t<1&&!limited
    if(!shock.visible)return
    shock.position.copy(p)
    shock.scale.setScalar(1+32*t)
    shock.rotation.set(-1.08+t*.8,0,.16)
    shock.material.opacity=.72*(1-ramp(t,0,.39))
    for(let i=0;i<chips.count;i++){
      const a=i*2.39996,velocity=5+(i*13.9)%22
      item.position.copy(p)
      item.position.x+=Math.cos(a)*velocity*t
      item.position.y+=t*(6+9*Math.sin(i*373.5)-15*t)
      item.position.z+=Math.sin(a)*velocity*t
      item.rotation.set(a+5*t,8*t+i,i*t)
      item.scale.set(.045,.025,.09+(i%8)*.034).multiplyScalar(1-ramp(t,.52,1))
      item.updateMatrix()
      chips.setMatrixAt(i,item.matrix)
    }
    chips.instanceMatrix.needsUpdate=true
  }
}

export async function stageFinale(scene){
  const group=new T.Group(),god=await createZeus()
  const gate=frame(LENGTH)
  const fork=lance(),sparks=arcs(group),burst=shrapnel(group)
  const light=new T.PointLight(0x85cdff,0,47)
  light.name='LGT_Strike_Arc'
  // An opaque core behind the existing glass and gold ring separates the
  // two skies. Atmosphere streams inward along the edge of the aperture.
  const core=new T.Mesh(new T.CircleGeometry(15.92,96),new T.ShaderMaterial({
    uniforms:{clock:{value:0}},vertexShader:`
    varying vec2 disk;
    void main(){
      disk=uv*2.-1.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,fragmentShader:`
    varying vec2 disk;
    uniform float clock;
    void main(){
      float r=length(disk),angle=atan(disk.y,disk.x);
      float phase=angle+clock*.77+log(.015+r)*2.;
      float dust=.5+.5*sin(phase*5.+.87*sin(phase*7.+clock)+r*28.);
      float threads=.62+.38*cos(phase*8.+r*166.);
      vec3 c=mix(vec3(.018,.009,.034),vec3(.18,.066,.061),pow(r,2.));
      c+=vec3(.15,.39,.95)*pow(r,4.)*threads*(.4+1.8*dust);
      c+=vec3(1.9,.44,.12)*exp(-abs(disk.y+.18*disk.x)*25.)*smoothstep(.36,.78,r);
      gl_FragColor=vec4(c,1.);
    }`
  }))
  core.position.set(gate.x,gate.y+4.4,gate.z-.29)
  group.add(god.root,fork,core)
  group.visible=false
  scene.add(group,light)
  god.root.position.set(gate.x+40,gate.y-41,gate.z-193)
  god.root.scale.multiplyScalar(193)
  god.root.rotation.y=-.12
  const release=V(),hit=V(),palm=V()
  god.pose(1,.61)
  god.hand.getWorldPosition(release)
  function missile(t){
    const u=T.MathUtils.clamp((t-RELEASE)/(HIT-RELEASE),0,1)
    const p=release.clone().lerp(hit,u)
    p.y-=Math.sin(u*Math.PI)*16
    p.x-=Math.sin(u*Math.PI)*12
    return p
  }
  return (d,options,camera,target,car,sun,fill)=>{
    const limited=options.limited
    group.visible=!!d.finale&&options.mode==='play'
    light.intensity=0
    sun.intensity=3.85
    fill.intensity=.56
    if(!group.visible)return 0
    const {time:t}=d.finale
    core.material.uniforms.clock.value=t
    const reveal=ramp(t,0,1.82),hold=reveal*(1-ramp(t,HIT-.45,END))
    const wind=ramp(t,1.91,3.74)
    const cast=t<=RELEASE?.61*ramp(t,3.78,RELEASE):.61+.39*ramp(t,RELEASE,4.81)
    const flight=ramp(t,RELEASE,HIT)
    const age=t-HIT
    const trail=1-ramp(t,RELEASE,HIT+.14)
    const after=ramp(t,HIT,END)
    const burn=age<0?0:Math.exp(-age*9.8)
    // The figure rises out of the lower cloud layer during the dolly.
    god.root.position.y=gate.y-41-167*(1-reveal)
    god.pose(wind,cast)
    god.hand.getWorldPosition(palm)
    const strikeDistance=d.finale.s+HIT*14+(d.finale.speed-14)*.62
    const road=frame(strikeDistance)
    hit.set(road.x,road.y+1.27,road.z)
    const z=limited?12.1:14.2
    const back=z+1.5*flight-(limited?3:7)*after
    const chase=frame(d.s-back)
    const lift=limited?0:Math.sin(after*Math.PI)
    car.position.y+=lift*1.65
    car.rotation.x+=lift*.19
    car.rotation.z-=lift*.088
    const shot=V(chase.x-1.93*hold,chase.y+3.05+hold*2.51+lift*1.8,chase.z)
    const focus=V(car.position.x+hold*1.52,shot.y+hold*4.3-2.5-1.26*after,car.position.z-18)
    // Pull a bonnet camera up over the windscreen before crossing the roof.
    const onBonnet=camera.position.z<car.position.z
    camera.position.lerp(shot,reveal)
    if(onBonnet)camera.position.y+=1.1*Math.sin(reveal*Math.PI)
    target.lerp(focus,reveal)
    camera.fov=T.MathUtils.lerp(camera.fov,limited?63:67+after*7,reveal)
    if(!limited){
      camera.position.y+=Math.sin(age*69)*burn*.25
      camera.position.x+=Math.sin(age*53)*burn*.17
    }
    sun.intensity=3.85-2.76*hold
    fill.intensity=.56+.57*hold
    fork.visible=t>.48&&age<0
    const u=T.MathUtils.clamp((t-RELEASE)/(HIT-RELEASE),0,1)
    const length=(74-52*u**3)*ramp(t,.48,1.47)
    fork.scale.setScalar(length)
    fork.position.copy(t<=RELEASE?palm:missile(t))
    fork.rotation.set(.08+1.01*flight,0,.51+.84*wind+.35*cast+1.36*flight,'ZXY')
    light.position.copy(fork.position)
    light.position.y+=1.5
    light.intensity=limited?0:490*flight*trail+416*burn
    burst(hit,age,limited)
    if(fork.visible){
      const spin=limited?1:Math.floor(t*14)
      const anchor=fork.localToWorld(V(0,.075,.014))
      for(let i=-1;i<=1;i++){
        const tip=fork.localToWorld(V(.15*i,i?.43:.55,.01))
        sparks.streak(anchor,tip,length*.00165,spin+i,length*.023)
        if(t>RELEASE){
          const previous=missile(Math.max(RELEASE,t-.61))
          previous.x+=i*7
          sparks.streak(tip,previous,.09,spin+i,1.42*(1-flight*.7))
        }
        if(wind>.01&&t<=RELEASE){
          const sky=tip.clone().add(V((i*91-42)*wind,130*wind,-69*wind))
          sparks.streak(tip,sky,.39*wind,spin+i,8*wind)
          sparks.streak(sky.lerp(tip,.59),tip.clone().add(V((i*137+11)*wind,54*wind,-43)),.115*wind,spin-i,5*wind)
        }
      }
    }
    sparks.flush()
    return limited?0:burn*1.15
  }
}
