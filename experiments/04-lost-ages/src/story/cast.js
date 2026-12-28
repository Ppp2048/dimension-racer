import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {END,height} from '../desert.js'
import {rival} from '../../series/story/rival.js'
import {HELMET,buried} from './lines.js'

const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
/** On the sand exactly as your own car stands on it. */
function place(root,s,x,yaw,lean){
  const fx=Math.sin(yaw),fs=Math.cos(yaw)
  const grade=(height(x+fx*1.4,s+fs*1.4)-height(x-fx*1.4,s-fs*1.4))/2.8,cross=(height(x+fs,s-fx)-height(x-fs,s+fx))*.5
  root.position.set(x,height(x,s)+.04,-s);root.rotation.set(Math.atan(grade),-yaw,Math.atan(cross)+lean,'YXZ')
}

// ---- sand on bodywork
/** Sand lies on a car the way it really does: first the flat tops and ledges, then the flanks from below. */
export function dusted(root,grains){
  const u={sdCover:{value:0},sdInv:{value:new T.Matrix4()},sdMap:{value:grains}},done=new Set()
  root.traverse(o=>{
    if(!o.isMesh||!o.geometry.attributes.normal)return
    for(const m of [o.material].flat()){
      if(done.has(m)||!m.isMeshStandardMaterial)continue
      done.add(m)
      const before=m.onBeforeCompile,key=m.customProgramCacheKey===T.Material.prototype.customProgramCacheKey?String(before):m.customProgramCacheKey()
      m.customProgramCacheKey=()=>key+'|sand'
      m.onBeforeCompile=(shader,r)=>{
        before?.call(m,shader,r);Object.assign(shader.uniforms,u)
        shader.vertexShader='uniform mat4 sdInv;varying vec3 sdAt,sdUp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sdAt=(sdInv*modelMatrix*vec4(transformed,1.)).xyz;sdUp=mat3(modelMatrix)*normal;')
        shader.fragmentShader='uniform sampler2D sdMap;uniform float sdCover;varying vec3 sdAt,sdUp;\n'+shader.fragmentShader
          .replace('#include <lights_physical_fragment>',`
            float sdN=texture2D(sdMap,sdAt.xz*.31+sdAt.y*.21).g*.6+texture2D(sdMap,sdAt.xz*1.3+sdAt.y*vec2(.9,.4)).g*.4;
            float sdUpward=normalize(sdUp).y;if(!gl_FrontFacing)sdUpward=-sdUpward;
            float sdLow=1.-smoothstep(.12,.95,sdAt.y);
            float sdA=smoothstep(1.02-1.25*sdCover,1.30-1.25*sdCover,max(sdUpward,0.)*.62+(sdN-.38)*1.15+sdLow*.55*sdCover+.10)*smoothstep(0.,.08,sdCover)*step(-.35,sdUpward);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.300,.150)*(.72+.75*texture2D(sdMap,sdAt.xz*4.7+sdAt.y*3.1).g),sdA);
            diffuseColor.a=mix(diffuseColor.a,1.,sdA);
            roughnessFactor=mix(roughnessFactor,.96,sdA);metalnessFactor*=1.-sdA;
            #include <lights_physical_fragment>
            #ifdef USE_CLEARCOAT
              material.clearcoat*=1.-sdA;
            #endif`)
      }
      m.needsUpdate=true
    }
  })
  return {u,set(cover){u.sdCover.value=cover;root.updateMatrixWorld();u.sdInv.value.copy(root.matrixWorld).invert()}}
}

