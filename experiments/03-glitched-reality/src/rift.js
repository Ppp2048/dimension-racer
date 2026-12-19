import {caldera} from './caldera.js'
import * as T from 'three'
import {frame,ROAD} from './course.js'

// One attraction field for the visible crust and the ancient instrument.
// Delay is spatial so the far side unravels before the driver's side.
export async function rift(scene,kit,u){
  const [rock,normal]=await Promise.all(['marble_cliff_01_diffuse_1k.jpg','marble_cliff_01_normal_1k.png'].map(file=>new T.TextureLoader().loadAsync('./'+file)))
  rock.colorSpace=T.SRGBColorSpace
  for(const t of [rock,normal]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
  caldera(scene,u,rock,normal)
  const material=new T.ShaderMaterial({
    uniforms:{...u,rock:{value:rock},grain:{value:normal}},side:T.DoubleSide,
    vertexShader:`
      uniform vec3 well;
      uniform float phase,collapse,fold;
      attribute vec2 geology;
      varying vec3 wp,p,n;
      varying float heat,code;
      void main(){
        vec3 pivot=instanceMatrix[3].xyz;
        code=geology.x;
        vec3 delta=mat3(instanceMatrix)*position;
        float rnd=geology.y;
        float rate=phase*.31+rnd*12.;
        float f=smoothstep(rnd*.42,1.,collapse);
        float drift=sin(rate)*.023;
        float angle=drift+f*(.36+rnd*1.8);
        mat2 spin=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
        p=delta;
        n=normalize(mat3(instanceMatrix)*normal);
        delta.xy=spin*delta.xy;
        wp=pivot+delta*(1.-f*f);
        // Different banks rotate around separate faults high above the line.
        float hinge=fold*smoothstep(15.,79.,wp.y)*sign(pivot.x)*(.18+.55*rnd);
        mat2 tilt=mat2(cos(hinge),sin(hinge),-sin(hinge),cos(hinge));
        wp.xy=pivot.xy+tilt*(wp.xy-pivot.xy);
        wp.y+=sin(rate)*1.5+fold*max(0.,pivot.y)*.16;
        wp.x+=hinge*(wp.y-15.)*.34;
        wp+=normalize(well-pivot)*(.5+.5*sin(rate))*3.6;
        vec3 orbit=well+vec3(32.*cos(rnd*51.+f*6.),15.*sin(rnd*51.+f*6.),-10.)*(1.-f);
        wp=mix(wp,orbit,f);
        heat=f;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`
      varying vec3 wp,p,n;
      varying float heat,code;
      uniform vec3 sunDir,well;
      uniform float dusk,phase;
      uniform sampler2D rock,grain,steel,field;
      vec3 tri(sampler2D t,vec3 point,vec3 weight){
        return texture2D(t,point.zy).rgb*weight.x+texture2D(t,point.xz).rgb*weight.y+texture2D(t,point.xy).rgb*weight.z;
      }
      void main(){
        vec3 v=wp-cameraPosition;
        float distance=length(v);
        vec3 ray=normalize(v);
        vec3 a=normalize(cross(dFdx(wp),dFdy(wp)));
        vec3 w=pow(abs(n),vec3(4.));
        w/=max(.0001,w.x+w.y+w.z);
        vec2 gx=texture2D(grain,p.zy*.093).xy-.5;
        vec2 gy=texture2D(grain,p.xz*.093).xy-.5;
        vec2 gz=texture2D(grain,p.xy*.093).xy-.5;
        vec3 grainN=vec3(0.,gx.y,gx.x)*w.x+vec3(gy.x,0.,gy.y)*w.y+vec3(gz,0.)*w.z;
        vec3 N=normalize(a+grainN*.79);
        vec3 stone=tri(rock,p*.093,w)*(.38+tri(rock,p*.024,w)*.97);
        float strata=texture2D(field,vec2(p.x+p.z,p.y*5.+p.x)*.014).r;
        stone*=.6+.73*strata;
        float mineral=texture2D(field,vec2(p.x+p.z,p.y)*.013).r;
        vec3 albedo=stone*(.41+.8*mineral)*vec3(.8,.72,.69);
        vec3 reflected=reflect(ray,N);
        float sheen=pow(1.-abs(dot(N,ray)),4.);
        float key=max(0.,dot(N,sunDir));
        float glow=pow(max(0.,dot(reflected,sunDir)),21.);
        vec3 spec=vec3(.068,.11,.17)*sheen+vec3(1.,.55,.21)*glow*.19;
        if(code>.5){
          vec3 metal=tri(steel,p*.41,w);
          albedo=code>1.5?vec3(.69,.34,.083)*metal:vec3(.11,.092,.078)*metal;
          spec*=3.3;
        }
        vec3 sky=vec3(.133,.21,.36)*(.78+.37*N.y);
        vec3 sun=vec3(2.85,1.55,.81)*key*(1.-dusk*.94);
        vec3 col=albedo*(sky+sun)+spec;
        float hot=pow(max(0.,dot(N,normalize(well-wp))),2.);
        col+=vec3(1.8,.47,.085)*(heat*.53+hot*dusk*.45)*mineral;
        float ash=1.-smoothstep(-108.,-8.,wp.y);
        float haze=1.-exp(-distance*(.0021+ash*.012));
        vec3 air=vec3(.068,.105,.19)+vec3(.81,.32,.11)*pow(max(0.,dot(sunDir,ray)),9.);
        gl_FragColor=vec4(mix(col,air*(1.-.86*dusk),haze),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  let seed=488
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const path=[]
  for(let s=0;s<ROAD;s+=4)path.push(frame(s))
  const list=new Map(),dummy=new T.Object3D()
  function add(name,matrix,code,r){
    if(!list.has(name))list.set(name,[])
    list.get(name).push([matrix.clone(),code,r])
  }
  function crust(x,y,z,width,h,tilt){
    dummy.position.set(x,y,z)
    dummy.rotation.set(tilt,rnd()*6,(rnd()-.5)*.69)
    dummy.scale.set(width,h,width)
    dummy.updateMatrix()
    add('Stratum'+Math.floor(6*rnd()),dummy.matrix,0,rnd())
  }
  for(let i=0;i<171;i++){
    const x=rnd()*1030-515,z=rnd()*1010-505
    const gap=Math.min(...path.map(p=>Math.hypot(p.x-x,p.z-z)))
    if(gap<56||Math.hypot(x,z)>565)continue
    const size=Math.min((gap-19)*.032,.63+3.2*rnd()**2)
    const h=size*(.6+1.9*rnd())
    const clearing=z<140&&Math.abs(x+45)<103
    const y=clearing?-73:-39+(rnd()**2)*97
    crust(x,y,z,size,h,(rnd()-.5)*.78)
    if(i%9===0)crust(x+8,y+42+h*16,z,size*.42,h*.49,2.4)
  }
  for(let i=0;i<380;i++){
    const x=rnd()*850-425,z=rnd()*850-425
    const size=.036+rnd()**4*.52
    crust(x,34+rnd()**2*168,z,size,size*(.4+rnd()),rnd()*5)
  }
  // Dismembered rings twist around former celestial crossings.
  for(const [s,lateral,height,radius] of [[158,10,22,1.23],[738,52,56,2.46],[1080,-31,38,1.65],[1520,56,62,2.1]]){
    const p=frame(s,lateral)
    const hub=new T.Object3D()
    hub.position.set(p.x,p.y+height,p.z)
    hub.rotation.set(.18,-p.h+.22,-.42,'YXZ')
    hub.scale.setScalar(radius)
    hub.updateMatrix()
    for(let j=0;j<12;j++){
      if([3,6,8,9,10].includes(j))continue
      const angle=j*Math.PI/6
      dummy.position.set(Math.cos(angle)*rnd()*5,Math.sin(angle)*rnd()*4,rnd()*8)
      dummy.rotation.set(rnd()*.17,rnd()*.2,angle)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      dummy.matrix.premultiply(hub.matrix)
      const delay=rnd()
      add('Arch',dummy.matrix,1,delay);add('Inlay',dummy.matrix,2,delay)
    }
  }
  for(const [name,entries] of list){
    const geo=kit.getObjectByName(name).geometry
    geo.setAttribute('geology',new T.InstancedBufferAttribute(new Float32Array(entries.flatMap(([,k,r])=>[k,r])),2))
    const mesh=new T.InstancedMesh(geo,material,entries.length)
    entries.forEach(([m],i)=>mesh.setMatrixAt(i,m))
    mesh.frustumCulled=false
    scene.add(mesh)
  }
}
