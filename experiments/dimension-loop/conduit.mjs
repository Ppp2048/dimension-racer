import {threshold} from './threshold.mjs'
import * as T from 'three'
import {bend,loadKit} from './survey.mjs'

// A fixed field between electrodes. Distort signed distances to the arcs,
// never screen UVs. Real depth testing keeps the car in front of the charge.
export async function conduit(scene,frame,limited,receiving=false){
  const gate=await loadKit('conduit')
  const seam=receiving?13:3000
  const horizon=threshold(scene,gate,seam,frame,true,receiving,limited)
  const p=frame(seam-56)
  gate.position.set(p.x,p.y+2.16,p.z)
  gate.rotation.y=-p.h
  scene.add(gate)
  const phase={value:0},load={value:0}

  const field=new T.ShaderMaterial({
    uniforms:{phase,load},transparent:true,side:T.DoubleSide,depthWrite:false,
    forceSinglePass:true,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 xy;
      void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 xy;
      uniform float phase,load;
      float hash(float a){return fract(sin(a*43.36)*2371.361);}
      float wave(float x,float seed){
        float k=floor(x)+seed;
        return mix(hash(k),hash(k+1.),fract(x))-.5;
      }
      float fracture(float t,float n){
        return wave(t*2.,n)+.54*wave(t*5.1,73.+n)+.24*wave(t*13.,n+31.)+.16*wave(t*29.,n+7.);
      }
      vec3 arc(float dist,vec3 hue){
        float aa=max(.009,fwidth(dist)*.45);
        float bolt=.026/(.026+aa);
        return vec3(1.9,2.6,3.6)*bolt*(1.-smoothstep(.009,.028+aa,dist))+
          hue*(.91*exp(-dist*11.)+.29*exp(-dist*2.4));
      }
      void main(){
        vec2 p=vec2(abs(xy.x),xy.y);
        float seed=floor(phase*3.)*7.+step(0.,xy.x)*41.;
        float a=atan(p.y,p.x+.0001);
        float r=length(p);
        float v=fracture(a*6.3,seed);
        float r0=6.51+.42*sin(13.*a+phase*8.)+v*.76;
        vec3 blue=vec3(.045,.59,1.94),purple=vec3(.54,.19,1.6);
        vec3 c=arc(abs(r-r0),blue)+.74*arc(abs(r-6.36+.84*fracture(a*6.,seed+17.)),purple);
        // Secondary branches through the upper opening. Leave a clear lane.
        float fork=4.78-p.x*p.x*.031+.94*fracture(p.x,seed+31.);
        c+=arc(abs(p.y-fork),blue)*smoothstep(0.,3.,p.x)*(1.-smoothstep(7.,9.2,p.x));
        float link=9.17-(p.y-3.12)*.97+fracture(p.y,seed+55.);
        c+=arc(abs(p.x-link),purple)*smoothstep(2.9,3.7,p.y)*(1.-smoothstep(6.,7.2,p.y));
        c+=blue*.27*exp(-abs(r-6.8)*1.18);
        c+=blue*.53*exp(-length(p-vec2(9.15,3.12))*1.7);
        gl_FragColor=vec4(c*(.74+load*.23),1.);
      }`
  })
  const materials={
    Graphite:new T.MeshStandardMaterial({color:0x675d6f,metalness:.68,roughness:.25}),
    Bronze:new T.MeshStandardMaterial({color:0xe6ac59,metalness:.67,roughness:.31}),
    Plates:new T.MeshBasicMaterial({color:new T.Color(.26,1.36,3.2)}),Discharge:field
  }
  gate.traverse(o=>{if(o.isMesh){o.material.dispose();o.material=materials[o.name]}})
  const glow=new T.PointLight(0x4596ff,0,17,1.63)
  // Toggling a light with the arch changes the shader program for every
  // lit surface. Keep a constant light count and gate only the irradiance.
  const middle=frame(seam-44)
  glow.position.set(middle.x,middle.y+4.5,middle.z)
  scene.add(glow)
  return s=>{
    horizon(s)
    gate.visible=receiving?s<38:s>2480
    if(!gate.visible){glow.intensity=0;return}
    phase.value=limited?.21:((performance.timeOrigin+performance.now())*.001)%240
    load.value=1-T.MathUtils.smoothstep(Math.abs(s-seam+48),14,56)
    glow.intensity=(82+load.value*174)*(limited?1:.92+.08*Math.sin(4*phase.value))
  }
}