/** Rann Kaka's All-Terrain: the car from the garage, sun-bleached, and half given back to the desert. */
export async function kaka(stage){
  const car=await stage.loadCar('hybrid'),{root}=car,own=new Map()
  root.userData.rival=true
  root.traverse(o=>{
    if(!o.isMesh)return
    o.castShadow=!o.material.transparent
    if(Array.isArray(o.material)||o.material.name!=='Pearl')return
    if(!own.has(o.material)){
      const c=o.material.clone();c.onBeforeCompile=o.material.onBeforeCompile;c.customProgramCacheKey=o.material.customProgramCacheKey
      // Lorry-yard turquoise that has stood in the sun for years.
      c.color.setHex(0x2c4f5c);c.roughness=.56;c.metalness=.12;if('clearcoat' in c){c.clearcoat=.25;c.clearcoatRoughness=.4}
      own.set(o.material,c)
    }
    o.material=own.get(o.material)
  })
  const sand=dusted(root,stage.noise)
  stage.coat?.(root);stage.scene.add(root)
  const t=rival(car,place),pose=t.pose
  t.pose=(dt,brake)=>{pose(dt,brake);sand.set(.36)}
  t.hide()
  return t
}

// ---- the kings
// A racing helmet the size of a room: shell, chin bar, a visor nobody looks out of.
function helmetShape(){
  const shell=new T.SphereGeometry(1,120,84),p=shell.attributes.position,v=new T.Vector3()
  const shape=(v,off=0)=>{
    const {x,y,z}=v,front=Math.max(0,z)
    // Egg-shaped, longer at the back; the jaw pushes forwards and narrows.
    const jaw=smooth(-.05,-.5,y)*smooth(.1,.75,z)
    v.set(x*(.86+off)*(1-.10*smooth(-.2,-1,y)-.11*jaw),y*(.96+off),z*(1.04+off)*(1+.05*(z<0?1:0))+.23*jaw)
    // The neck is open: the bottom is cut flat.
    if(v.y<-.80)v.y=-.80-(v.y+.80)*.05
    // A shallow ridge over the crown, and a lip where the visor seats.
    v.y+=.022*Math.exp(-((v.x/.07)**2))*smooth(.4,.9,v.y)
    return v
  }
  const seat=(x,y,z)=>{const a=Math.atan2(x,z),e=Math.asin(clamp(y,-1,1));return smooth(1.22,1.10,Math.abs(a))*smooth(-.24,-.18,e)*smooth(.52,.44,e)}
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);const s=seat(v.x,v.y,v.z);shape(v);v.multiplyScalar(1-.045*s);p.setXYZ(i,v.x,v.y,v.z)
  }
  shell.computeVertexNormals()
  const visor=new T.SphereGeometry(1,72,24,Math.PI/2-1.16,2.32,Math.PI/2-.485,.70),q=visor.attributes.position
  for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);shape(v);v.multiplyScalar(.985);q.setXYZ(i,v.x,v.y,v.z)}
  visor.computeVertexNormals()
  const pivots=[-1,1].map(s=>new T.CylinderGeometry(.10,.115,.05,28).rotateZ(Math.PI/2).translate(s*.868,.10,.26))
  const vents=[-1,1].flatMap(s=>[0,1,2].map(i=>new T.BoxGeometry(.05,.022,.05).translate(s*(.10+.085*i),-.50-.012*i,1.19-.034*i*i)))
  return {shell,visor,trim:mergeGeometries([...pivots,...vents])}
}
export function kings(stage){
  const stone=stage.hewn(),up=new T.Vector3(0,1,0),out=[]
  buried.forEach((b,i)=>{
    const o=stage.carved(stage.statues,'Pharaoh'+(i%3===1&&!b.helmet?'B':''),stone,210),g=new T.Group()
    g.add(o);g.scale.setScalar(b.k)
    g.position.set(b.x,height(b.x,b.s)-b.sunk*b.k,-b.s);g.rotation.set(b.lean*.7,b.turn,b.lean,'YXZ')
    if(b.helmet){
      const {shell,visor,trim}=helmetShape()
      // Black, scuffed by years of sand, dust lying on the crown. Nobody at home.
      const black=new T.MeshPhysicalMaterial({color:0x060607,roughness:.5,metalness:0,clearcoat:.55,clearcoatRoughness:.30,envMapIntensity:1.05})
      const glass=new T.MeshPhysicalMaterial({color:0x020203,roughness:.07,metalness:.1,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2.2})
      const edge=new T.MeshStandardMaterial({color:0x17171a,roughness:.55,metalness:.4})
      const h=new T.Group();h.name='Vijay’s helmet'
      for(const [geo,m] of [[shell,black],[visor,glass],[trim,edge]]){const x=new T.Mesh(geo,m);x.castShadow=x.receiveShadow=true;h.add(x)}
      h.position.set(0,27.6,-.05);h.scale.setScalar(5.55);h.rotation.x=.10
      g.add(h);const dust=dusted(h,stage.noise);stage.coat?.(h);g.updateMatrixWorld(true);dust.set(.36)
      g.userData.helmet=h
    }
    g.traverse(x=>{x.updateMatrix()});stage.scene.add(g);out.push(g)
  })
  return {at:(to=new T.Vector3())=>out[buried.indexOf(HELMET)].userData.helmet.getWorldPosition(to),show(s){out.forEach((g,i)=>{g.visible=Math.abs(s-buried[i].s)<620})}}
}

