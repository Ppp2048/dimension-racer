import * as T from 'three'
import {falls} from '../03-glitched-reality/src/encounters.js'
import {frame} from '../03-glitched-reality/src/course.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
export async function reactors(scene){
  const {scene:kit}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./reactor.glb')
  const part=name=>kit.getObjectByName(name).geometry
  const shell=new T.MeshStandardMaterial({color:0x806799,roughness:.28,metalness:.76})
  const flux=new T.MeshBasicMaterial({color:new T.Color(.16,2.7,4.4)})
  const pulse=new T.MeshBasicMaterial({color:new T.Color(5,1.65,.43)})
  const field=new T.Mesh(part('Field'),flux)
  const yoke=new T.Mesh(part('Yoke'),shell)
  const star=new T.Mesh(part('Plasma'),pulse)
  const ring=field.clone()
  ring.material=pulse
  const n=7*13
  const tile=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{charge:{value:0},seconds:{value:0}},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float charge,seconds;
      void main(){
        vec2 u=abs(st-.5);
        float rim=smoothstep(.414,.481,max(u.x,u.y));
        float weld=1.-smoothstep(.015,.042,abs(u.x-.37));
        vec3 heat=mix(vec3(4.,.55,.13),vec3(.014,1.18,2.33),charge);
        vec3 c=mix(vec3(.067,.038,.21),heat,.075+rim*.82+weld*.28);
        c+=heat*.13*pow(.5+.5*cos(18.*st.y-seconds*3.),6.);
        gl_FragColor=vec4(c,.42+.5*rim);
      }`
  })
  const cells=new T.InstancedMesh(part('Cell'),tile,n)
  const sparks=new T.InstancedMesh(part('Plasma'),pulse,96)
  for(const mesh of [cells,sparks]){
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.renderOrder=4
  }
  const ribbons=new T.InstancedMesh(part('Stream'),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
    uniforms:{origin:{value:new T.Vector3()},land:{value:new T.Vector3()},clock:{value:0},burst:{value:0}},
    vertexShader:`uniform vec3 origin,land;uniform float clock,burst;varying vec2 st;varying float heat;
      void main(){
        float j=float(gl_InstanceID),u=uv.x;
        float a=j*2.4+clock*1.65+u*5.4;
        vec3 p=mix(origin,land,u);
        p.y+=sin(u*3.14159)*(5.+2.*cos(j));
        p.xz+=vec2(sin(a),cos(a))*(1.8+u*1.7);
        p.y+=(uv.y-.5)*(.33+.38*sin(3.14159*u));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        st=uv;
        heat=smoothstep(0.,.1,burst)*(1.-smoothstep(.61,.99,burst))*(.51+.49*cos(clock*6.-u*12.+j));
      }`,
    fragmentShader:`varying vec2 st;varying float heat;
      void main(){
        vec3 col=mix(vec3(3.2,.57,.14),vec3(.11,1.36,3.),st.x);
        gl_FragColor=vec4(col,heat*(1.-smoothstep(.1,.5,abs(st.y-.5))));
      }`
  }),8)
  ribbons.frustumCulled=false
  const root=new T.Group()
  root.add(ribbons)
  root.name='Flux forge'
  root.add(field,yoke,star,ring,cells,sparks)
  scene.add(root)
  const dummy=new T.Object3D(),spin=new T.Quaternion(),rot=new T.Euler()
  const events=falls.map(({s,side})=>{
    const p=frame(s,-side*9.62)
    const emitter=new T.Vector3(p.x,p.y+9.1,p.z)
    const slots=Array.from({length:n},(_,i)=>{
      const j=i%7-3,k=Math.floor(i/7)
      const q=frame(s-18+k*2.75,j*2.06)
      return {target:new T.Vector3(q.x,q.y+.067,q.z),phase:i*2.39996,
        orientation:new T.Quaternion().setFromEuler(new T.Euler(q.pitch,-q.h,0,'YXZ')),
        delay:k*.028+Math.abs(j)*.043}
    })
    return {s,slots,emitter,side,h:p.h}
  })
  return (station,time,limited)=>{
    const event=events.find(o=>station>o.s-267&&station<o.s+48)
    root.visible=!!event
    if(!event)return
    const {s,slots,emitter,side,h}=event
    const gap=s-station,clock=limited?0:time
    const burst=ease(140-gap,0,123),alive=1-ease(burst,.53,.98)
    const flow=ribbons.material.uniforms
    flow.clock.value=clock;flow.burst.value=burst
    flow.origin.value.copy(emitter);flow.land.value.copy(slots[45].target)
    ribbons.visible=burst>0&&burst<1
    const scale=.001+alive*(1.22+.08*Math.cos(clock*3)+.33*Math.sin(3.14*burst))
    for(const mesh of [field,yoke,star,ring]){
      mesh.position.copy(emitter)
      mesh.scale.setScalar(scale)
      mesh.rotation.set(.19,-h,clock*.48+burst*side*2.2,'YXZ')
    }
    star.rotation.y+=clock
    ring.rotation.x+=1.03
    ring.rotation.z=-clock*.73
    cells.material.uniforms.charge.value=ease(burst,.48,.98)
    cells.material.uniforms.seconds.value=clock
    for(let i=0;i<n;i++){
      const {target,orientation,phase,delay}=slots[i]
      const u=ease(burst,delay,.51+delay)
      const arc=Math.sin(u*Math.PI)*(limited?.23:1)
      const a=phase+clock*.4+u*3.5
      const spread=2.8*(1-u)+arc*3.2
      dummy.position.copy(emitter).lerp(target,u)
      dummy.position.x+=Math.cos(a)*spread
      dummy.position.z+=Math.sin(a)*spread
      dummy.position.y+=Math.cos(phase*2+.61*clock)*1.8*(1-u)+arc*(5+2*Math.sin(phase))
      spin.setFromEuler(rot.set(phase,clock+phase,a))
      dummy.quaternion.copy(spin).slerp(orientation,u)
      dummy.scale.set(.63+u*1.38,.6-u*.555,.89+u*1.8)
      dummy.updateMatrix()
      cells.setMatrixAt(i,dummy.matrix)
    }
    sparks.visible=burst<.98&&!limited
    if(sparks.visible){
      for(let i=0;i<sparks.count;i++){
        const q=(i*.618+clock*.45)%1
        const a=i*1.7+clock+q*4
        dummy.position.copy(emitter).lerp(slots[i%n].target,burst*q)
        dummy.position.y+=Math.sin(a)*(1-q)*4+Math.sin(q*3.14)*burst*6
        dummy.position.x+=Math.cos(a)*(1-q)*4
        dummy.scale.setScalar(.072*(1-q))
        dummy.updateMatrix()
        sparks.setMatrixAt(i,dummy.matrix)
      }
      sparks.instanceMatrix.needsUpdate=true
    }
    cells.instanceMatrix.needsUpdate=true
  }
}
