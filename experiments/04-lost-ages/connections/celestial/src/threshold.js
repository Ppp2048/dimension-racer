import {GATE_RADIUS,GATE_HEIGHT} from './finale.js'
import * as T from 'three'
import { loadPortal } from './portal.js'
import { frame, splits, LENGTH } from './route.js'

// Two independent spiral fields. The clear centre stays transparent so the
// player can see the apex through the effect even during the crossing.
const vertex=`
  varying vec2 local;
  void main(){
    local=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const fragment=`
  varying vec2 local;
  uniform float time, charge, opacity;
  uniform sampler2D dust;
  float noise(vec2 uv){return textureLod(dust,uv,5.5).g;}
  vec3 filament(float theta,float r,float signTurn,vec3 tint){
    float a=theta*signTurn+time*.65;
    vec2 v=vec2(cos(a),sin(a));
    float w=noise(.45*v+vec2(time*.025,r*1.65));
    float n=noise(.8*v+vec2(.6*r,.21*time));
    float bands=sin(a*5.+r*11.+w*2.7)*.065+sin(a*3.+r*4.+n)*.11;
    float offset=r-1.+(1.15-r)*(.4*bands+.17*w)+bands*.36;
    float body=exp(-13.*abs(offset))*(.28+.82*n);
    float fine=pow(.5+.5*sin(offset*238.+a*4.+n*6.),8.)*body;
    float streamer=abs(offset+.142+bands+.06*sin(6.*a+6.*r));
    float ribbon=exp(-streamer*180.)+exp(-streamer*36.)*.3;
    float shine=pow(.5+.5*sin(3.*a+12.*r+2.*w),2.);
    return tint*(body*.45+fine*1.55+ribbon*(.18+charge)*shine);
  }
  void main(){
    float r=length(local),a=atan(local.y,local.x);
    float d=abs(1.-r);
    vec3 c=filament(a,r,1.,vec3(.12,.55,1.2));
    c+=filament(a,r,-1.,vec3(1.,.59,.16))*.64;
    c+=vec3(.23,.62,1.)*(2.4*exp(-d*97.)+.096*exp(-d*8.));
    float n=noise(local*.46+time*.030);
    c+=vec3(.054,.18,.48)*charge*pow(.5+.5*sin(10.*a+23.*r+n*4.+time*2.),8.)*smoothstep(.21,.88,r);
    c*=(1.-smoothstep(1.01,1.51,r))*smoothstep(.18,.40,r);
    gl_FragColor=vec4(c*(.48+charge*.89)*opacity,1.);
    #include <colorspace_fragment>
  }`

function sparks() {
  const count=1400
  const pos=[], color=[]
  for(let i=0;i<count;i++){
    const a=i*2.39996,r=.98+Math.sin(i*71.34)*Math.pow(.5+.5*Math.cos(i*20.78),3)*.44
    pos.push(r*Math.cos(a),r*Math.sin(a),Math.sin(i*37.1)*.29)
    color.push(...(i%3===0?[2,1.14,.38]:[.58,1.3,2.25]))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  return new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:.056,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
}

export async function thresholds(scene,textures) {
  const model=await loadPortal()
  const light=new T.PointLight(0x73bdff,0,25)
  scene.add(light)
  const rings=[60,...splits].map((s,i)=>{
    const p=frame(s), r=[13.2,16,15,17,16][i]
    const group=model.clone()
    group.position.set(p.x,p.y+4.4,p.z)
    group.rotation.y=-p.h
    group.scale.setScalar(r)
    const uniforms={time:{value:0},charge:{value:0},opacity:{value:1},dust:{value:textures['schist-n']}}
    const haze=new T.Mesh(new T.PlaneGeometry(3.1,3.1),new T.ShaderMaterial({
      uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,side:T.DoubleSide
    }))
    haze.position.z=.013
    const stars=sparks()
    group.add(haze,stars)
    scene.add(group)
    return {s,group,stars,uniforms,outer:group.getObjectByName('Outer'),satellites:group.getObjectByName('Satellites')}
  })
  return (s,t,tour)=>{
    let nearest=Infinity
    for(const ring of rings){
      const d=ring.s-s, dist=Math.abs(d)
      if(dist<Math.abs(nearest))nearest=d
      ring.group.visible=d>-40&&d<490
      if(!ring.group.visible)continue
      if(ring.s===LENGTH){
        ring.group.scale.setScalar(tour?GATE_RADIUS:16)
        ring.group.position.y=frame(LENGTH).y+(tour?GATE_HEIGHT:4.4)
        ring.satellites.visible=ring.outer.visible=!tour
      }
      const charge=1-T.MathUtils.smoothstep(dist,2,58)
      const fade=1-T.MathUtils.smoothstep(dist,140,420)
      ring.uniforms.time.value=t
      ring.uniforms.charge.value=charge
      // The final aperture carries its own suspended dust, leaving only a
      // fine moving caustic on the metal lip.
      ring.uniforms.opacity.value=fade*(ring.s===LENGTH?.26:1)
      ring.stars.rotation.z=t*.105
      ring.stars.material.opacity=tour&&ring.s===LENGTH?0:fade*(.33+.65*charge)
      ring.outer.rotation.z=.035*Math.sin(t*.65)+charge*.19
      ring.satellites.rotation.z=ring.outer.rotation.z
    }
    const p=frame(s+nearest)
    light.position.set(p.x,p.y+6,p.z)
    const final=s>LENGTH-108
    light.color.set(final?0xffbe84:0x73bdff)
    light.distance=final?43:25
    light.intensity=(final?361:245)*(1-T.MathUtils.smoothstep(Math.abs(nearest),0,final?69:28))
    return 1-T.MathUtils.smoothstep(Math.abs(nearest+3),0,16)
  }
}