// ---- the sand that covers the car
/** A drift that grows round a car standing still. Same sand, same grain, same light as the ground it grows from. */
export function drift(stage){
  const W=64,L=84,half=[6.5,8.5],geo=new T.PlaneGeometry(1,1,W,L),mesh=new T.Mesh(geo,stage.sand)
  geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array((W+1)*(L+1)*3).fill(1),3))
  mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.visible=false;stage.scene.add(mesh)
  const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv,shape=new Float32Array(p.count),base=new Float32Array(p.count)
  let at=null,was=-1
  // The dune as it is drawn: its own points and its own shade, so the drift has no edge where it runs out into it.
  const beds=new Map(),up=new Float32Array(p.count*3)
  function bed(x,s){
    if(!beds.size)stage.scene.traverse(o=>{if(o.isMesh&&o.material===stage.sand&&o.userData.s!==undefined){const q=o.geometry.attributes.position;beds.set(Math.floor((q.getX(0)+1)/240)+':'+Math.round((-q.getZ(0)-200)/200),o.geometry.attributes)}})
    const g=beds.get(Math.floor(x/240)+':'+Math.floor(s/200));if(!g)return null
    const u=(x-Math.floor(x/240)*240)/2,v=(200-(s-Math.floor(s/200)*200))/2,i=Math.min(119,Math.floor(u)),j=Math.min(99,Math.floor(v)),a=u-i,b=v-j,k=j*121+i
    // Each square is two triangles, split the way a plane splits them.
    const w=a+b<1?[[k,1-a-b],[k+1,a],[k+121,b]]:[[k+122,a+b-1],[k+1,1-b],[k+121,1-a]]
    const mixed=f=>w.reduce((n,[i,c])=>n+c*f(i),0)
    return [mixed(i=>g.position.getY(i)),mixed(i=>g.color.getX(i)),mixed(i=>g.normal.getX(i)),mixed(i=>g.normal.getY(i)),mixed(i=>g.normal.getZ(i))]
  }
  const bump=(x,z)=>.10*Math.sin(x*2.1+z*.9)+.07*Math.sin(x*1.1-z*2.4+1.2)
  // Metres of extra sand, in the car's own directions: the wind comes from the left and a little behind.
  function heap(x,z){
    const a=Math.abs(x+.05)-.86,b=Math.abs(z)-2.05,out=Math.hypot(Math.max(a,0),Math.max(b,0)),within=Math.min(0,Math.max(a,b))
    const lee=smooth(-1.1,1.1,x),side=.78-.32*lee,tail=Math.exp(-(((x-2.6)/2.4)**2)-(((z+.8)/3.4)**2))*.30
    const near=(out>0?Math.exp(-((out/(1.75-.6*lee))**2)):Math.exp(within*2.2))*side
    return Math.max(0,near*(1+bump(x,z))+tail*(1+2*bump(z,x)))*smooth(1,.72,Math.max(Math.abs(x)/half[0],Math.abs(z)/half[1]))
  }
  return {
    settle(d){
      at={x:d.x,s:d.s,h:d.h};was=-1
      const c=Math.cos(d.h),k=Math.sin(d.h)
      for(let j=0;j<=L;j++)for(let i=0;i<=W;i++){
        const q=j*(W+1)+i,a=(i/W*2-1)*half[0],b=(1-j/L*2)*half[1],x=d.x+a*c+b*k,s=d.s-a*k+b*c
        const g=bed(x,s);shape[q]=heap(a,b);base[q]=g?g[0]:height(x,s);const c1=g?g[1]:1;geo.attributes.color.setXYZ(q,c1,1-(1-c1)*.904,1-(1-c1)*.809);up.set(g?g.slice(2):[0,1,0],q*3);p.setX(q,x);p.setZ(q,-s);uv.setXY(q,x*.24,s*.24)
      }
    },
    /** 0 is bare ground, 1 is a car that has been here a long time. */
    grow(k){
      mesh.visible=!!at&&k>.004
      if(!mesh.visible||Math.abs(k-was)<.0015)return
      was=k
      for(let i=0;i<p.count;i++)p.setY(i,base[i]-.05+Math.min(shape[i]*(.35+.65*k)*smooth(0,.35,k),.05+shape[i]*k*1.25)+.05*smooth(0,.08,shape[i]*k))
      geo.computeVertexNormals()
      for(let i=0;i<p.count;i++){const c=smooth(.0,.16,shape[i]*k),x=mix(up[i*3],n.getX(i),c),y=mix(up[i*3+1],n.getY(i),c),z=mix(up[i*3+2],n.getZ(i),c),l=Math.hypot(x,y,z)||1;n.setXYZ(i,x/l,y/l,z/l)}
      p.needsUpdate=n.needsUpdate=uv.needsUpdate=geo.attributes.color.needsUpdate=true
    }}
}

