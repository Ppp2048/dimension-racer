import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {rival} from '../series/story/rival.js'
import {driver} from '../series/story/driver.js'
import {emerald} from '../series/story/paint.js'
import {GATE,PARKED,gusts,stream,within} from './lines.js'

const mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
// This world keeps a mask in the picture's alpha, so light that is added must leave it alone.
const glow={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,transparent:true,depthWrite:false}
const haze={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,transparent:true,depthWrite:false}
const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),m=new T.Matrix4()

/** On this world's road: nose along it, wheels on the slope and the camber. */
const standing=app=>(root,s,offset,yaw,lean=0,lift=0)=>{
  const p=app.road(s,offset),r=app.at(s),a=r.a+yaw,c=Math.cos(yaw),k=Math.sin(yaw)
  z.set(-Math.sin(a),-(r.g*c+r.b*k),Math.cos(a)).normalize();x.set(Math.cos(a),r.b*c-r.g*k,Math.sin(a)).normalize()
  y.crossVectors(z,x).normalize();x.crossVectors(y,z);m.makeBasis(x,y,z);root.quaternion.setFromRotationMatrix(m);if(lean)root.rotateZ(lean)
  root.position.set(p.x,p.y+lift,p.z)
}
const lampSpot=()=>{
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64)
  for(const [at,a] of [[0,1],[.10,.62],[.32,.12],[1,0]])f.addColorStop(at,`rgba(${Math.round(255*a)},${Math.round(246*a)},${Math.round(226*a)},1)`)
  g.fillStyle=f;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
