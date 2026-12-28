import {caldera} from './caldera.js'
import * as T from 'three'
import {frame,ROAD} from './course.js'
import {STORY} from './story/on.js'
import {boulder,maps} from './story/stone.js'
import {starlight} from './story/glow.js'
import {copies,neighbours} from '../series/tiles.js'

// One attraction field for the visible crust and the ancient instrument.
// Delay is spatial so the far side unravels before the driver's side.
export async function rift(scene,kit,u){
  const [rock,normal]=STORY?await maps().then(m=>[m.rock,m.grain]):await Promise.all(['marble_cliff_01_diffuse_1k.jpg','marble_cliff_01_normal_1k.png'].map(file=>new T.TextureLoader().loadAsync('./'+file)))
  rock.colorSpace=T.SRGBColorSpace
  for(const t of [rock,normal]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=STORY?8:4}
  caldera(scene,u,rock,normal)
  const material=new T.ShaderMaterial({
    uniforms:{...u,rock:{value:rock},grain:{value:normal}},side:T.DoubleSide,
    vertexShader:`
      uniform vec3 well;
      uniform float phase,collapse,fold,slip;
      attribute vec3 geology;
      varying vec3 wp,p,n;
      varying float heat,code,echo;
      void main(){
        vec3 pivot=instanceMatrix[3].xyz;
        code=geology.x;
        vec3 delta=mat3(instanceMatrix)*position;
        float rnd=geology.y;
        echo=geology.z;
        // Each solid has a matching delayed copy. Offset both in object
        // space so their lighting, reflections and occlusion stay coherent.
        float rate=phase*.31+rnd*12.-echo*.7;
        float pulse=smoothstep(.09,.77,slip)*(1.-smoothstep(.0,.45,collapse));
        float signX=rnd>.5?1.:-1.;
        float lag=(.28+.72*fract(rnd*17.))*pulse;
        float shift=lag*(1.-2.*echo);
        float f=smoothstep(rnd*.42,1.,collapse);
        float drift=sin(rate)*.023;
        float angle=drift+f*(.36+rnd*1.8)+shift*signX*.23;
        mat2 spin=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
        p=delta;
        n=normalize(mat3(instanceMatrix)*normal);
        delta.xy=spin*delta.xy;
        wp=pivot+delta*(1.-f*f);
        // Hinges are rigid per island. High clusters lift and split at
        // different instants, while the driving corridor stays stationary.
        float hinge=fold*smoothstep(9.,79.,pivot.y)*signX*(.12+.36*rnd);
        mat2 tilt=mat2(cos(hinge),sin(hinge),-sin(hinge),cos(hinge));
        wp.xy=pivot.xy+tilt*(wp.xy-pivot.xy);
        wp.y+=sin(rate)*1.5+fold*max(0.,pivot.y)*.14;
        wp+=vec3(signX*12.,8.,7.*cos(19.*rnd))*shift;
        wp+=normalize(well-pivot)*(.5+.5*sin(rate))*3.6;
        vec3 orbit=well+vec3(32.*cos(rnd*51.+f*6.),15.*sin(rnd*51.+f*6.),-10.)*(1.-f);
        // On the final approach the islands arc upward before falling
        // into the well so they cannot drag across the player's path.
        wp=mix(wp,orbit,f);
        wp.y+=sin(f*3.14159)*(42.+49.*rnd);
        heat=f;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`
      varying vec3 wp,p,n;
      varying float heat,code,echo;
      uniform vec3 sunDir,well;
      uniform float dusk,phase,slip;
      uniform sampler2D rock,grain,steel,field;
      vec3 tri(sampler2D t,vec3 point,vec3 weight){
        return texture2D(t,point.zy).rgb*weight.x+texture2D(t,point.xz).rgb*weight.y+texture2D(t,point.xy).rgb*weight.z;
      }
      void main(){
        // Missing bands reveal the offset copy only where it exists in
        // the world. No frame sampling, history or screen coordinates.
        if(echo>.5){
          vec2 cut=vec2(p.y+.29*p.x-.13*p.z,p.x+p.z);
          float tear=texture2D(field,cut*vec2(.052,.009)).r;
          float band=fract(cut.x*.23+tear*.64);
          if(band>slip*(.12+.54*tear))discard;
        }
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
        if(echo>.5)col=col*.71+vec3(.052,.35,.63)*(.62+sheen*2.)*slip;
        float ash=1.-smoothstep(-108.,-8.,wp.y);
        float haze=1.-exp(-distance*(.0021+ash*.012));
        vec3 air=vec3(.068,.105,.19)+vec3(.81,.32,.11)*pow(max(0.,dot(sunDir,ray)),9.);
        gl_FragColor=vec4(mix(col,air*(1.-.86*dusk),haze),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  // The story comes closer to these rocks, and its star has to light them.
  if(STORY){
    let f=material.fragmentShader
    const swap=(a,b)=>{if(f.split(a).length!==2)throw Error('Review the story rock: '+a);f=f.replace(a,()=>b)}
    swap('vec3 tri(sampler2D t',starlight+'vec3 tri(sampler2D t')
    swap('vec3 N=normalize(a+grainN*.79);',`vec2 hx=texture2D(grain,p.zy*.37).xy-.5,hy=texture2D(grain,p.xz*.37).xy-.5,hz=texture2D(grain,p.xy*.37).xy-.5;
        grainN+=.30*(vec3(0.,hx.y,hx.x)*w.x+vec3(hy.x,0.,hy.y)*w.y+vec3(hz,0.)*w.z)*(1.-smoothstep(60.,220.,distance));
        vec3 smoothN=normalize(n);smoothN*=sign(dot(smoothN,-ray)+.0001);
        vec3 N=normalize((code>.5?a:mix(a,smoothN,.25))+grainN*.62);`)
    swap('stone*=.6+.73*strata;',`float grey=dot(stone,vec3(.33));vec3 fine=tri(rock,p*.41,w);
        vec3 broad=texture2D(rock,vec2(p.x+p.z*.8,p.y+p.z*.3)*.031).rgb;   // wide patches need one sample, not three
        stone=mix(vec3(grey),stone,.50)*(.86+.28*fine.g)*(.45+1.15*broad.g);stone=stone*stone*2.2+stone*.62;`)
    swap('*(.41+.8*mineral)*vec3(.8,.72,.69);','*(.66+.5*mineral)*vec3(.86,.80,.80);\n        float under=clamp(.62-.55*N.y,0.,1.);albedo*=1.-.42*under*under;')
    swap('float haze=1.-exp(-distance*(.0021+ash*.012));','float haze=1.-exp(-distance*(.0011+ash*.007));')
    swap('vec3 sky=vec3(.133,.21,.36)*(.78+.37*N.y);','vec3 sky=vec3(.115,.170,.285)*(.62+.52*N.y)+vec3(.19,.085,.04)*max(0.,-N.y)*(1.-dusk);')
    swap('*key*(1.-dusk*.94);','*key*(1.-dusk*.94)*mix(1.,.45,night)+fromStar(wp,N)*3.6;')
    swap('col+=vec3(1.8,.47,.085)*(heat*.53+hot*dusk*.45)*mineral;','col+=vec3(1.8,.47,.085)*(heat*.53+hot*dusk*.20)*mineral;')
    swap('col=col*.71+vec3(.052,.35,.63)*(.62+sheen*2.)*slip;','col=col*.92+vec3(.045,.26,.50)*(.07+sheen*1.5+.9*smoothstep(.04,0.,abs(band-slip*(.12+.54*tear))))*slip;')
    swap('if(echo>.5){','float band=0.,tear=0.;\n        if(echo>.5){')
    swap('float tear=texture2D','tear=texture2D')
    swap('float band=fract(cut.x*.23+tear*.64);','band=fract(cut.x*.23+tear*.9+texture2D(field,cut*vec2(.31,.07)).r*.55);')
    material.fragmentShader=f.replace('vec3 air=vec3(.068,.105,.19)','vec3 air=vec3(.050,.076,.135)')
  }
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
    add((STORY&&width<.7?'Chip':'Stratum')+Math.floor(6*rnd()),dummy.matrix,0,rnd())
  }
  // A few separated shelves leave room for the planet and the horizon.
  // Bound each island by its source mesh radius, and reserve another 20 m
  // for delayed copies and 26 m for steering and the chase camera.
  const gapAt=(x,z)=>Math.min(...path.map(p=>Math.hypot(p.x-x,p.z-z)))
  const shelves=[
    [-165,173,19],[246,76,17],[-296,-258,-17],[111,-520,48],
    [596,-286,-32],[629,147,57],[158,563,-3],[-260,506,37],
    [-641,218,1],[-623,-205,-12],[27,-652,72],[225,252,-27]
  ]
  for(const [cx,cz,cy] of shelves){
    for(let i=0;i<6;i++){
      const x=cx+(rnd()-.5)*116,z=cz+(rnd()-.5)*143
      const maxScale=(gapAt(x,z)-46)/32
      if(maxScale<.29)continue
      const width=Math.min(maxScale,.5+1.86*rnd()**2)
      const h=Math.min(maxScale,width*(.6+1.34*rnd()))
      const y=cy+(rnd()-.5)*77
      crust(x,y,z,width,h,(rnd()-.5)*.92)
      if(i===1)crust(x,y+36+h*23,z,width*.39,h*.61,2.4)
    }
  }
  for(let i=0;i<275;i++){
    const x=rnd()*1480-740,z=rnd()*1450-725
    const size=.046+rnd()**4*.68
    crust(x,66+rnd()**2*175,z,size,size*(.4+rnd()),rnd()*5)
  }
  // Dismembered rings twist around former celestial crossings.
  for(const [s,lateral,height,radius] of [[244,76,71,1.19],[1152,118,107,1.96],[1800,-96,96,1.52],[2300,106,99,1.68]]){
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
  const clusters=[]
  for(const [name,entries] of list){
    // The big islands keep their deep cracks. Only the small ones become rounded stones.
    const own=STORY&&/^Chip(\d)/.exec(name)
    const geo=own?boulder(+own[1]+1,7,21,14.5):kit.getObjectByName(name).geometry
    const at=new T.Vector3()
    for(const rows of neighbours(entries,([m])=>at.setFromMatrixPosition(m).clone(),14)){
      const count=rows.length
      const data=new Float32Array(2*count*3)
      const mesh=copies(geo,material,2*count,{margin:62,loose:()=>u.collapse.value>0})
      rows.map(j=>entries[j]).forEach(([m,k,r],i)=>{
        mesh.setMatrixAt(i,m)
        mesh.setMatrixAt(i+count,m)
        data.set([k,r,0],i*3)
        data.set([k,r,1],(i+count)*3)
      })
      mesh.geometry.setAttribute('geology',new T.InstancedBufferAttribute(data,3))
      mesh.enclose()
      mesh.count=count
      clusters.push({mesh,count})
      scene.add(mesh)
    }
  }
  return slip=>{
    const showEcho=slip>.05&&u.collapse.value<.45
    for(const {mesh,count} of clusters)mesh.count=showEcho?count*2:count
  }
}