// ---- Purba's kite: red paper, crossed sticks, a rag tail. It flies wherever the voice is.
export function patang(stage){
  const g=new T.Group(),sheet=new T.PlaneGeometry(2.3,2.3,10,10).rotateZ(Math.PI/4),p=sheet.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,-.09*x*x)}
  sheet.computeVertexNormals()
  const paper=new T.MeshStandardMaterial({color:0xb3120c,roughness:.8,side:T.DoubleSide,emissive:0x5a0502,emissiveIntensity:1.1,fog:false})
  const wood=new T.MeshStandardMaterial({color:0x5b3d1f,roughness:.8,fog:false})
  const sticks=mergeGeometries([new T.CylinderGeometry(.022,.022,3.2,8),new T.TorusGeometry(2.4,.02,8,24,1.36).rotateZ(Math.PI/2-.68).translate(0,-1.75,.02)])
  const knots=[],tail=new T.Group()
  g.add(new T.Mesh(sheet,paper),new T.Mesh(sticks,wood),tail)
  for(let i=0;i<9;i++){const k=new T.Mesh(new T.PlaneGeometry(.34,.17,2,1),paper);knots.push(k);tail.add(k)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true})
  const cord=new T.Line(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(24*3),3)),new T.LineBasicMaterial({color:0xd8b890,transparent:true,opacity:.5}))
  cord.frustumCulled=false;g.visible=cord.visible=false;stage.scene.add(g,cord)
  const at=new T.Vector3()
  return {group:g,at,
    show(on){g.visible=cord.visible=on},
    /** x and s are where it is flying, lift is how high it has climbed above that. */
    fly(x,s,time,lift=0){
      const ground=height(x,s)
      at.set(x+1.5*Math.sin(time*.9)+.5*Math.sin(time*2.7),ground+8.5+lift+.9*Math.sin(time*1.3),-s+.8*Math.sin(time*1.1))
      g.position.copy(at);g.rotation.set(-.42+.12*Math.sin(time*1.9),.25*Math.sin(time*.7),.22*Math.sin(time*1.6),'YXZ')
      knots.forEach((k,i)=>{const a=time*4.2-i*.62;k.position.set(.16*i*Math.sin(a)*.5,-1.75-.42*i,-.13*i+.10*Math.sin(a*.8)*i*.4);k.rotation.set(0,a*.7,.5*Math.cos(a))})
      const c=cord.geometry.attributes.position
      for(let i=0;i<24;i++){const k=i/23;c.setXYZ(i,at.x+(x-1.5-at.x)*k,at.y+(ground-at.y)*(1-(1-k)*(1-k*.55)),at.z+(-s+5-at.z)*k)}
      c.needsUpdate=true
    }}
}

