import * as T from 'three'
import {prism} from '../../dimension-loop/prism.mjs'
import {frame,passage,APPROACH} from './course.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The ribbons are fixed to the surveyed course. Only the light propagates.
// Position, velocity, lane and wheel rotation remain in the same world.
function stream(surface,clock,gain,survey) {
  const positions=[],uv=[],index=[]
  const n=surface?1:68
  for(let d=-160;d<=116;d+=2){
    const s=d+APPROACH
    const f=survey(s)
    const flare=T.MathUtils.smoothstep(d,-12,116)
    for(let j=0;j<=n;j++){
      const angle=-.33+(Math.PI+.66)*j/n
      const x=surface?9.6*(j-.5):4.79*Math.cos(angle)*(1+flare*8)
      const y=surface?.026:2.17+4.65*Math.sin(angle)*(1+flare*7)
      const k=positions.length/3
      positions.push(f.x+x*Math.cos(f.h),f.y+y,f.z+x*Math.sin(f.h))
      uv.push(j/n,d)
      if(j&&d>-160)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  return new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{clock,gain,floorLayer:{value:+surface}},
    transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`varying vec2 coord; void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:survey!==frame?prism:`varying vec2 coord; uniform float clock,gain,floorLayer;
      void main(){
        float z=coord.y, t=clock*.72;
        float a=coord.x;
        float v=z*.067-t*3.;
        float range=smoothstep(-160.,-64.,z)*(1.-smoothstep(2.,112.,z));
        float twist=sin(z*.041+t)*.047+.019*sin(v*.82+a*11.+t);
        float u=a+twist*(1.-.91*floorLayer);
        vec3 spectrum=.54+.46*cos(6.28318*(u*1.81+v*.018+vec3(.01,.67,.36)));
        spectrum=pow(spectrum,vec3(1.6))+.09;
        float b=u*22.+.42*sin(v+u*27.);
        float line=pow(max(0.,cos(6.283*b)),16.);
        float wisp=pow(.5+.5*cos(65.*u+sin(v+12.*u)),3.);
        float ray=pow(.5+.5*cos(742.*u+2.*sin(v*1.5+175.*u)),5.);
        float strength=.11+.42*wisp+line*.81+ray*.57;
        strength*=.64+.36*sin(78.*u+v*3.);
        strength+=.42*exp(-abs(z)*.11);
        strength*=mix(1.,.23+.78*pow(abs(a-.5)*2.,2.),floorLayer);
        vec3 c=spectrum*strength+vec3(.45,.58,.78)*line*ray;
        gl_FragColor=vec4(c*range*gain*1.86,1.);
      }`
  }))
}

// Forks are deliberately irregular at three spatial scales. Merge tubes to
// keep the electrical discharge to one draw per colour.
function strike(start,end,scale,color,seed){
  const pieces=[]
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function bolt(a,b,r,main){
    const pts=[a,b]
    for(let i=0;i<(main?6:4);i++){
      for(let j=pts.length-1;j>0;j--){
        const p=pts[j-1].clone().lerp(pts[j],.5)
        const d=pts[j].distanceTo(pts[j-1])*.52
        p.addScaledVector(new T.Vector3(rng()-.5,rng()-.5,rng()-.5),d)
        pts.splice(j,0,p)
      }
    }
    pieces.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length,r,4,false))
    if(main)for(let i=6;i<52;i+=6){
      const dir=new T.Vector3(rng()-.5,rng()-.5,rng()-.5)
      bolt(pts[i],pts[i+9].clone().addScaledVector(dir,scale*33),r*.43,false)
    }
  }
  bolt(start,end,scale,true)
  const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(7),blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  pieces.forEach(g=>g.dispose())
  return mesh
}

export function bridge(scene,survey=frame){
  const group=new T.Group(),clock={value:0},gain={value:0}
  scene.add(group)
  group.add(stream(true,clock,gain,survey),stream(false,clock,gain,survey))
  const light=new T.PointLight(0xb1ccff,0,13)
  scene.add(light)
  const bolts=[]
  for(let j=0;j<15;j++){
    const outside=j>=10
    const side=j%2?1:-1, z=outside?-76-(j-10)*53:100-j*11
    const a=outside?new T.Vector3(side*52,98,z-50):new T.Vector3(0,6.91,z)
    const b=outside?new T.Vector3(side*24,-51,z):new T.Vector3(side*4.86,1.1,z-6)
    const arc=strike(a,b,outside?.147:.026,j%3?0xb9aaff:0xffcb80,j*337+11)
    if(survey!==frame){
      const attr=arc.geometry.attributes.position
      for(let i=0;i<attr.count;i++){
        const p=survey(APPROACH-attr.getZ(i),attr.getX(i))
        attr.setXYZ(i,p.x,p.y+attr.getY(i),p.z)
      }
    }
    group.add(arc)
    bolts.push(arc)
  }
  return (s,t,p,reduced=false)=>{
    const {power}=passage(s)
    const d=s-APPROACH
    group.visible=d>-190&&d<310
    gain.value=survey===frame?power:T.MathUtils.smoothstep(power,0,1)*(reduced?.56:1.12)
    clock.value=t*(reduced?.23:1)
    const wave=.5+.5*Math.sin(t*4)
    light.position.set(p.x+2*Math.sin(t*3),p.y+3.3,p.z+.85)
    light.intensity=power*(reduced?42:31+43*wave)
    light.color.setHSL(.54+.13*wave,.95,.74)
    for(let i=0;i<bolts.length;i++){
      const pulse=.5+.5*Math.cos(t*(1.98+i*.017)+i*13.71)
      const strength=i<10?power:T.MathUtils.smoothstep(d,-120,-30)*(1-T.MathUtils.smoothstep(d,160,310))
      bolts[i].material.opacity=strength*(survey===frame?(reduced?.24:Math.pow(pulse,8)):(reduced?.025:.08*pulse*pulse))
      bolts[i].visible=bolts[i].material.opacity>.018
    }
    return power*(reduced?.21:.66)
  }
}
