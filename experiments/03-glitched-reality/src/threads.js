import * as T from 'three'
import {frame,ROAD} from './course.js'

// No deck or rails. These coordinates describe the invisible force field
// evaluated by the simulation and by the light scattering shader.
export function current(){
  const g=new T.BufferGeometry(),points=[],uv=[],faces=[]
  const count=Math.ceil((ROAD+16)*2)
  for(let i=0;i<=count;i++){
    const s=(ROAD+16)*i/count-16
    for(const x of [-21,0,21]){
      const p=frame(s,x),j=points.length/3
      points.push(p.x,p.y,p.z)
      uv.push(x,s)
      if(i&&x!==-21)faces.push(j-4,j-3,j,j-4,j,j-1)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces)
  return g
}

export function timeStream(uniforms,tour=false,packed){
  const group=new T.Group()
  const mist=new T.ShaderMaterial({
    defines:tour?{TOUR_ROAD:1}:{},uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec2 flow;
      varying vec3 wp;
      void main(){
        wp=position;
        flow=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D echoMap,field;
      uniform mat4 mirrorMatrix;
      uniform float phase,travel,lane,speed;
      varying vec2 flow;
      varying vec3 wp;
      void main(){
        float x=flow.x, s=flow.y, ahead=s-travel;
        float time=phase*1.4;
        float fade=smoothstep(-17.,-8.,ahead)*(1.-smoothstep(24.,114.,ahead));
        if(fade<.001) discard;
        vec2 noise=texture2D(field,vec2(x*.17,s*.035-time*.085)).rg-.5;
        float longWave=sin(s*.17+time*.6+x*.76);
        float f=x+.41*longWave+.16*sin(s*.43+x*1.4-time)+.23*noise.x;
        #ifdef TOUR_ROAD
          float profile=1.-smoothstep(7.05,7.46,abs(x));
        #else
          float profile=1.-smoothstep(2.7,6.7,abs(f));
        #endif
        float strands=texture2D(field,vec2(f*1.15,s*.023-time*.12)).r;
        float fog=profile*(.23+strands*.61);
        #ifdef TOUR_ROAD
          // The drivable current only frays at the lip of the singularity.
          // Keep the surface beneath the tyres until the final few metres.
          float remaining=${Math.floor(ROAD)}.-travel;
          float release=1.-smoothstep(0.,26.,remaining-.6*max(ahead,0.));
          float dissolve=smoothstep(.0,1.,release*(.73+.55*abs(x)/7.25+.21*noise.y));
          fade*=1.-dissolve;
          fog=profile*(.84+strands*.14);
        #endif
        vec4 mirror=mirrorMatrix*vec4(wp,1.);
        vec2 coord=mirror.xy/mirror.w*.5+.5;
        vec3 reflection=texture2D(echoMap,coord+noise*vec2(.03,.11)).rgb;
        float wake=abs(abs(x-lane+.09*longWave)-.81);
        float hot=smoothstep(-13.,-.65,ahead)*(1.-smoothstep(-1.55,.04,ahead));
        vec3 colour=vec3(.012,.024,.062)+.54*reflection;
        colour+=mix(vec3(.075,.28,.49),vec3(.86,.47,.24),.5+.5*longWave)*pow(strands,4.);
        colour+=vec3(.58,1.5,2.6)*hot*(.1+speed*.018)*exp(-wake*6.);
        #ifdef TOUR_ROAD
          float d=abs(abs(x)-7.15);
          vec3 rim=mix(vec3(.08,1.,1.63),vec3(1.29,.43,.12),.45+.45*sin(.11*s));
          colour+=rim*(exp(-d*3.)*.36+1.-smoothstep(.026,.059+fwidth(x),d));
          colour+=vec3(1.4,.48,.14)*dissolve*(1.-dissolve)*(.6+strands);
          colour+=vec3(.06,.19,.33)*exp(-abs(abs(x)-6.72)*16.);
        #endif
        gl_FragColor=vec4(colour,fade*min(.93,fog+exp(-abs(x-lane)*.6-abs(ahead)*.39)));
      }`
  })
  const veil=new T.Mesh(packed??current(),mist)
  veil.renderOrder=4
  group.add(veil)
  // Bundles open out into the air in front and unravel behind the driver.
  // Shared simulation time makes the weave reverse during each time slip.
  const geo=new T.InstancedBufferGeometry()
  const pairs=[],sides=[],triangles=[],keys=[]
  const steps=tour?276:460
  for(let i=0;i<=steps;i++){
    pairs.push(0,0,0,0,0,0)
    sides.push(-1,1)
    const j=i*2
    if(i)triangles.push(j-2,j-1,j,j,j-1,j+1)
  }
  const mobile=matchMedia('(pointer:coarse)').matches
  geo.instanceCount=mobile?67:tour?84:113
  for(let i=0;i<geo.instanceCount;i++){
    keys.push((i%2?1:-1),Math.abs(Math.sin(i*21.1)*753.41)%1,i*2.39996,i%5===0?1:0)
  }
  const set=(name,values,n)=>geo.setAttribute(name,new T.Float32BufferAttribute(values,n))
  set('position',pairs,3);set('side',sides,1)
  set('flow',pairs.map(()=>0),3)
  geo.setIndex(triangles)
  geo.setAttribute('key',new T.InstancedBufferAttribute(new Float32Array(keys),4))
  const silk=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float side;
      attribute vec4 key;
      attribute vec3 flow;
      uniform float travel,phase,collapse;
      uniform vec3 well;
      varying vec4 v;
      varying vec3 colour;
      void main(){
        float s=flow.z;
        float ahead=s-travel;
        float seed=key.z;
        float theta=s*.123-phase*.96+seed*.021;
        float lift=smoothstep(8.,53.,ahead)+smoothstep(3.,21.,-ahead);
        float arc=theta+key.y*2.1;
        float x=key.x*(.23+key.y*${tour?'6.76':'4.9'});
        float h=-.11-.42*key.y;
        float edge=key.w;
        float wave=.37*sin(theta+key.y)+.21*sin(s*.38-phase+seed*.018);
        x+=wave+lift*1.3*sin(arc);
        h+=.32*sin(arc)+lift*1.13*cos(arc);
        if(edge>.5){
          float strand=seed*.056;
          float u=.096*s+strand*.2-phase*.66;
          x=key.x*(${tour?'6.77':'4.58'}+.45*sin(u)+.48*sin(u*2.+key.y)+.45*key.y);
          h=.14+.46*sin(u+key.y)+.13*sin(arc);
          x+=key.x*lift*(1.5+sin(arc));
          h+=lift*(1.7+cos(arc)*1.2);
        }
        float release=lift*1.3*key.y;
        h+=release*sin(seed+phase*.4);
        x+=release*cos(seed+phase*.4);
        vec3 p=position+vec3(flow.x*x,h,flow.y*x);
        float converge=${tour?`smoothstep(-46.,-1.,travel-${Math.floor(ROAD)}.+.54*max(ahead,0.))`:'smoothstep(.56,.99,collapse)'};
        p=mix(p,well,converge);
        vec4 clip=projectionMatrix*viewMatrix*vec4(p,1.);
        float width=(.012+.037*key.y*key.y+edge*.018)*max(1.,clip.w*.024);
        vec3 tangent=vec3(flow.y,0.,-flow.x);
        vec3 sideways=cross(normalize(p-cameraPosition),tangent);
        p+=side*width*sideways/max(length(sideways),.01);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        float pulse=.5+.5*sin(.35*s-phase*(2.+key.y)+seed);
        float alpha=smoothstep(-21.,-5.,ahead)*(1.-smoothstep(55.,161.,ahead))*(1.-converge);
        v=vec4(side,alpha,pulse,edge);
        colour=mix(vec3(.16,.6,1.),vec3(1.,.43,.11),smoothstep(-.58,.58,sin(seed*.17)));
      }`,
    fragmentShader:`
      varying vec4 v;
      varying vec3 colour;
      void main(){
        float core=exp(-v.x*v.x*11.);
        float hot=(core+.22*(1.-abs(v.x)))*(.17+.83*v.z*v.z);
        gl_FragColor=vec4(colour+vec3(.37)*core,clamp(v.y*hot*(.64+v.w*1.54),0.,1.));
      }`
  }))
  silk.frustumCulled=false
  silk.renderOrder=5
  group.add(silk)
  // Pin the animated ribbons to a world-space lattice. The old window
  // shifted by 1 m on a 2/3 m grid and resampled every vertex every frame.
  const stride=184/steps
  const count=tour?Math.ceil((ROAD+22)/stride)+1:0
  const points=new Float32Array(count*6),directions=new Float32Array(count*6)
  for(let i=0;i<count;i++){
    const t=Math.min(ROAD,i*stride-22),p=frame(t)
    const c=Math.cos(p.h),s=Math.sin(p.h)
    points.set([p.x,p.y,p.z,p.x,p.y,p.z],i*6)
    directions.set([c,s,t,c,s,t],i*6)
  }
  let previous=-1
  group.update=s=>{
    const base=tour?Math.max(0,Math.floor(s/stride)):Math.floor(s)-22
    if(base===previous)return
    previous=base
    if(tour){
      const first=Math.max(0,Math.floor((s-18+16)*2))
      const end=Math.min(veil.geometry.index.count/12,Math.ceil((s+116+16)*2))
      veil.geometry.setDrawRange(12*first,12*Math.max(0,end-first))
      const stop=Math.min(count,base+steps+1)
      for(const [attribute,data] of [[geo.attributes.position,points],[geo.attributes.flow,directions]]){
        attribute.array.set(data.subarray(base*6,stop*6))
        attribute.needsUpdate=true
      }
      geo.setDrawRange(0,Math.max(0,stop-base-1)*6)
      return
    }
    const {position,flow}=geo.attributes
    for(let i=0;i<=steps;i++){
      const t=Math.min(ROAD,base+i*.4)
      const p=frame(t)
      for(const j of [i*2,i*2+1]){
        position.setXYZ(j,p.x,p.y,p.z)
        flow.setXYZ(j,Math.cos(p.h),Math.sin(p.h),t)
      }
    }
    position.needsUpdate=flow.needsUpdate=true
  }
  return group
}