// ---- dust behind his car, as behind yours
export function plume(stage,most=230){
  const quad=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry();geo.index=quad.index;geo.attributes.position=quad.attributes.position
  const born=new Float32Array(most*4).fill(-99),way=new Float32Array(most*4)
  const A=new T.InstancedBufferAttribute(born,4),B=new T.InstancedBufferAttribute(way,4);geo.setAttribute('born',A);geo.setAttribute('way',B);geo.instanceCount=most
  const u={now:{value:0},dust:{value:stage.noise}}
  const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 born,way;uniform float now;varying vec2 at;varying float a,pick;
      void main(){float t=now-born.w;at=position.xy;pick=way.w;a=step(0.,t)*smoothstep(0.,.10,t)*exp(-t*1.25)*step(t,3.4);
        vec3 c=born.xyz+way.xyz*(1.-exp(-t*1.7))/1.7+vec3(0.,.35*t,0.);
        vec4 v=viewMatrix*vec4(c,1.);float turn=way.w*6.28+t*.5,size=1.5+6.4*(1.-exp(-t*1.05));
        v.xy+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*position.xy*size;a*=smoothstep(2.,9.,-v.z);gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D dust;varying vec2 at;varying float a,pick;
      void main(){float r=length(at)*2.,n=texture2D(dust,at*.6+pick*3.7).g;float k=a*smoothstep(1.,.0,r+.42*(.5-n))*(.35+.9*n);
        if(k<.003)discard;
        // Lit from the sun's side, and shaded underneath by its own dust.
        gl_FragColor=vec4(vec3(.74,.335,.130)*(.58+.42*n+.26*at.y-.14*at.x),k*.36);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}))
  m.frustumCulled=false;m.renderOrder=6;stage.scene.add(m)
  let next=0,due=0
  return {update(time,dt,t){
    u.now.value=time;if(!t.here||!t.root.visible||t.speed<4)return
    due+=dt*Math.min(66,t.speed*1.9);const hard=smooth(4,30,t.speed)
    while(due>1){
      due--;const side=Math.random()<.5?-1:1,x=t.offset+side*.85*Math.cos(t.yaw)-1.7*Math.sin(t.yaw),s=t.s-1.7*Math.cos(t.yaw)-side*.85*Math.sin(t.yaw)
      born.set([x,height(x,s)+.2,-s,time-Math.random()*dt],next*4)
      way.set([(Math.random()-.5)*3+side*1.2,(.6+1.8*Math.random())*hard,(-t.speed*.16)*-1+(Math.random()-.5)*2,Math.random()],next*4);next=(next+1)%most
    }
    A.needsUpdate=B.needsUpdate=true
  }}
}

