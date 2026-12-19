import {moorings} from './lake.js'
import {frame, TUNNELS, APPROACH} from './course.js'

const ramp=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export const lakeLevel=-19

// One height function places both terrain vertices and plants. The asphalt
// edge sits at ±5 m. Forest roots share the same undulation as the bank.
export function height(s,x) {
  const y=frame(s).y
  const d=Math.max(0,Math.abs(x)-5)
  const ground=y-.058+.04*Math.sin(s*.6)*Math.min(d,1)
  const noise=.41*Math.sin(.59*s+1.7*x)+.62*Math.sin(.167*s+.62*x)+
    .84*Math.sin(.103*s+.244*x)+.21*Math.sin(1.853*s+1.045*x)
  if(x>0){
    const steepness=.89+.36*Math.sin(s*.034)+.31*Math.cos(s*.093)
    const climb=Math.max(d-1.48,0)
    return ground + .09*d + climb*steepness + (noise*.83+2.65*Math.sin(s*.062+x*.09))*ramp(.95,6.5,d)
  }
  const forest=ramp(460,544,s)*(1-ramp(801,890,s))+ramp(1580,1700,s)*(1-ramp(1900,1980,s))
  let drop=(.87-.7*forest+.14*Math.cos(s*.029))*Math.max(0,d-1.65)
  let bank=0
  for(const {start,end} of TUNNELS) {
    bank=Math.max(bank,ramp(start-29,start+7,s)*(1-ramp(end-6,end+38,s)))
  }
  return ground-.075*d-drop+noise*.87*ramp(1.,6.,d)+bank*Math.min(28,2.3*d)*ramp(1,8,d)
}

import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { asset } from './assets.js'

export async function surface(id){
  const [map,normalMap,roughnessMap]=await Promise.all(['color','normal','arm'].map(async slot=>{
    const tex=await new T.TextureLoader().loadAsync(asset('land-'+id+'-'+slot+'.webp'))
    tex.flipY=false
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    if(slot==='color')tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=6
    return tex
  }))
  return new T.MeshStandardMaterial({map,normalMap,roughnessMap,aoMap:roughnessMap,side:T.DoubleSide})
}

