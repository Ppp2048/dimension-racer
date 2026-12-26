import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const ease=T.MathUtils.smoothstep
const vertexShader=`varying vec2 st;
void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const noise=`
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float fb(vec2 p){return .55*n(p)+.26*n(p*2.1+1.)+.13*n(4.2*p)+.06*n(8.3*p);}
`
function sky(uniforms){
  const m=new T.ShaderMaterial({uniforms,vertexShader,transparent:true,depthWrite:false,
    fragmentShader:`varying vec2 st;uniform float night,clock;
    ${noise}
    void main(){
      vec2 p=(st-.5)*vec2(2.,1.);
      vec2 v=(p-vec2(.264,.021))*21.;
      float r=length(v);
      vec3 col=mix(vec3(.078,.134,.25),vec3(.004,.007,.039),smoothstep(-.13,.19,p.y));
      float cloud=fb(vec2(p.x*8.+clock*.009,p.y*36.));
      col+=pow(cloud,4.)*vec3(.21,.23,.37);
      vec2 g=p*215.;
      col+=step(.935,hash(floor(g)))*exp(-87.*dot(fract(g)-.5,fract(g)-.5))*
        (.58+.27*sin(clock+hash(floor(g))*377.));
      col+=vec3(.21,.54,1.)*(.48*exp(-r*1.4)+.34*exp(-abs(r-1.)*6.));
      float shadow=smoothstep(.94,1.045,length(v-vec2(-.47,.28)));
      vec3 lunar=mix(vec3(.04,.083,.17),vec3(.72,.94,1.2)*(.48+.82*fb(v*6.)+.26*fb(v*39.)),shadow);
      col=mix(col,lunar,1.-smoothstep(.992,1.,r));
      col+=vec3(.36,.59,.87)*exp(-abs(1.-r)*117.);
      gl_FragColor=vec4(col,night);
      #include <colorspace_fragment>
    }`})
  const mesh=new T.Mesh(new T.PlaneGeometry(940,470),m)
  mesh.renderOrder=-8
  mesh.frustumCulled=false
  return mesh
}
function iris(uniforms){
  const surface=new T.ShaderMaterial({uniforms,vertexShader,transparent:true,depthWrite:false,
    fragmentShader:`varying vec2 st; uniform float clock,awake,night;
    ${noise}
    void main(){
      vec2 v=(st-.5)*2.;float r=length(v);
      if(r>1.)discard;
      float a=atan(v.y,v.x);
      vec2 q=vec2(cos(a),sin(a));
      float cloud=fb(v*3.+clock*.1);
      float w=fb(q*3.+vec2(.4*clock,r*4.-clock+cloud));
      float flow=sin(23.*r+6.*a+4.*w-clock*3.);
      float filaments=pow(.5+.5*flow,8.)*.53+pow(.5+.5*sin(61.*r+8.*a-clock*6.+9.*w),16.)*.56;
      float rim=exp(-abs(.916-r+.05*(w-.5))*15.);
      float rings=.26*step(.75,sin(a*72.+clock))*step(.96,r);
      vec3 blue=vec3(.009,.047,.135)+vec3(.098,.46,.92)*(w*w+.6*filaments);
      vec3 gold=vec3(1.,.46,.077)*(rings+rim*(1.69+filaments*2.));
      float core=pow(1.-r,3.);
      vec3 c=blue+gold+vec3(.54,.87,1.)*(core*awake*2.65+pow(w,4.)*1.85);
      gl_FragColor=vec4(c,night);
      #include <colorspace_fragment>
    }`})
  const obj=new T.Mesh(new T.PlaneGeometry(15.8,15.8),surface)
  obj.position.set(0,6.4,3.85)
  obj.renderOrder=5
  return obj
}

// Follow the banked page surface without changing the road or its collider.
function inlay(pass,gate,uniforms){
  const xyz=[],uv=[],index=[]
  for(let i=0;i<=190;i++){
    const r=pass.rows[gate-190+i],j=i*2
    for(const x of [-5.38,5.38]){
      xyz.push(r.p.x+x*Math.cos(r.a),r.p.y+.036+r.b*x,r.p.z+x*Math.sin(r.a))
      uv.push(x,190-i)
    }
    if(i)index.push(j-2,j-1,j,j,j-1,j+1)
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const m=new T.ShaderMaterial({uniforms,vertexShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    fragmentShader:`varying vec2 st; uniform float night,clock;
    void main(){
      float x=abs(st.x),s=st.y;
      float z=abs(mod(s,14.)-7.);
      float w=max(.018,fwidth(x));
      float lines=1.-smoothstep(.021,.02+w,min(abs(x-4.97),abs(x-4.73)));
      float rune=abs(abs(x-4.18)+z*.33-.39);
      float glyph=(1.-smoothstep(.03,.03+w,rune))*(1.-smoothstep(.45,1.3,fwidth(z)));
      float pulse=pow(.5+.5*cos(.449*s+clock*3.),5.);
      float pool=exp(-.53*(5.38-x)-.104*z*z);
      vec3 reflected=vec3(.13,.44,.87)*exp(-.026*s-.075*x*x);
      vec3 ink=vec3(1.,.61,.155)*((.3+.6*pulse)*(lines+glyph)+.45*pool);
      gl_FragColor=vec4(ink+reflected,night*(1.-smoothstep(158.,190.,s)));
    }`})
  return new T.Mesh(g,m)
}

export async function moonGate(scene,pass,gate,kraft){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const {scene:kit}=await loader.loadAsync(new URL('./lunation/Lunation.glb',import.meta.url).href)
  const city=new T.Group()
  city.name='Lunar procession'
  scene.add(city)
  const uniforms={clock:{value:0},awake:{value:0},night:{value:0}}
  const dome=sky(uniforms),portal=iris(uniforms)
  const marker=kit.getObjectByName('Obelisk'),dial=kit.getObjectByName('Dial')
  const sun=scene.children.find(o=>o.isDirectionalLight)
  const fill=scene.children.find(o=>o.isHemisphereLight)
  const cold=new T.Color(0xa8d6ff),night=new T.Color(0x354272)
  const material=new Map()
  kit.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material,name=m.name
    if(name==='Basalt'||name==='Sandstone'){
      m.normalMap=kraft.normalMap;m.normalScale.set(.43,.43)
      m.roughnessMap=kraft.roughnessMap
      m.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          float layer=.5+.5*sin(32.*vNormalMapUv.y+2.*sin(vNormalMapUv.x*16.));
          diffuseColor.rgb*=.75+.39*layer;
        `)
      }
    }
    if(name==='Electrum'){
      m.metalness=.48;m.emissive.setHex(0xe88628);m.emissiveIntensity=.32
    }
    material.set(name,m)
    o.receiveShadow=true
  })
  marker.removeFromParent()
  const p=pass.rows[gate]
  kit.position.copy(p.p);kit.rotation.y=-p.a
  // Two smaller terraced sanctuaries frame the court behind the obelisks.
  // Share the stone, reliefs and gilding of the original Blender mesh.
  const seal=new T.ShaderMaterial({vertexShader,fragmentShader:`
    varying vec2 st;
    void main(){
      vec2 p=st-.5;
      float d=abs(p.x)+abs(p.y);
      float edge=min(abs(d-.36),abs(d-.23));
      float gold=1.-smoothstep(.009,.025+fwidth(d),edge);
      gold+=1.-smoothstep(.06,.085,d);
      gl_FragColor=vec4(mix(vec3(.012,.024,.049),vec3(.98,.49,.09),gold),1.);
      #include <colorspace_fragment>
    }`})
  for(const side of [-1,1]){
    const temple=kit.getObjectByName('Pyramid').clone()
    temple.position.set(78*side,-.68,21)
    temple.rotation.y=side*-.31
    temple.scale.setScalar(.51)
    const door=new T.Mesh(portal.geometry,seal)
    door.scale.set(1.10,1.21,1)
    door.position.set(0,9,-1.2)
    temple.add(door)
    kit.add(temple)
  }
  kit.add(portal)
  city.add(kit,dome,inlay(pass,gate,uniforms))
  dome.rotation.y=-p.a
  const ranks=[],batches=[]
  marker.traverse(part=>{
    if(!part.isMesh)return
    const mesh=new T.InstancedMesh(part.geometry,part.material,22)
    mesh.frustumCulled=false
    mesh.castShadow=mesh.receiveShadow=true
    city.add(mesh)
    batches.push(mesh)
  })
  for(let i=0;i<11;i++){
    const s=gate-21-i*14
    for(const side of [-1,1]){
      const r=pass.rows[s],x=side*(i%3===0?9.8:8.6)
      const obj=new T.Object3D()
      obj.position.copy(r.p)
      obj.position.x+=x*Math.cos(r.a)
      obj.position.z+=x*Math.sin(r.a)
      obj.rotation.y=-r.a
      obj.scale.setScalar((i%3===0?1.16:.8)*(1.06-i*.034))
      ranks.push({s,obj,foot:Math.abs(x)>9?-.26:-.1})
    }
  }
  const crystal=material.get('Sunfire')
  // Gold leaves spiral up from both verges and converge on the spinning dial.
  const seed=new T.IcosahedronGeometry(.08,0)
  const lights=new T.InstancedMesh(seed,crystal,240)
  lights.frustumCulled=false
  kit.add(lights)
  const o=new T.Object3D()
  const glow=new T.PointLight(0x83dfff,0,34,1.75)
  glow.position.set(0,6.1,8)
  kit.add(glow)
  const halo=new T.Mesh(new T.PlaneGeometry(19,19),new T.ShaderMaterial({
    uniforms,vertexShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    fragmentShader:`varying vec2 st;uniform float clock;
      void main(){
        vec2 v=st-.5;
        float r=length(v);
        float f=exp(-12.*r)+.38*exp(-abs(r-.134)*36.);
        f+=.19*exp(-abs(v.y)*92.-5.*r);
        gl_FragColor=vec4(1.,.56,.12,f*(.91+.09*sin(clock*3.)));
      }`
  }))
  halo.position.set(0,19,4.1)
  kit.add(halo)
  city.visible=false
  return (s,time,limited)=>{
    const k=ease(s,gate-410,gate-180)
    city.visible=k>0
    if(!city.visible){if(fill)fill.color.setHex(0xfffaf3);return}
    const clock=limited?0:time
    const awake=ease(s,gate-155,gate-5)
    uniforms.clock.value=clock;uniforms.night.value=k;uniforms.awake.value=awake
    const fog=scene.fog
    fog.color.lerp(night,k);fog.far+=k*94
    if(sun){sun.color.lerp(cold,k);sun.intensity*=1-.6*k}
    if(fill){fill.color.set(0xfffaf3).lerp(cold,k);fill.intensity*=1-.56*k}
    dome.position.copy(pass.rows[Math.min(gate,Math.floor(s))].p)
    dome.position.x+=257*Math.sin(p.a)
    dome.position.y+=47
    dome.position.z-=257*Math.cos(p.a)
    dial.rotation.z=clock*.145+awake*1.46
    glow.intensity=awake*84
    crystal.emissiveIntensity=.8+.52*awake+.19*Math.sin(2*clock)
    let count=0
    for(const {s:at,obj,foot} of ranks){
      if(s>at+32||s<at-163)continue
      obj.position.y=pass.rows[at].p.y+foot-11*obj.scale.y*(1-ease(s,at-163,at-87))
      obj.updateMatrix()
      for(const mesh of batches)mesh.setMatrixAt(count,obj.matrix)
      count++
    }
    for(const mesh of batches){mesh.count=count;mesh.instanceMatrix.needsUpdate=true}
    for(let j=0;j<lights.count;j++){
      const u=(j*.61803399+clock*.122)%1
      const a=j*11.1+u*5
      const z=5+(1-u)**2*114
      const side=j%2?1:-1
      o.position.set(side*(7.3+Math.sin(a)*1.65),1+u*(6+4*Math.cos(a)),z)
      o.rotation.set(a,clock+u,j)
      const scale=Math.sin(Math.PI*u)*(.42+1.07*awake)
      o.scale.set(scale,scale*2,scale*.54)
      o.updateMatrix();lights.setMatrixAt(j,o.matrix)
    }
    lights.instanceMatrix.needsUpdate=true
  }
}