// ---- green light through the mouth of the gate, and what smells like rain
export function beyond(stage){
  const lamp=new T.PointLight(0xb2d6bd,0,120,1.7);lamp.position.set(0,20,-(END-34));stage.scene.add(lamp)
  const glow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{power:{value:0},clock:{value:0},dust:{value:stage.noise}},
    vertexShader:'varying vec2 at;varying float away;void main(){at=position.xy*2.;vec4 v=modelViewMatrix*vec4(position,1.);away=length(v.xyz);gl_Position=projectionMatrix*v;}',
    fragmentShader:`uniform float power,clock;uniform sampler2D dust;varying vec2 at;varying float away;
      void main(){
        vec2 q=at-vec2(0.,-.42);float r=length(q*vec2(1.,1.15)),a=atan(q.y,q.x);
        float shaft=texture2D(dust,vec2(a*.42,clock*.012)).g*texture2D(dust,vec2(a*1.1+.3,.4-clock*.018)).g*2.6;
        // Shafts in the dust. Near the arch you are among them, and there is only the stone and what is at the far end.
        float c=exp(-r*3.4)*(.10+.95*shaft)*smoothstep(1.,.35,r);
        gl_FragColor=vec4(vec3(.44,.74,.55)*c*power*.62*smoothstep(26.,120.,away)*exp(-away*.0021),1.);
      }`}))
  glow.scale.set(74,62,1);glow.position.set(0,33,-(END-9));glow.renderOrder=7;glow.visible=false;stage.scene.add(glow)
  // The far end of the passage: grey daylight, wet leaves, and rain falling across it.
  const far=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{power:{value:0},clock:{value:0},dust:{value:stage.noise}},
    vertexShader:'varying vec2 at;void main(){at=position.xy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float power,clock;uniform sampler2D dust;varying vec2 at;
      void main(){
        float r=length((at-vec2(0.,-.18))*vec2(1.,1.12)),open=smoothstep(.62,.30,r);
        float leaf=texture2D(dust,at*vec2(.62,.50)+.2).g*.6+texture2D(dust,at*1.7+.6).g*.4;
        float up=smoothstep(-.55,.45,at.y),stem=smoothstep(.60,.72,texture2D(dust,vec2(at.x*.9+.13,.31)).g);
        float fall=texture2D(dust,vec2(at.x*7.+at.y*.5,at.y*.35+clock*1.6)).g;
        vec3 c=mix(vec3(.16,.30,.17),vec3(.78,.92,.84),smoothstep(.36,.70,leaf*.8+up*.42))*(1.-.62*stem)*(.86+.34*smoothstep(.62,.80,fall));
        gl_FragColor=vec4((c*open*1.05+vec3(.46,.66,.54)*exp(-r*r*5.2)*.34*smoothstep(1.,.5,r))*power,1.);
      }`}))
  far.scale.set(17,13,1);far.position.set(0,height(0,END+92)+5.2,-(END+92));far.renderOrder=6;far.visible=false;stage.scene.add(far)
  // Streaks of the first rain, blown out through the opening.
  const n=360,P=new Float32Array(n*6),R=new Float32Array(n*8)
  for(let i=0;i<n;i++){const r=[Math.random(),Math.random(),Math.random()];for(const e of [0,1])R.set([...r,e],(i*2+e)*4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('seed',new T.BufferAttribute(R,4))
  const rain=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock:{value:0},amount:{value:0},eye:{value:new T.Vector3()}},
    vertexShader:`attribute vec4 seed;uniform float clock;uniform vec3 eye;varying float a;
      void main(){vec3 box=vec3(16.,9.,26.),v=vec3(-1.2,-15.-5.*seed.x,5.);
        vec3 p=seed.xyz*box+v*clock;p=mod(p-eye+box*.5,box)-box*.5+eye;p-=v*.026*seed.w;a=(1.-seed.w)*.8+.2;
        a*=smoothstep(13.,6.,length(p-eye));
        // There is a roof from the lips of the mouth to the far end.
        a*=1.-smoothstep(${(END-30).toFixed(1)},${(END-22).toFixed(1)},-p.z)*step(-p.z,${(END+92).toFixed(1)});gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'uniform float amount;varying float a;void main(){gl_FragColor=vec4(vec3(.42,.60,.44)*a*amount*.5,1.);}'}))
  rain.frustumCulled=false;rain.visible=false;rain.renderOrder=8;stage.scene.add(rain)
  return {set(power,wet,time,eye){
    lamp.intensity=power*230;far.visible=power>.003;far.material.uniforms.power.value=power;far.material.uniforms.clock.value=time;glow.visible=power>.003;glow.material.uniforms.power.value=power;glow.material.uniforms.clock.value=time
    rain.visible=wet>.01;const u=rain.material.uniforms;u.clock.value=time;u.amount.value=wet;u.eye.value.copy(eye)
  }}
}
