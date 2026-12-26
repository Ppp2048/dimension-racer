import * as T from 'three'
import {dt,mounts,reach} from '../jolt-vehicle-integration/vehicle.ts'
import type {Drive} from '../jolt-vehicle-integration/drive.ts'

// One bounded draw for both rear tyres. The vertices stay in physics space,
// so orbit, mirror and chase cameras all see the same strips on the road.
const capacity=1024,life=24
export function rubber(scene:T.Scene,verticalOffset=0){
  const geometry=new T.BufferGeometry()
  const positions=new T.BufferAttribute(new Float32Array(capacity*12),3).setUsage(T.DynamicDrawUsage)
  const samples=new T.BufferAttribute(new Float32Array(capacity*12),3).setUsage(T.DynamicDrawUsage)
  const indices=new Uint16Array(capacity*6)
  for(let i=0;i<capacity;i++){
    const n=i*4
    indices.set([n,n+1,n+2,n+2,n+1,n+3],i*6)
  }
  geometry.setAttribute('position',positions)
  geometry.setAttribute('rubber',samples)
  geometry.setIndex(new T.BufferAttribute(indices,1))
  const clock={value:0}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,
    polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    // Leave the motion mask in the alpine/forest render target intact.
    blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
    uniforms:{now:clock},
    vertexShader:`
      attribute vec3 rubber;
      uniform float now;
      varying vec2 tread;
      void main(){
        tread=vec2(rubber.x,rubber.y*(1.-smoothstep(9.,24.,now-rubber.z)));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 tread;
      void main(){
        float x=abs(tread.x);
        float rubber=(1.-smoothstep(.62,1.,x))*(.86-.23*cos(21.*x));
        gl_FragColor=vec4(.014,.011,.012,tread.y*rubber);
      }`
  })
  material.forceSinglePass=true
  const marks=new T.Mesh(geometry,material)
  marks.position.y=-verticalOffset
  marks.name='Rear tyre scuffs'
  marks.visible=marks.frustumCulled=false
  marks.renderOrder=-1
  scene.add(marks)
  const tails=[0,1].map(()=>({p:new T.Vector3(),edge:new T.Vector3(),last:-1,strength:0}))
  const p=new T.Vector3(),side=new T.Vector3()
  let written=0,last=-life,recoveries=-1
  function record(index:number,center:T.Vector3,edge:T.Vector3,strength:number,time:number){
    positions.setXYZ(index,center.x-edge.x,center.y-edge.y,center.z-edge.z)
    positions.setXYZ(index+1,center.x+edge.x,center.y+edge.y,center.z+edge.z)
    samples.setXYZ(index,-1,strength,time)
    samples.setXYZ(index+1,1,strength,time)
  }
  function step(d:Drive,road=true){
    const a=d.car,{q,spin,velocity}=a.pose,time=clock.value=d.tick*dt
    marks.visible=time-last<life
    const reset=recoveries!==d.recoveries
    recoveries=d.recoveries
    const speed=Math.abs(a.speed)
    // Contact-patch lateral velocity includes the outward swing of the
    // rear axle during yaw. Steering or handbrake input alone never paints.
    const lateral=Math.abs(velocity.x*Math.cos(a.yaw)-velocity.z*Math.sin(a.yaw)-1.33*spin.y)
    const angle=Math.atan2(lateral,speed)
    if(!road||reset||a.contact<2||speed<5||lateral<1.35||angle<.105){
      tails[0].last=tails[1].last=-1
      return
    }
    const strength=.28*T.MathUtils.smoothstep(angle,.105,.30)*T.MathUtils.smoothstep(lateral,1.35,3)
    for(let i=0;i<2;i++){
      const t=tails[i]
      if(a.wheels[i]>=reach-.002){t.last=-1;continue}
      p.copy(mounts[i]).applyQuaternion(q).add(a.pose.p)
      const gap=(p.x-t.p.x)**2+(p.z-t.p.z)**2
      if(t.last>=0&&gap<.24**2)continue
      // The suspension lengths describe the pose BEFORE integration. Query
      // only when emitting, so the new endpoints follow crests and bank.
      const hit=a.engine.ray(p)
      if(!hit||hit.normal.y<.65){t.last=-1;continue}
      p.y+=.017-hit.length
      side.set(1,0,0).applyQuaternion(q).projectOnPlane(hit.normal).setLength(.145)
      if(t.last>=0&&gap<1.5**2&&time-t.last<.12){
        const start=(written++%capacity)*4
        record(start,t.p,t.edge,t.strength,t.last)
        record(start+2,p,side,strength,time)
        geometry.setDrawRange(0,Math.min(capacity,written)*6)
        positions.needsUpdate=samples.needsUpdate=true
        last=time
        marks.visible=true
      }
      t.p.copy(p);t.edge.copy(side);t.strength=strength;t.last=time
    }
  }
  return {step,inspect:()=>({segments:written,visible:marks.visible})}
}