/** Two headlamps with a will of their own, and the light they lay on the road. */
function lamps(app,root){
  const heads=new Map(),box=new T.Box3(),found=new T.Box3();root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert()
  const mid=[-1,1].map(()=>[0,0,0,0]),p=new T.Vector3()
  root.traverse(o=>{if(o.isMesh&&o.material.name==='Head'){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);const c=mid[p.x<0?0:1];c[0]+=p.x;c[1]+=p.y;c[2]=Math.min(c[2],p.z);c[3]++;c[4]=(c[4]||0)+p.z}if(!heads.has(o.material))heads.set(o.material,o.material.color.clone());found.union(box.setFromObject(o).applyMatrix4(inv))}})
  if(found.isEmpty())found.set(new T.Vector3(-.75,.55,-2.1),new T.Vector3(.75,.7,-2))
  const flare=new T.SpriteMaterial({map:lampSpot(),...glow,color:0,fog:false,toneMapped:false}),y0=(found.min.y+found.max.y)/2
  const spots=[-1,1].map(k=>{const s=new T.Sprite(flare);const c=mid[k<0?0:1];s.position.set(c[3]?c[0]/c[3]:k*.7,c[3]?c[1]/c[3]:y0,(c[3]?c[2]*.35+c[4]/c[3]*.65:found.min.z)-.03);s.scale.setScalar(1.7);root.add(s);return s})
  // A pool of light that lies on the road itself, however it bends.
  const N=26,geo=new T.PlaneGeometry(1,1,6,N),P=geo.attributes.position,mat=new T.ShaderMaterial({...glow,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{power:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float power;varying vec2 u;void main(){
      float far=u.y*24.,w=.62+far*.085,x=(u.x-.5)*9.;
      float two=exp(-pow((x-.62)/w,2.))+exp(-pow((x+.62)/w,2.));
      float a=two*smoothstep(0.,.09,u.y)*exp(-far*.105)*(1.-smoothstep(.72,1.,u.y))*(1.-smoothstep(.36,.5,abs(u.x-.5)));
      gl_FragColor=vec4(vec3(1.,.93,.80)*a*power,1.);}`})
  const pool=new T.Mesh(geo,mat);pool.frustumCulled=false;pool.visible=false;pool.name='Lamp light';app.scene.add(pool)
  let power=0
  return {spots,pool,
    set(k){power=k;for(const [h,own] of heads){h.emissiveIntensity=2.6*k;h.color.copy(own).multiplyScalar(.05+.95*k)}flare.color.setScalar(1.25*k)},
    lay(t){
      pool.visible=root.visible&&power>.02;if(!pool.visible)return
      mat.uniforms.power.value=.44*power;const c=Math.cos(t.yaw),k=Math.sin(t.yaw)
      for(let j=0,i=0;j<=N;j++)for(let q=0;q<7;q++,i++){const u=q/6-.5,f=2.0+24*(1-j/N),l=u*9,p=app.road(t.s+f*c-l*k,t.offset+l*c+f*k);P.setXYZ(i,p.x,p.y+.045,p.z)}
      P.needsUpdate=true
    }}
}

/** What a car in the air leaves on the ground: the higher it is, the wider and the fainter. */
function under(app,root){
  const N=8,M=5,geo=new T.PlaneGeometry(1,1,M-1,N-1),P=geo.attributes.position,mat=new T.ShaderMaterial({...haze,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{dark:{value:0},soft:{value:1}},
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float dark,soft;varying vec2 u;void main(){float r=length(max(abs(u)-vec2(.50-.30*soft,.66-.30*soft),0.)/vec2(.50+.30*soft,.34+.30*soft));gl_FragColor=vec4(.012,.016,.012,dark*(1.-smoothstep(0.,1.,r)));}'})
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=2;mesh.name='Shade';app.scene.add(mesh)
  return {mesh,lay(t){
    const h=Math.max(0,t.h||0);mesh.visible=root.visible&&h>.04;if(!mesh.visible)return
    const wide=1.35+.22*h,long=2.7+.24*h,c=Math.cos(t.yaw),k=Math.sin(t.yaw);mat.uniforms.dark.value=.74*smooth(.04,.35,h)*Math.exp(-h*.20);mat.uniforms.soft.value=Math.min(1,.25+h*.25)
    for(let j=0,i=0;j<N;j++)for(let q=0;q<M;q++,i++){const l=(q/(M-1)*2-1)*wide,f=(1-j/(N-1)*2)*long,p=app.road(t.s+f*c-l*k,t.offset+l*c+f*k);P.setXYZ(i,p.x,p.y+.05,p.z)}
    P.needsUpdate=true
  }}
}

/** Vijay: your own car under black paint. Rain is all it ever took. */
export async function vijay(app){
  const car=await app.loadCar(app.model),{root}=car,place=standing(app),wash={value:0},into={value:new T.Matrix4()},glass=[]
  root.name='Vijay';root.visible=false;app.scene.add(root)
  const seen=new Set()
  root.traverse(o=>{
    if(!o.isMesh)return
    for(const s of [o.material].flat()){
      if(seen.has(s)||!s.isMeshStandardMaterial)continue
      seen.add(s);const name=s.name||''
      if(s.transparent){glass.push([s,s.color.clone(),new T.Color(.006,.008,.010),s.opacity,Math.max(s.opacity,.74)]);continue}
      if(name==='Head')continue
      const paint=/Pearl|Paint|Piano|Clear carbon/.test(name),before=s.onBeforeCompile
      s.onBeforeCompile=(shader,r)=>{
        before?.call(s,shader,r);shader.uniforms.washed=wash;shader.uniforms.intoCar=into
        shader.vertexShader='uniform mat4 intoCar;varying vec3 onCar;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n onCar=(intoCar*modelMatrix*vec4(transformed,1.)).xyz;')
        shader.fragmentShader=`uniform float washed;varying vec3 onCar;
          float wsHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
          float wsNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wsHash(i),wsHash(i+vec2(1,0)),f.x),mix(wsHash(i+vec2(0,1)),wsHash(i+vec2(1,1)),f.x),f.y);}
          `+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
          {
            // It lets go from the roof down, faster where the water has found a way.
            float along=onCar.z+onCar.x*.7,thread=wsNoise(vec2(along*11.,onCar.y*1.1))*.62+wsNoise(vec2(along*31.,onCar.y*2.3))*.38;
            float line=1.62-washed*2.35+(thread-.5)*.62*smoothstep(0.,.12,washed)*(1.-smoothstep(.9,1.,washed));
            float black=1.-smoothstep(-.015,.02+.03*thread,onCar.y-line);
            float film=black<.99?exp(-max(0.,onCar.y-line)*9.):0.;
            float grey=dot(diffuseColor.rgb,vec3(.3,.5,.2));
            // Underneath: the same car after everything you have put it through.
            float dust=smoothstep(.42,.8,wsNoise(onCar.zy*vec2(3.1,5.))*.6+wsNoise(onCar.zx*9.)*.4+.30*(1.-smoothstep(.15,.75,onCar.y)));
            float scrape=smoothstep(.80,.93,wsNoise(vec2(onCar.y*46.+onCar.z*2.,onCar.z*1.3)))*smoothstep(.35,.5,onCar.y)*(1.-smoothstep(.72,.9,onCar.y))*smoothstep(.76,.86,abs(onCar.x));
            vec3 tired=mix(diffuseColor.rgb*.86,vec3(.105,.082,.058),dust*.30);tired=mix(tired,vec3(.30,.30,.29),scrape*${paint?'.75':'.0'});
            vec3 ink=${paint?'vec3(.0065,.0070,.0085)':'vec3(.004+grey*.15)'};
            diffuseColor.rgb=mix(tired,ink,max(black,film*.72));
            ${paint?`roughnessFactor=mix(mix(roughnessFactor,.62,dust*.7),.27,black);metalnessFactor=mix(metalnessFactor*(1.-dust*.8),.35,black);`:'roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.5),dust);'}
          }`)
        if(paint)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          {
            // Dents: one in the front wing, one in the door. Both are yours.
            vec3 a=onCar-vec3(-.86,.62,-1.25),b=onCar-vec3(-.88,.66,.35),c=onCar-vec3(.86,.60,1.35);float k=smoothstep(.15,.6,washed);
            normal=normalize(normal+k*(exp(-dot(a,a)*26.)*vec3(sin(a.z*23.),cos(a.y*19.),.2)+exp(-dot(b,b)*34.)*vec3(cos(b.y*21.),sin(b.z*17.),.1)+exp(-dot(c,c)*30.)*vec3(sin(c.y*25.),cos(c.z*21.),.2))*.34);
          }`)
      }
      s.userData.key=(paint?'paint':'part')+'-washing'
    }
  })
  app.world.tag(root)
  // Black lacquer keeps the shape of what it mirrors and very little of its light.
  for(const s of seen)if(s.userData.key){const lit=s.onBeforeCompile;s.onBeforeCompile=(shader,r)=>{lit.call(s,shader,r);shader.fragmentShader=shader.fragmentShader.replace('vec3 canopy=min(textureLod(valdoraCube,reflected,roughnessFactor*6.).rgb,vec3(4.));','vec3 canopy=min(textureLod(valdoraCube,reflected,roughnessFactor*6.).rgb,vec3(4.))*mix(vec3(.36,.42,.50),vec3(1.),smoothstep(.3,.8,washed));').replace('#include <aomap_fragment>',`#include <aomap_fragment>
          {float sky=mix(.42,.72,smoothstep(.2,.8,washed));reflectedLight.indirectSpecular*=sky;
          #ifdef USE_CLEARCOAT
            clearcoatSpecularIndirect*=sky;
          #endif
          }`)};const k=s.userData.key;s.customProgramCacheKey=()=>'valdora-flow|'+k;s.needsUpdate=true}
  const t=rival(car,place),light=lamps(app,root),hide=t.hide;light.set(0)
  return Object.assign(t,{wheel:driver(),lights:light.set,
    hide(){hide();light.pool.visible=false},
    /** 0 is black, 1 is your car. */
    wash(k){wash.value=k;for(const [s,own,ink,a,b] of glass){s.color.lerpColors(ink,own,smooth(.1,.7,k));s.opacity=mix(b,a,smooth(.1,.7,k))}},
    pose(dt,brake=false){place(root,t.s,t.offset,t.yaw,t.lean);car.update(t.speed,t.steer,brake,dt);root.updateMatrixWorld();into.value.copy(root.matrixWorld).invert();light.lay(t)}})
}

/** Tara, in green. She has a height as well, for as long as she is in the air. */
export async function tara(app){
  const car=await app.loadCar('zonda'),{root}=car,place=standing(app)
  root.name='Tara';root.visible=false;emerald(root);app.scene.add(root);app.world.tag(root)
  const t=rival(car,place),light=lamps(app,root),shade=under(app,root),hide=t.hide
  return Object.assign(t,{h:0,nose:0,lights:light.set,hide(){hide();light.pool.visible=shade.mesh.visible=false},
    pose(dt,brake=false){place(root,t.s,t.offset,t.yaw,t.lean,t.h);if(t.nose)root.rotateX(t.nose);car.update(t.speed,t.steer,brake,dt);root.updateMatrixWorld();light.lay(t);shade.lay(t);if(t.h>.05)light.pool.visible=false}})
}

/** Chakri: whole when they arrive, and light when they go. */
export async function chakri(app){
  const car=await app.loadCar('nocturne'),{root}=car,place=standing(app),edge=new T.Plane(new T.Vector3(0,0,1),1e5)
  root.name='Chakri';root.visible=false
  root.traverse(o=>{if(!o.isMesh)return;for(const s of [o.material].flat()){if(s.name==='Pearl'){s.color.setHex(0xe8a400);s.emissive?.setHex(0)}if(/^(Pearl|Carbon|Forged|Glass|Steel)/.test(s.name)&&s.isMeshStandardMaterial)s.clippingPlanes=[edge]}})
  app.renderer.localClippingEnabled=true;app.scene.add(root);app.world.tag(root)
  const t=rival(car,place),light=lamps(app,root),shade=under(app,root),hide=t.hide,count=900,g=new T.BufferGeometry(),P=new Float32Array(count*3),R=new Float32Array(count*3)
  let seed=9,after=9;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<count;i++){P.set([(rnd()-.5)*1.9,.15+rnd()**1.4*1.1,(rnd()-.5)*4.5],i*3);R.set([rnd(),rnd(),rnd()],i*3)}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('rnd',new T.BufferAttribute(R,3))
  const dust=new T.Points(g,new T.ShaderMaterial({...glow,uniforms:{gone:{value:0},after:{value:0},px:{value:1}},
    vertexShader:`attribute vec3 rnd;uniform float gone,after,px;varying float a;
      void main(){float born=clamp((position.z+2.25)/4.5,0.,1.),age=max(0.,gone-born)*.28+after;
        vec3 p=position+vec3((rnd.x-.5)*3.4,(rnd.y-.2)*2.2,-9.*(.35+rnd.z))*(1.-exp(-age*2.6));
        p.y+=sin(age*5.+rnd.x*6.)*.12;a=step(born,gone)*exp(-age*(1.6+2.2*rnd.y));
        vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*(.018+.05*rnd.z*rnd.z)/-v.z,1.,14.);}`,
    fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(2.4,1.6,.8)*exp(-r*r*3.)*a,1.);}'}))
  dust.frustumCulled=false;dust.visible=false;app.scene.add(dust);const nose=new T.Vector3(),at=new T.Vector3()
  return Object.assign(t,{h:0,nose:0,wheel:driver(),lights:light.set,hide(){hide();light.pool.visible=shade.mesh.visible=false;dust.visible=false},
    pose(dt,brake=false){place(root,t.s,t.offset,t.yaw,t.lean,t.h);if(t.nose)root.rotateX(t.nose);car.update(t.speed,t.steer,brake,dt);root.updateMatrixWorld();light.lay(t);shade.lay(t);if(t.h>.05)light.pool.visible=false},
    dissolve(gone,dt){
      const u=dust.material.uniforms
      if(gone<=0){after=0;edge.constant=1e5;edge.normal.set(0,0,1);dust.visible=false;return}
      if(gone>=1)after+=dt;else after=0
      nose.set(0,0,1).transformDirection(root.matrixWorld);at.set(0,.5,-2.4+4.8*gone).applyMatrix4(root.matrixWorld);edge.normal.copy(nose);edge.constant=-nose.dot(at)
      if(gone<1||!dust.userData.held){dust.position.copy(root.position);dust.quaternion.copy(root.quaternion)}
      dust.userData.held=gone>=1;dust.visible=after<2.4;light.set(1-smooth(0,.25,gone));if(gone>=1){root.visible=false;light.pool.visible=false}
      u.gone.value=gone;u.after.value=after;u.px.value=app.renderer.domElement.height*app.camera.projectionMatrix.elements[5]
    }})
}

// ---- Rann Kaka, and a letter
const between=(a,b,r0,r1,seg=14)=>{const d=new T.Vector3().subVectors(b,a),g=new T.CylinderGeometry(r1,r0,d.length(),seg,3);g.translate(0,d.length()/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));return g.translate(a.x,a.y,a.z)}
const v=(...p)=>new T.Vector3(...p)
/** One smooth tube along a curve, its thickness given at each point: for a sleeve and what is in it. */
const limb=(points,radii,seg=28,rows=36)=>{
  const c=new T.CatmullRomCurve3(points,false,'centripetal'),g=new T.TubeGeometry(c,rows,1,seg),p=g.attributes.position,q=new T.Vector3()
  for(let j=0;j<=rows;j++){
    c.getPointAt(j/rows,q);const u=c.getUtoTmapping(j/rows)*(radii.length-1),i=Math.min(radii.length-2,Math.floor(u)),f=u-i,r=radii[i]+(radii[i+1]-radii[i])*f*f*(3-2*f)
    for(let k=0;k<=seg;k++){const n=j*(seg+1)+k,w=r*(1+(radii.fold||0)*Math.sin(j*1.7+2.2*Math.sin(k/seg*6.283)));p.setXYZ(n,q.x+(p.getX(n)-q.x)*w,q.y+(p.getY(n)-q.y)*w,q.z+(p.getZ(n)-q.z)*w)}
  }
  g.computeVertexNormals()
  // The seam down the back is one line, not two.
  const m=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*(seg+1),b=a+seg;q.set(m.getX(a)+m.getX(b),m.getY(a)+m.getY(b),m.getZ(a)+m.getZ(b)).normalize();m.setXYZ(a,q.x,q.y,q.z);m.setXYZ(b,q.x,q.y,q.z)}
  return g
}
/** An old hand: palm, four fingers bent round a sheet of paper, and a thumb on top. +y is away from the wrist. */
function hand(){
  const parts=[],ball=(p,r)=>parts.push(new T.SphereGeometry(r,14,10).translate(p.x,p.y,p.z))
  parts.push(new RoundedBoxGeometry(.088,.098,.034,4,.015).translate(0,.054,0),between(v(0,-.03,0),v(0,.03,0),.027,.033))
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.0225,long=[.036,.042,.039,.030][i],a=v(u,.098,.002),b=v(u*1.04,.098+long,.012),c=v(u*1.02,.098+long*1.5,.036),d=v(u,.098+long*1.35,.058)
    for(const [p,q,r,s] of [[a,b,.0112,.0102],[b,c,.0102,.0094],[c,d,.0094,.0082]])parts.push(between(p,q,r,s));ball(a,.0118);ball(b,.0108);ball(c,.0098);ball(d,.0083)
  }
  const a=v(-.040,.030,.008),b=v(-.060,.068,.030),c=v(-.042,.102,.050);parts.push(between(a,b,.0155,.0128),between(b,c,.0125,.0102));ball(a,.0160);ball(b,.0130);ball(c,.0104)
  return mergeGeometries(parts.map(g=>{const n=g.index?g.toNonIndexed():g;n.deleteAttribute('uv');n.deleteAttribute('uv1');return n}))
}
function letterFace(){
  const c=document.createElement('canvas');c.width=256;c.height=340;const g=c.getContext('2d');g.fillStyle='#efe5cd';g.fillRect(0,0,256,340)
  let seed=5;const r=()=>(seed=seed*16807%2147483647)/2147483647
  g.strokeStyle='#8fa4b8';g.lineWidth=1;for(let y=44;y<330;y+=20){g.beginPath();g.moveTo(8,y);g.lineTo(248,y);g.stroke()}
  g.strokeStyle='#27304f';g.lineWidth=2;for(let y=40;y<250;y+=20){let px=18;g.beginPath();g.moveTo(px,y);const end=y<50?120:200+r()*38;while(px<end){px+=5+r()*5;g.quadraticCurveTo(px-3,y-9*r(),px,y-2*r());if(r()<.17){px+=7;g.moveTo(px,y)}}g.stroke()}
  // At the bottom a small girl has drawn a lorry.
  g.strokeStyle='#c8402c';g.lineWidth=4;g.strokeRect(70,272,74,36);g.strokeRect(144,284,30,24);g.beginPath();g.arc(92,312,9,0,7);g.arc(156,312,9,0,7);g.stroke()
  g.strokeStyle='#0002';g.lineWidth=2;for(const y of [113,226]){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
/** Parked facing the way you came, engine off, so their window is towards you. */
export async function kaka(app){
  const car=await app.loadCar('hybrid'),{root}=car,place=standing(app),off=new Set()
  root.name='Rann Kaka';root.visible=false
  root.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&o.material.name==='Pearl'){const s=o.material;s.color.setHex(0x2c4f5c);s.roughness=.56;s.metalness=.12;if('clearcoat' in s){s.clearcoat=.25;s.clearcoatRoughness=.4}}if(o.isMesh)for(const s of [o.material].flat())if(/^(Head|Tail|Lamp|Light)/.test(s.name)&&s.emissive)off.add(s)})
  // Engine off, lamps off: only glass.
  for(const s of off)s.color.multiplyScalar(.22)
  // The arm: rolled shirt sleeve, a forearm that has worked, and the letter.
  const shirt=new T.MeshStandardMaterial({color:0xd2c4a4,roughness:.92,emissive:0x2a2114}),skin=new T.MeshStandardMaterial({color:0x8d6a50,roughness:.6,emissive:0x1b110b}),face=letterFace(),paper=new T.MeshStandardMaterial({map:face,roughness:.86,side:T.DoubleSide,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.20})
  const arm=new T.Group(),fore=new T.Group();arm.name='Arm'
  // Shoulder, elbow on the sill, and a chest in the dark behind them, so that somebody is holding it.
  const inside=new T.MeshStandardMaterial({color:0x2f2a22,roughness:.95}),chest=new T.Mesh(new T.SphereGeometry(1,28,20).scale(.17,.27,.15).translate(-.44,-.10,.07),inside)
  const fold=(r,k)=>Object.assign(r,{fold:k}),upper=new T.Mesh(limb([v(-.40,.10,.09),v(-.27,.085,.055),v(-.13,.030,.018),v(-.035,-.004,.002),v(.006,.026,0)],fold([.088,.080,.069,.064,.056],.035)),shirt)
  const sleeve=new T.Mesh(limb([v(0,-.012,0),v(0,.03,0),v(0,.065,0),v(0,.098,0)],fold([.050,.058,.055,.052],.02)),shirt),roll=new T.Mesh(new T.TorusGeometry(.047,.010,12,32).rotateX(Math.PI/2).translate(0,.096,0),shirt)
  const forearm=new T.Mesh(limb([v(0,.07,0),v(0,.13,0),v(0,.19,0),v(0,.25,0),v(0,.325,.001)],[.042,.045,.038,.029,.025]),skin)
  const palm=new T.Mesh(hand(),skin);palm.position.y=.285
  const page=new T.PlaneGeometry(.195,.260,10,14),Q=page.attributes.position,flat=Float32Array.from(Q.array),letter=new T.Mesh(page,paper);letter.position.set(-.004,.475,.054)
  fore.add(sleeve,forearm,roll,palm,letter);arm.add(chest,upper,fore);root.add(arm)
  app.scene.add(root);app.world.tag(root)
  const t=rival(car,place),hide=t.hide,sill=v(.92,1.02,.10)
  // Find the side window: the widest point of the glass at the height of an elbow.
  {const p=new T.Vector3();root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert();let top=0,wide=0
    root.traverse(o=>{if(!o.isMesh||!/Glass|glass|Window/.test(o.material.name||''))return;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i+=3){p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);if(p.x>.45&&Math.abs(p.z-.1)<.45){top=Math.max(top,p.y);wide=Math.max(wide,p.x)}}})
    if(wide)sill.set(wide+.02,Math.min(1.12,top-.20),.12)}
  arm.position.copy(sill);arm.scale.setScalar(1.28)
  return Object.assign(t,{sill,arm,
    park(){t.show(PARKED.s,PARKED.x,0);t.yaw=Math.PI-.10},hide(){hide()},
    /** salute 0 to 1 is the hand going up to the brow; wind keeps the paper alive. */
    pose(dt,time=0,salute=0){
      place(root,t.s,t.offset,t.yaw,0);car.update(0,0,false,0);for(const s of off)s.emissiveIntensity=0
      const wave=salute>0?.10*Math.sin(time*7)*(1-salute)*salute*4:0
      arm.rotation.set(0,-.25,0);fore.rotation.set(-.18-.30*salute+wave,.35*salute,mix(-.62,.10,salute)+.03*Math.sin(time*1.7))
      for(let i=0;i<Q.count;i++){const px=flat[i*3],py=flat[i*3+1],k=(py+.10)*2.2+(px*.6);Q.setZ(i,.030*Math.sin(px*13+.6)+k*.05*(Math.sin(time*9-py*17+px*8)+.6*Math.sin(time*13.7+px*21)))}
      Q.needsUpdate=true;page.computeVertexNormals();root.updateMatrixWorld()
    }})
}

/** The forest's breath, made visible: a rope of leaves in the wind, a hand above the road. */
export function leaves(app){
  const COUNT=620,AHEAD=92,g=new T.InstancedBufferGeometry(),P=new Float32Array(COUNT*4),R=new Float32Array(COUNT*4);let seed=5;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  // One leaf, folded along its vein.
  g.setAttribute('position',new T.Float32BufferAttribute([-1,1].flatMap(d=>[[0,0,-1],[d*.47,.15,-1],[0,0,1],[d*.47,.15,-1],[d*.47,.15,1],[0,0,1]].flat()),3))
  for(let i=0;i<COUNT;i++)R.set([rnd(),rnd(),rnd(),rnd()],i*4)
  const spot=new T.InstancedBufferAttribute(P,4).setUsage(T.DynamicDrawUsage);g.setAttribute('spot',spot);g.setAttribute('rnd',new T.InstancedBufferAttribute(R,4));g.instanceCount=COUNT
  const mat=new T.ShaderMaterial({...haze,side:T.DoubleSide,uniforms:{clock:{value:0},sun:{value:new T.Vector3(.35,.8,.45).normalize()}},
    vertexShader:`attribute vec4 spot,rnd;uniform float clock;uniform vec3 sun;varying vec2 at;varying vec4 tint;
      mat3 spin(vec3 a,float t){a=normalize(a);float c=cos(t),s=sin(t),k=1.-c;return mat3(c+a.x*a.x*k,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s,a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.z*a.y*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k);}
      void main(){
        mat3 r=spin(rnd.xyz-.5,clock*(3.+6.*rnd.w)+rnd.x*40.);vec3 p=r*position*(.085+.105*rnd.y)*mix(1.,1.7,smoothstep(22.,80.,distance(cameraPosition,spot.xyz))),n=r*vec3(position.x*.6,1.,0.);
        at=position.xz;vec3 wp=spot.xyz+p;
        vec3 leaf=rnd.z<.26?vec3(.30,.46,.07):rnd.z<.80?vec3(1.05,.66,.10):vec3(.82,.30,.07);
        // Light comes through a leaf nearly as well as off it.
        float face=dot(normalize(n),sun);tint=vec4(leaf*(.55+.95*max(face,0.)+.85*max(-face,0.)),spot.w);
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:`varying vec2 at;varying vec4 tint;void main(){float w=.46*(1.-at.y*at.y)*(1.-.28*at.y),e=w-abs(at.x);if(e<0.)discard;gl_FragColor=vec4(tint.rgb*(1.-.35*smoothstep(.05,.0,abs(at.x))),tint.a);}`})
  const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;mesh.name='Breath';app.scene.add(mesh)
  // The air they ride on: sun in the dust, thickest in the middle, running up the road ahead of you.
  const ROWS=56,WIDE=9,air=new T.BufferGeometry(),A=new Float32Array(ROWS*WIDE*3),B=new Float32Array(ROWS*WIDE*3),index=[]
  for(let i=0;i<ROWS-1;i++)for(let j=0;j<WIDE-1;j++){const a=i*WIDE+j;index.push(a,a+1,a+WIDE,a+1,a+WIDE+1,a+WIDE)}
  const place=new T.BufferAttribute(A,3).setUsage(T.DynamicDrawUsage),way=new T.BufferAttribute(B,3).setUsage(T.DynamicDrawUsage);air.setAttribute('position',place);air.setAttribute('way',way);air.setIndex(index)
  const dust=new T.ShaderMaterial({...glow,side:T.DoubleSide,uniforms:{clock:{value:0},ride:{value:0}},
    vertexShader:'attribute vec3 way;varying vec3 at;void main(){at=way;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 at;uniform float clock,ride;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){
        float s=mod(at.y,512.)-clock*13.,x=at.x+.22*(n(vec2(at.y*.12,3.))-.5);
        float wisp=n(vec2(x*3.1,s*.16))*.6+n(vec2(x*7.5+9.,s*.33))*.4,body=exp(-x*x*2.6);
        float a=body*smoothstep(.30,.85,wisp)*at.z;
        gl_FragColor=vec4(vec3(1.,.72,.30)*a*(.34+.22*ride),a);}`})
  const stripe=new T.Mesh(air,dust);stripe.frustumCulled=false;stripe.visible=false;stripe.renderOrder=3;stripe.name='Breath air';app.scene.add(stripe)
  function lay(from,ride,t){
    dust.uniforms.clock.value=t;dust.uniforms.ride.value=ride
    for(let i=0;i<ROWS;i++){
      const s=from-4+(AHEAD+4)*(i/(ROWS-1))**1.35,mid=stream(s),fade=(within(s)?1:Math.max(0,1-Math.min(...gusts.map(([a,b])=>s<a?a-s:s-b))/14))*smooth(AHEAD,AHEAD-34,s-from)*smooth(-4,3,s-from)
      for(let j=0;j<WIDE;j++){const x=(j/(WIDE-1)*2-1)*1.45,p=app.road(s,mid+x),k=(i*WIDE+j)*3;A[k]=p.x;A[k+1]=p.y+.16+.10*(1-x*x/2.2);A[k+2]=p.z;B[k]=x;B[k+1]=s;B[k+2]=fade}
    }
    place.needsUpdate=way.needsUpdate=true
  }
  const list=Array.from({length:COUNT},(_,i)=>({s:-1e4,on:false,v:9+9*R[i*4],a:R[i*4+1]*6.283,r:.12+.98*R[i*4+2]**1.5,turn:1.6+2.4*R[i*4+3]}))
  return {mesh,hide(){mesh.visible=stripe.visible=false},
    /** me is your car; free is how the leaves part round it. */
    update(dt,me,t,ride=0){
      if(!within(me.s+AHEAD)&&!within(me.s+20)&&!within(me.s-9)){mesh.visible=stripe.visible=false;for(const l of list)l.on=false;return}
      mesh.visible=stripe.visible=true;lay(me.s,ride,t);mat.uniforms.clock.value=t
      for(let i=0;i<COUNT;i++){
        const l=list[i];l.s+=(l.v+me.speed*.35)*dt
        if(!l.on||l.s<me.s-9||l.s>me.s+AHEAD+8){l.s=l.on&&l.s<me.s?me.s+AHEAD*(.55+.45*Math.random()):me.s-6+(AHEAD+6)*Math.random();l.on=true}
        const swing=l.a+t*l.turn,deep=within(l.s)?1:0;let x=stream(l.s)+Math.cos(swing)*l.r,h=.62+.52*Math.sin(swing)*l.r+.10*Math.sin(t*3+l.a)
        // They go round you, not through you.
        const by=smooth(3.6,1.9,Math.abs(l.s-me.s)),side=x-me.offset;if(by>0){const out=Math.sign(side||1);x=mix(x,me.offset+out*Math.max(1.22,Math.abs(side)),by);h=mix(h,Math.max(h,1.0+.35*Math.sin(l.a)),by*.6)}
        const p=app.road(l.s,x),a=deep*smooth(AHEAD,AHEAD-22,l.s-me.s)*smooth(-9,-5,l.s-me.s)
        P[i*4]=p.x;P[i*4+1]=p.y+Math.max(.06,h);P[i*4+2]=p.z;P[i*4+3]+=(a-P[i*4+3])*Math.min(1,dt*7)
      }
      spot.needsUpdate=true
    },
    show(s,on){mesh.visible=stripe.visible=on;if(on){lay(s-6,1,0);for(let i=0;i<COUNT;i++){const p=app.road(s+i*.1,0);P.set([p.x,p.y+1,p.z,1],i*4)}spot.needsUpdate=true}}}
}

/** Water with a car coming through it: a sheet torn open, then drops. */
export function water(app){
  const count=3200,g=new T.BufferGeometry(),P=new Float32Array(count*3),R=new Float32Array(count*3);let seed=31;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<count;i++){const a=rnd()*6.283,r=Math.sqrt(rnd());P.set([Math.cos(a)*r*1.35,Math.sin(a)*r*.95,(rnd()-.5)*2.6],i*3);R.set([rnd(),rnd(),rnd()],i*3)}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('rnd',new T.BufferAttribute(R,3))
  const mat=new T.ShaderMaterial({...haze,uniforms:{age:{value:0},px:{value:1},way:{value:new T.Vector3()},light:{value:1}},
    vertexShader:`attribute vec3 rnd;uniform float age,px;uniform vec3 way;varying float a,big;
      void main(){float late=rnd.z*.35,t=max(0.,age-late);vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
        vec3 out_=(modelMatrix*vec4(position,0.)).xyz;vec3 vel=way*(.45+.95*rnd.x)+out_*(1.4+2.2*rnd.y)+vec3(0.,1.6*rnd.y,0.);
        float drag=1.-exp(-t*1.5);wp+=vel*drag/1.5;wp.y-=4.6*t*t*(.55+.45*rnd.x);
        big=step(.93,rnd.y);a=step(late,age)*(1.-smoothstep(.55,1.5,t))*(big>.5?.10:.75);
        vec4 q=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(px*(big>.5?.8+2.4*t:.035+.13*rnd.x*rnd.x*rnd.x)/-q.z,1.,190.);}`,
    fragmentShader:'uniform float light;varying float a,big;void main(){float r=length(gl_PointCoord-.5)*2.;float k=big>.5?pow(max(0.,1.-r),1.6):1.-smoothstep(.45,1.,r);gl_FragColor=vec4(vec3(.50,.57,.58)*light,k*a);}'})
  const mesh=new T.Points(g,mat);mesh.frustumCulled=false;mesh.visible=false;app.scene.add(mesh);let on=false
  return {mesh,throw(p,way){mesh.position.copy(p);mesh.lookAt(p.x+way.x,p.y,p.z+way.z);mat.uniforms.way.value.copy(way);mat.uniforms.age.value=0;on=true},
    update(dt){if(on&&(mat.uniforms.age.value+=dt)>2)on=false;mesh.visible=on;mat.uniforms.px.value=app.renderer.domElement.height*app.camera.projectionMatrix.elements[5]*.5},hide(){on=false;mesh.visible=false}}
}
/** Sparks and dust where metal meets metal. */
export function sparks(app){
  const count=260,g=new T.BufferGeometry(),P=new Float32Array(count*3),R=new Float32Array(count*3);let seed=77;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<count;i++)R.set([rnd()-.5,rnd(),rnd()-.5],i*3);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('rnd',new T.BufferAttribute(R,3))
  const mat=new T.ShaderMaterial({...glow,uniforms:{age:{value:9},px:{value:1},way:{value:new T.Vector3()}},
    vertexShader:`attribute vec3 rnd;uniform float age,px;uniform vec3 way;varying float a;void main(){vec3 p=(modelMatrix*vec4(0.,0.,0.,1.)).xyz+(way*(.3+.8*rnd.y)+vec3(rnd.x*9.,rnd.y*4.4,rnd.z*9.))*(1.-exp(-age*2.4))/2.4;p.y-=4.9*age*age;
      a=exp(-age*(2.2+3.*rnd.y));vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(px*.030/-q.z,1.,9.);}`,
    fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(3.,1.7,.6)*exp(-r*r*3.)*a,1.);}'})
  const mesh=new T.Points(g,mat);mesh.frustumCulled=false;mesh.visible=false;app.scene.add(mesh)
  return {mesh,throw(p,way){mesh.position.copy(p);mat.uniforms.way.value.copy(way);mat.uniforms.age.value=0},update(dt){const u=mat.uniforms;u.age.value+=dt;mesh.visible=u.age.value<1.4;u.px.value=app.renderer.domElement.height*app.camera.projectionMatrix.elements[5]*.5}}
}

/** The last gate is a window with the morning on the other side. */
export function morning(app){
  const mat=new T.ShaderMaterial({...glow,side:T.DoubleSide,uniforms:{on:{value:0},time:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float on,time;varying vec2 u;void main(){
      vec2 p=(u-.5)*vec2(2.,2.);float arch=1.-smoothstep(.80,1.,length(vec2(p.x,max(0.,p.y+.1)*1.02)));arch*=smoothstep(-1.,-.86,p.y);
      vec2 g=abs(fract(vec2(u.x*3.,u.y*2.6+.08))-.5);float bars=smoothstep(.5,.455,g.x)*smoothstep(.5,.462,g.y);
      vec3 c=mix(vec3(1.25,.86,.50),vec3(1.05,1.10,1.12),smoothstep(-.7,.8,p.y));
      gl_FragColor=vec4(c*arch*(.30+.70*bars)*on*1.5,1.);}`})
  const pane=new T.Mesh(new T.PlaneGeometry(9.6,7.6),mat);pane.name='Morning';pane.frustumCulled=false;pane.visible=false;app.scene.add(pane)
  const reach=new T.Mesh(new T.PlaneGeometry(1,1,2,30),new T.ShaderMaterial({...glow,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:mat.uniforms,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float on;varying vec2 u;void main(){float x=abs(u.x-.5)*2.;vec2 g=abs(fract(vec2(u.x*3.,u.y*7.))-.5);float bars=smoothstep(.5,.42,g.x)*smoothstep(.5,.43,g.y);gl_FragColor=vec4(vec3(1.1,.80,.50)*on*.42*(1.-smoothstep(.72,1.,x))*exp(-u.y*3.2)*(.45+.55*bars),1.);}`}))
  reach.frustumCulled=false;reach.visible=false;app.scene.add(reach);const Q=reach.geometry.attributes.position;let laid=null
  return {pane,set(on,time){
    pane.visible=reach.visible=on>.002;mat.uniforms.on.value=on;mat.uniforms.time.value=time
    if(laid===app.scene||!pane.visible)return
    laid=app.scene;const s=GATE-1.2,p=app.road(s,0),r=app.at(s);pane.position.set(p.x,p.y+3.5,p.z);pane.rotation.set(0,-r.a,0)
    for(let i=0;i<Q.count;i++){const col=i%3,row=Math.floor(i/3),q=app.road(s-52*(1-row/30),(col-1)*4.2);Q.setXYZ(i,q.x,q.y+.05,q.z)}Q.needsUpdate=true
  }}
}
