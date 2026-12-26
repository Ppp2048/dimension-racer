import * as T from 'three'
import {frame} from './course.js'

// The temporary passage stays fixed on the last road cross-section.
export function simpleGate(scene){
  const p=frame(2997),gate=new T.Group()
  gate.position.set(p.x,p.y+2.5,p.z)
  gate.rotation.y=-p.h
  scene.add(gate)
  for(const [radius,color] of [[6.6,0xffdf89],[6.1,0xa2faff]]){
    const rim=new T.Mesh(new T.TorusGeometry(radius,.087,8,96),
      new T.MeshBasicMaterial({color,toneMapped:false}))
    gate.add(rim)
  }
  const phase={value:0}
  const glow=new T.ShaderMaterial({
    uniforms:{phase},blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float phase;
      void main(){
        float r=length(v),a=atan(v.y,v.x);
        float band=exp(-12.*abs(r-.78));
        float streak=sin(7.*a+phase+22.*r);
        vec3 tint=mix(vec3(.15,.49,.95),vec3(.99,.78,.42),.5+.5*streak);
        gl_FragColor=vec4(tint,band+.19*(1.-smoothstep(.6,.8,r)));
      }`
  })
  gate.add(new T.Mesh(new T.PlaneGeometry(16,16),glow))
  return ({s,elapsed},options)=>{
    gate.visible=s>2650
    phase.value=options.limited?0:elapsed*2
    return options.limited?0:T.MathUtils.smoothstep(s,2984,3000)
  }
}
