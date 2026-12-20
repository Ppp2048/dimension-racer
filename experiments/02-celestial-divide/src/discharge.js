import * as T from 'three'
import {ramp} from './finale.js'

const V=(...args)=>new T.Vector3(...args)
const {cos,sin,exp,PI}=Math
const hash=i=>T.MathUtils.euclideanModulo(Math.sin(i*712.719+45.02)*35923.4971,1)

// One streaming ribbon draw handles leaders, streamers, return stroke and sparks.
// Width, emission, age and colour travel independently down each branch. Project
// the tangent before expanding, including when a streamer aims along the camera.
function channels(group){
  const max=6500
  const g=new T.BufferGeometry()
  const data=new T.InterleavedBuffer(new Float32Array(max*2*9),9).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0))
  g.setAttribute('along',new T.InterleavedBufferAttribute(data,3,3))
  g.setAttribute('arc',new T.InterleavedBufferAttribute(data,3,6))
  const index=new T.BufferAttribute(new Uint16Array(max*6),1).setUsage(T.DynamicDrawUsage)
  g.setIndex(index)
  const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec3 along,arc;
      varying vec3 energy;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        vec3 d=mat3(modelViewMatrix)*along;
        vec2 tangent=d.xy*p.z-p.xy*d.z;
        vec2 normal=vec2(tangent.y,-tangent.x)/max(.00001,length(tangent));
        float width=max(abs(arc.x),-p.z*.0038);
        energy=vec3(sign(arc.x),arc.y*abs(arc.x)/width,arc.z);
        p.xy+=normal*width*energy.x;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 energy;
      void main(){
        float r=abs(energy.x);
        float d=max(fwidth(r),.001);
        float core=1.-smoothstep(.061-d*.45,.138+d*.45,r);
        float falloff=exp(-5.4*r)*(1.-r*r);
        vec3 tint=mix(vec3(.076,.31,1.),vec3(1.,.28,.043),energy.z);
        vec3 c=core*mix(vec3(.88,.97,1.),vec3(1.,.55,.2),energy.z)+tint*falloff*1.55;
        gl_FragColor=vec4(c*energy.y,1.);
      }`
  })
  const mesh=new T.Mesh(g,mat)
  mesh.name='FX_Leaders'
  mesh.frustumCulled=false
  mesh.renderOrder=4
  group.add(mesh)
  let count=0,n=0
  function point(p,a,b,w,light,heat,first){
    if(count>=max)return
    for(let sign=-1;sign<=1;sign+=2){
      const i=count*18+(sign>0?9:0),v=data.array
      v[i]=p.x;v[i+1]=p.y;v[i+2]=p.z
      v[i+3]=b.x-a.x;v[i+4]=b.y-a.y;v[i+5]=b.z-a.z
      v[i+6]=w*sign;v[i+7]=light;v[i+8]=heat
    }
    if(!first){
      const j=count*2
      index.array[n++]=j-2;index.array[n++]=j-1;index.array[n++]=j
      index.array[n++]=j;index.array[n++]=j-1;index.array[n++]=j+1
    }
    count++
  }
  // Multiple scales of displacement keep large bends coherent while narrow
  // connecting branches crawl. Reuse pool storage across all strokes.
  const paths=Array.from({length:3},()=>Array.from({length:65},()=>V()))
  function bolt(a,b,width,power,key,noise,depth=0,phase=0,fade=0){
    if(power<.018||width<.001)return
    const path=paths[depth],segments=16<<depth
    path[0].copy(a);path[segments].copy(b)
    for(let half=segments/2;half>=1;half/=2){
      const amount=noise*(half*2/segments)**.81
      for(let k=half;k<segments;k+=half*2){
        const p=path[k].lerpVectors(path[k-half],path[k+half],.5)
        const j=key+k*9
        p.x+=amount*(hash(j)-.5+.19*sin(phase+j))
        p.y+=amount*(hash(j+1)-.5+.15*cos(phase+j))
        p.z+=amount*(hash(j+2)-.5)*.53
      }
    }
    for(let i=0;i<=segments;i++){
      const f=i/segments
      const w=width*(.71+.45*hash(i+key+54))*(1-f*.55*fade)
      point(path[i],path[Math.max(i-1,0)],path[Math.min(i+1,segments)],w,power*(1-f*fade),0,i===0)
      if(depth&&i>2&&i<segments-3&&hash(key+i*31)>.91){
        const tip=path[i+3].clone().addScaledVector(V(hash(i+key)-.5,hash(i+key+1)-.36,.02),noise*1.16)
        bolt(path[i],tip,width*.46,power*.55,key+41*i,noise*.26,depth-1,phase,1)
      }
    }
  }
  function spark(a,b,w,power,heat){
    point(a,a,b,w,power,heat,true)
    point(b,a,b,w*.28,power*.03,heat,false)
  }
  function flush(){
    g.setDrawRange(0,n)
    mesh.visible=n>0
    if(n){
      data.clearUpdateRanges();data.addUpdateRange(0,count*18)
      index.clearUpdateRanges();index.addUpdateRange(0,n)
      data.needsUpdate=index.needsUpdate=true
    }
    n=count=0
  }
  return {bolt,spark,flush}
}

// A compressed dust front sweeps across the stone. Shards and sparks are
// integrated analytically, so replays and jumps to a cut remain deterministic.
function impact(group,lines){
  const dust=new T.Mesh(new T.PlaneGeometry(2,2,1,1).rotateX(-PI/2),new T.ShaderMaterial({
    uniforms:{time:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
    blending:T.AdditiveBlending,forceSinglePass:true,
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform float time;
      float hash(vec2 p){return fract(sin(dot(p,vec2(17.29,51.7)))*41127.7);}
      float noise(vec2 p){
        vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),
                   mix(hash(b+vec2(0,1)),hash(b+vec2(1)),f.x),f.y);
      }
      void main(){
        float n=noise(coord*8.)+.54*noise(coord*26.)+.28*noise(coord*71.);
        float r=length(coord)+.057*n;
        float g=exp(-8.*abs(r-.7))*n*.7+exp(-61.*abs(r-.82))*.73;
        gl_FragColor=vec4(g*vec3(.41,.72,1.46),1.-smoothstep(.012,.54,time));
      }`
  }))
  const chips=new T.InstancedMesh(new T.TetrahedronGeometry(1),new T.MeshStandardMaterial({
    color:0x957f64,roughness:.75,metalness:.15}),88)
  chips.frustumCulled=false
  dust.name='FX_PressureFront'
  chips.name='FX_Spall'
  group.add(dust,chips)
  const item=new T.Object3D(),head=V(),tail=V()
  const particles=Array.from({length:252},(_,i)=>{
    const a=i*2.39996,velocity=(6+hash(i)*19)*(i<chips.count?.85:1.81)
    return V(cos(a)*velocity,2+hash(i+1)*15,sin(a)*velocity)
  })
  return (p,t,limited)=>{
    dust.visible=chips.visible=t>=0&&t<.81&&!limited
    if(!dust.visible)return
    dust.position.copy(p)
    dust.position.y-=1.09
    dust.material.uniforms.time.value=t
    dust.scale.setScalar(1+44*t)
    if(t<.29)for(let i=0;i<7;i++){
      const a=i*2.39996,d=2+hash(i)*7
      const foot=V(p.x+cos(a)*d,p.y-1,p.z+d*sin(a))
      lines.bolt(p,foot,.13,6*exp(-12*t),i+Math.floor(t*16),1.14,1,t*43,1)
    }
    particles.forEach((v,i)=>{
      const speed=t*(1-.42*t)
      head.copy(p).addScaledVector(v,speed)
      head.y-=t*t*15
      if(i<chips.count){
        item.position.copy(head)
        item.rotation.set(i*6+5*t,8*t+i,i*t)
        item.scale.set(.029+.045*hash(i),.022,.05+.16*hash(i+9)).multiplyScalar(1-ramp(t,.39,.79))
        item.updateMatrix()
        chips.setMatrixAt(i,item.matrix)
      }else{
        const e=1-ramp(t,.16,.26+.43*hash(i))
        if(e<.01)return
        tail.copy(head).addScaledVector(v,-.025*(1-.75*t))
        tail.y+=t*.55
        lines.spark(head,tail,.044,5*e,hash(i)>.44?1:0)
      }
    })
    chips.instanceMatrix.needsUpdate=true
  }
}

// No scripted weapon or character. Only a local impact for media failure.
export function collision(group){
  const lines=channels(group),burst=impact(group,lines)
  return (point,age,limited)=>{
    burst(point,age,limited)
    lines.flush()
  }
}