function hillside(scene,mat,rock){
  mat.vertexColors=true
  mat.onBeforeCompile=shader=>{
    shader.uniforms.crag={value:rock.map}
    shader.fragmentShader='uniform sampler2D crag;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float slope=1.-abs((vec4(normalize(vNormal),0.)*viewMatrix).y);
      vec3 stone=texture2D(crag,vMapUv*.53).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,stone,smoothstep(.05,.29,slope+stone.g*.6));`)
  }
  const distances=[4.94,5.3,5.8,6.3,6.8,7.3,7.9,8.5,9.2,10,11,12,13,14,16,18,21,24,27,32,38,45,54,64,79,94]
  for(const side of [-1,1]){
    const w=distances.length
    for(let start=-160;start<TUNNELS[2].start+100;start+=80){
      const positions=[],uv=[],idx=[],tone=[]
      for(let row=0;row<=100;row++){ const s=start+row*.8
        for(const d of distances){
          const x=d*side,p=frame(s,x),y=height(s,x)
          const k=positions.length/3
          positions.push(p.x,y,p.z)
          uv.push((x+side*Math.abs(y-p.y)*.47)/4,s/4)
          const a=(.59+.21*Math.sin(s*.31+d*.15)+.18*Math.cos(d*.7-s*.13))*(.54+.55*ramp(5,7,d))
          tone.push(a*.87,a,a*.9)
          if(k>=w&&k%w)idx.push(k-w-1,k-w,k-1,k-w,k,k-1)
        }
      }
      const geo=new T.BufferGeometry()
      for(const [key,v,n] of [['position',positions,3],['uv',uv,2],['color',tone,3]])
        geo.setAttribute(key,new T.Float32BufferAttribute(v,n))
      geo.setIndex(idx)
      geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,mat)
      mesh.receiveShadow=true
      scene.add(mesh)
    }
  }
}

function outcrops(scene,kit,moss,cliff,ridge,cap) {
  let seed=117
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const boulders=Array.from({length:6},(_,i)=>kit.getObjectByName('rock_moss_set_01_'+i).geometry)
  const high=kit.getObjectByName('mountainside_0').geometry
  const low=kit.getObjectByName('rock_face_02_0').geometry
  const blocks=[]
  function put(g,m,s,x,y,w,h,d,angle=0){
    const p=frame(s,x)
    const obj=new T.Mesh(g,m)
    obj.position.set(p.x,y,p.z)
    obj.scale.set(w,h,d)
    obj.rotation.y=angle-p.h
    obj.receiveShadow=obj.castShadow=true
    scene.add(obj)
    blocks.push({s,obj})
  }
  for(let s=-35;s<TUNNELS[2].start+20;s+=.6+random()*3.5){
    if(TUNNELS.some(t=>s>=t.start&&s<t.end))continue
    const side=random()<.25?-1:1
    const size=.10+random()**2*1.8
    const x=side*(5.32+size*2.1+random()*4.8)
    put(boulders[Math.floor(random()*6)],moss,s,x,height(s,x)-.24*size,size,1.31*size,size,random()*6)
  }
  for(let s=-15;s<TUNNELS[2].start+20;s+=6+random()*8){
    if(TUNNELS.some(t=>s>t.start&&s<t.end))continue
    const x=9.2+random()*2.8
    put(low,cliff,s,x,height(s,x)-1.1,4+random()*2,3+random()*3,2.4,-1.57+.35*random())
    if(random()>.32)put(high,ridge,s,19, height(s,19)-1,3.3,2.7,3.4,-1.5)
  }
  for(const {start,end} of TUNNELS) {
    // The rock opens only above the structural vault. Keep a safety band
    // around the bore so even the wide chase camera stays inside the lining.
    // A hollow rock canopy. Lower it into the bank beyond the arch,
    // with a variable shoreline and a tapered scree slope at both portals.
    const geo=new T.BufferGeometry(), positions=[], uvs=[], indices=[]
    const rows=Math.floor((end-start)/1.6)
    for(let i=0;i<=rows;i++){
      const d=.55+(end-start-1.1)*i/rows
      const s=start+d
      for(let j=0;j<=82;j++){
        const x=j-49
        const n=2.1*Math.sin(.52*x+.27*s)+1.3*Math.cos(x*.83-s*.68)+.52*Math.sin(x*3.65+s*2.37)
        const ridge=28+5*Math.sin(.11*x+s*.09)+2.7*Math.sin(.27*x-s*.08)+n
        const h=8.32+Math.min(ridge,Math.pow(Math.max(0,Math.min(d-.55,end-start-d-.55)),.67)*(3.4+.25*n))
        const lip=1-ramp(6,10,Math.abs(x))
        const inset=1-ramp(9,17,Math.abs(x))
        const taper=ramp(-46,-14,x)*(1-ramp(17,32,x))*Math.max(inset,ramp(.55,9,Math.min(d,end-start-d)))
        const p=frame(s,x)
        const y=Math.max(p.y+8.29-(1-lip)*100, T.MathUtils.lerp(height(s,x)-1,p.y+h,taper))
        const k=positions.length/3
        positions.push(p.x,y,p.z)
        uvs.push((x-y*.32)/7,(s+y*.71)/7)
        if(i&&j)indices.push(k-84,k-83,k-1,k-83,k,k-1)
      }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const mass=new T.Mesh(geo,cap)
    scene.add(mass)
    for(const dir of [1,-1]){
      if(end===APPROACH&&dir<0)continue
      const at=dir>0?start:end
      for(const sign of [-1,1]){
        put(boulders[3],moss,at+dir*.8,sign*15.5,frame(at).y+3,7.5,10,8)
        put(high,ridge,at+dir*9,sign*13,frame(at).y+17,3.8,1.55,2.9,dir<0?Math.PI:0)
      }
    }
  }
  return s=>{for(const b of blocks)b.obj.visible=b.s>s-46&&b.s<s+380}
}

function lake(scene,sky){
  const clock={value:0}
  const water=new T.Mesh(new T.PlaneGeometry(2100,APPROACH+1000),new T.ShaderMaterial({
    transparent:true,opacity:.958,depthWrite:false,uniforms:{sky:{value:sky},clock},
    vertexShader:`varying vec3 pos;
      void main(){pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
    fragmentShader:`varying vec3 pos; uniform sampler2D sky;uniform float clock;
      void main(){
        vec3 v=normalize(pos-cameraPosition);
        vec2 p=pos.xz;
        float ripple=sin(p.x*.87+p.y*3.7+clock)*.015+sin(p.y*7.1+p.x*.32-clock*.6)*.022+
          sin(p.y*12.+sin(.2*p.x)*4.+clock*1.9)*.015;
        vec2 uv=vec2(.46+atan(v.x,-v.z)/2.47,.18-asin(v.y)/.865+ripple);
        vec3 reflection=texture2D(sky,uv).rgb;
        vec3 c=mix(vec3(.012,.069,.082),reflection*.73,pow(1.+v.y,3.));
        gl_FragColor=vec4(c,1.);}`
  }))
  water.renderOrder=-2
  water.rotation.x=-Math.PI/2
  water.position.set(0,lakeLevel,APPROACH/2-50)
  scene.add(water)
  return t=>clock.value=t
}

export async function geology(){
  const [{scene:kit},moss,cliff,ridge,floor,rock,cap]=await Promise.all([
    new GLTFLoader().loadAsync(asset('landforms.glb')),
    ...['rock_moss_set_01','rock_face_02','mountainside','forest_ground_05','mossy_rock','aerial_rocks_02'].map(surface)
  ])
  return {kit,moss,cliff,ridge,floor,rock,cap}
}

export async function alpineLand(scene,sky,scans){
  const {kit,moss,cliff,ridge,floor,rock,cap}=await scans
  hillside(scene,floor,rock)
  const visible=outcrops(scene,kit,moss,cliff,ridge,cap)
  const ripple=lake(scene,sky), boats=moorings(scene,lakeLevel)
  return (s,t)=>{visible(s);ripple(t);boats(s,t)}
}
