import {collapse,SHADOW} from './collapse.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {frame} from '../course.js'
import {rival} from '../../series/story/rival.js'
import {pass} from './lines.js'
import {glow} from './glow.js'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const spot=(s,x,y,to)=>{const p=frame(s,x);return to.set(p.x,p.y+y,p.z)}

/** Chakri's Supra. The same car as the one in the garage, with its own paint. */
export async function supra(stage){
  const car=await stage.loadCar('nocturne'),{root}=car,edge=new T.Plane(new T.Vector3(0,0,1),1e5),own=new Map()
  // Its headlamps are its own: the light on the road belongs to the player's car.
  root.userData.rival=true
  root.traverse(o=>{
    o.castShadow=false
    if(!o.isMesh)return
    const dress=m=>{
      if(own.has(m))return own.get(m)
      const c=m.clone();c.clippingPlanes=[edge];if(m.onBeforeCompile)c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey
      own.set(m,c);return c
    }
    // Lamps and wheels are found again by name, so only the bodywork is dressed.
    if(!Array.isArray(o.material)&&o.material.name==='Pearl'){o.material=dress(o.material);o.material.color.setHex(0xe8a400);if(o.material.emissive)o.material.emissive.setHex(0);return}
    if(!Array.isArray(o.material)&&/^(Pearl|Carbon|Forged|Glass|Steel)/.test(o.material.name))o.material=dress(o.material)
  })
  stage.renderer.localClippingEnabled=true
  car.shadowMat.opacity=.28
  stage.scene.add(root)
  const place=(root,s,x,yaw,lean)=>{
    const p=frame(s,x)
    root.position.set(p.x,p.y+.23,p.z);root.rotation.set(p.pitch,-p.h-yaw,lean,'YXZ')
  }
  const chakri=rival(car,place),nose=new T.Vector3(),at=new T.Vector3()
  // The light the car comes apart into, front to back, as it goes through a gap in time.
  const count=900,g=new T.BufferGeometry(),P=new Float32Array(count*3),R=new Float32Array(count*3)
  let seed=9;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<count;i++){P.set([(rnd()-.5)*1.9,.15+rnd()**1.4*1.1,(rnd()-.5)*4.5],i*3);R.set([rnd(),rnd(),rnd()],i*3)}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('rnd',new T.BufferAttribute(R,3))
  const dust=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{gone:{value:0},after:{value:0},px:{value:1}},
    vertexShader:`attribute vec3 rnd;uniform float gone,after,px;varying float a;
      void main(){float born=clamp((position.z+2.25)/4.5,0.,1.),age=max(0.,gone-born)*.28+after;
        vec3 p=position+vec3((rnd.x-.5)*3.4,(rnd.y-.2)*2.2,-9.*(.35+rnd.z))*(1.-exp(-age*2.6));
        p.y+=sin(age*5.+rnd.x*6.)*.12;a=step(born,gone)*exp(-age*(1.6+2.2*rnd.y));
        vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*(.018+.05*rnd.z*rnd.z)/-v.z,1.,14.);}`,
    fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(3.2,2.1,1.05)*exp(-r*r*3.)*a,1.);}`}))
  dust.frustumCulled=false;dust.visible=false;stage.scene.add(dust)
  let after=9
  return Object.assign(chakri,{
    /** 0 is a whole car, 1 is none of it. */
    dissolve(gone,dt){
      const u=dust.material.uniforms
      if(gone<=0){after=0;edge.constant=1e5;edge.normal.set(0,0,1);dust.visible=false;return}
      if(gone>=1)after+=dt;else after=0
      root.updateWorldMatrix(true,false)
      // The cut runs from the nose backwards: everything ahead of it is already light.
      nose.set(0,0,1).transformDirection(root.matrixWorld);at.set(0,.5,-2.4+4.8*gone).applyMatrix4(root.matrixWorld)
      edge.normal.copy(nose);edge.constant=-nose.dot(at)
      root.visible=chakri.here&&gone<1
      dust.visible=after<2.4
      if(gone<1||!dust.userData.held){dust.position.copy(root.position);dust.quaternion.copy(root.quaternion)}
      dust.userData.held=gone>=1
      u.gone.value=gone;u.after.value=after;u.px.value=stage.renderer.domElement.height*stage.camera.projectionMatrix.elements[5]
    }})
}

/** A cast bronze bell with its yoke, as it hung in the village on the pass. */
function bellShape(){
  const v=(x,y)=>new T.Vector2(x,y)
  const cup=new T.LatheGeometry([v(.40,.05),v(.47,.0),v(.505,.02),v(.49,.10),v(.43,.21),v(.375,.36),v(.345,.52),v(.33,.66),v(.30,.76),v(.21,.83),v(.09,.86),v(.001,.862)],96)
  const inside=new T.LatheGeometry([v(.40,.05),v(.355,.22),v(.31,.4),v(.285,.62),v(.22,.74),v(.001,.77)],64);inside.scale(-1,1,1)
  const bands=[[.437,.205,.012],[.352,.49,.010],[.337,.60,.010],[.503,.035,.012]].map(([r,y,t])=>new T.TorusGeometry(r,t,10,96).rotateX(Math.PI/2).translate(0,y,0))
  const crown=[0,1,2,3].map(i=>new T.TorusGeometry(.085,.024,10,24,Math.PI).rotateY(i*Math.PI/4).translate(0,.85,0))
  const tongue=[new T.CylinderGeometry(.018,.022,.62,12).translate(0,.44,0),new T.SphereGeometry(.07,24,16).translate(0,.10,0)]
  const beam=[new T.BoxGeometry(1.24,.17,.15).translate(0,1.03,0),new T.BoxGeometry(.6,.10,.17).translate(0,1.16,0)]
  const straps=[-.13,.13].map(x=>new T.BoxGeometry(.035,.36,.19).translate(x,1.02,0))
  const plain=list=>mergeGeometries(list.map(g=>{const n=g.index?g.toNonIndexed():g;n.deleteAttribute('uv');return n}))
  return {bronze:plain([cup,inside,...bands,...crown,...tongue]),wood:plain(beam),iron:plain(straps)}
}
export function bell(stage){
  const {bronze,wood,iron}=bellShape(),group=new T.Group()
  // Bronze that has stood in the rain: bright where it is rubbed, green in the grooves.
  const metal=new T.MeshStandardMaterial({color:0x9a6a36,metalness:1,roughness:.42})
  metal.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 own;').replace('#include <begin_vertex>','#include <begin_vertex>\nown=position;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 own;
      float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float wear(){return n3(own*vec3(7.,2.6,7.))*.55+n3(own*vec3(23.,8.,23.))*.3+n3(own*71.)*.15;}`)
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat old=smoothstep(.46,.72,wear());diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.5*n3(own*40.)),vec3(.13,.235,.19),old*.72);')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.3+.22*n3(own*31.),.85,old);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=1.-old*.8;')
  }
  group.add(new T.Mesh(bronze,metal),new T.Mesh(wood,new T.MeshStandardMaterial({color:0x4a3222,roughness:.86})),new T.Mesh(iron,new T.MeshStandardMaterial({color:0x2c2b2d,metalness:.8,roughness:.6})))
  group.scale.setScalar(4.6);group.visible=false;stage.scene.add(group)
  return {group,
    /** Across the road well ahead of you and away to the left before you get there. Returns how far across: 0 is the middle. */
    at(s,at){
      const q=pass(s,at,130);group.visible=q>-.1&&q<1.05;if(!group.visible)return 1
      const x=46-94*q;spot(at+12,x,10.5-4*Math.sin(Math.PI*clamp(q,0,1)),group.position)
      const p=frame(at+12);group.rotation.set(.5*Math.sin(q*15),-p.h+q*2.2,.72*Math.sin(q*11),'YXZ')
      return x
    }}
}

/** A marble hand from the causeway, as long as a street, its fingers trailing over the road. */
export async function hand(stage){
  const load=new T.TextureLoader(),[gltf,stone,grain]=await Promise.all([new GLTFLoader().loadAsync('./marble-hand.glb'),load.loadAsync('./marble_cliff_01_diffuse_1k.jpg'),load.loadAsync('./marble_cliff_01_normal_1k.png')])
  for(const t of [stone,grain]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}
  const material=new T.MeshPhysicalMaterial({color:0xc4bbab,roughness:.62,clearcoat:.06,clearcoatRoughness:.5})
  material.onBeforeCompile=s=>{
    s.uniforms.stone={value:stone};s.uniforms.grain={value:grain}
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 own,ownN;').replace('#include <begin_vertex>','#include <begin_vertex>\nown=position;ownN=normal;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 own,ownN;uniform sampler2D stone,grain;
      vec3 tri(sampler2D t,float k){vec3 w=pow(abs(normalize(ownN)),vec3(4.));w/=w.x+w.y+w.z;vec3 p=own*k;return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;}
      float vein(){vec3 a=tri(stone,.9);float n=tri(stone,2.7).r;float v=abs(sin(own.x*3.1+own.y*5.3-own.z*4.+n*4.6+a.g*5.));return pow(1.-v,14.);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        float wearA=tri(stone,.55).g,wearB=tri(stone,3.1).g;
        float wearC=tri(stone,8.5).g,grey=dot(tri(stone,1.7),vec3(.33));
        diffuseColor.rgb*=mix(.42,1.12,smoothstep(.15,.75,wearA))*mix(.62,1.12,smoothstep(.2,.8,wearB))*mix(.8,1.08,wearC);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.15,.17),vein()*.72);
        // Centuries of rain: soot under every overhang, runs down the sides, lichen where water stood.
        vec3 up=normalize(ownN);float under=smoothstep(.25,-.75,up.y),run=smoothstep(.42,.62,tri(stone,.4).r+.22*sin(own.z*41.+wearB*6.)*(1.-abs(up.y)));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.40,.37,.34),under*(.45+.55*grey));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.55,.48),run*(1.-abs(up.y))*.8);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.27,.17),smoothstep(.60,.72,wearA*.6+wearC*.5)*smoothstep(.1,.8,up.y)*.55);
        // Cracks, thin and dark.
        float crackle=abs(tri(stone,1.15).r-tri(stone,1.3).b-.02);diffuseColor.rgb*=mix(.35,1.,smoothstep(.0,.016,crackle));
        // Where it broke, the stone has never seen the weather.
        float raw=smoothstep(.56,.70,own.z);
        diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,1.02,.97),raw);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec3 bump=(tri(grain,2.6)-.5)*.8+(tri(grain,9.)-.5)*.5;normal=normalize(normal+(viewMatrix*vec4(bump,0.)).xyz);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.5+.45*wearB,.4,.95);')
  }
  const group=new T.Group();gltf.scene.traverse(o=>{if(o.isMesh)o.material=material})
  group.add(gltf.scene);group.scale.setScalar(21);group.visible=false;stage.scene.add(group)
  return {group,
    /** It comes in from the left, palm down, and is above and behind you as you go under. The lowest finger stays nine metres up. */
    at(s,at){
      const q=pass(s,at,175);group.visible=q>-.25&&q<1.5;if(!group.visible)return
      const e=clamp(q,-.25,1.5),p=frame(at+16)
      spot(at+16,-58+66*e,27-3.4*Math.sin(Math.PI*clamp(e,0,1)),group.position)
      group.rotation.set(-.10+.10*e,-p.h-Math.PI/2+.34-.42*e,.20-.30*e,'YXZ')
    }}
}

const paints=[0xc8291e,0xe07a12,0xe9c21a,0x2f8a3e,0x1f5fae,0x5a2f8f,0xd84a7e,0x1a1a1c,0x6b3f22,0x3aa7b8,0x8fb72e,0xb01848]
/** The box of pencils from Purba's bag. Wherever they are going, somebody is about to need them. */
export function pencils(stage){
  const hex=6,L=1,r=.045
  // Six flat sides, a scalloped collar of bare wood, then the lead.
  const body=new T.CylinderGeometry(r,r,L*.78,hex,1).toNonIndexed().rotateX(Math.PI/2);body.computeVertexNormals()
  const wood=new T.CylinderGeometry(r*.30,r*.985,L*.13,24,1,true).toNonIndexed().rotateX(-Math.PI/2).translate(0,0,-L*.455)
  const lead=new T.ConeGeometry(r*.30,L*.052,16,1).toNonIndexed().rotateX(-Math.PI/2).translate(0,0,-L*.546)
  const cap=new T.CylinderGeometry(r*.96,r*.6,L*.018,hex).toNonIndexed().rotateX(Math.PI/2).translate(0,0,L*.399)
  for(const g of [body,wood,lead,cap])g.deleteAttribute('uv')
  const painted=mergeGeometries([body,lead,cap]),group=new T.Group(),n=26
  const coat=new T.InstancedMesh(painted,new T.MeshPhysicalMaterial({roughness:.36,clearcoat:.7,clearcoatRoughness:.18}),n),bare=new T.InstancedMesh(wood,new T.MeshStandardMaterial({color:0xd9b184,roughness:.78}),n)
  const tint=new T.Color();for(let i=0;i<n;i++)coat.setColorAt(i,tint.setHex(paints[i%paints.length]))
  // The box itself: thin card, open at one end, red with a pale label.
  const card=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z),box=new T.Group()
  const shell=mergeGeometries([card(.66,.012,1.1,0,.10,0),card(.66,.012,1.1,0,-.10,0),card(.012,.2,1.1,.33,0,0),card(.012,.2,1.1,-.33,0,0),card(.66,.2,.012,0,0,.55),new T.BoxGeometry(.66,.012,.24).rotateX(.9).translate(0,.19,-.62)])
  box.add(new T.Mesh(shell,new T.MeshStandardMaterial({color:0xb32a20,roughness:.72})),new T.Mesh(card(.50,.004,.62,0,.1075,.08),new T.MeshStandardMaterial({color:0xefe6d2,roughness:.85})))
  for(let i=0;i<6;i++)box.add(new T.Mesh(card(.055,.005,.42,-.19+i*.076,.1095,.08),new T.MeshStandardMaterial({color:paints[i],roughness:.8})))
  group.add(box,coat,bare);group.scale.setScalar(7.5);group.visible=false;stage.scene.add(group);coat.frustumCulled=bare.frustumCulled=false
  const o=new T.Object3D()
  return {group,
    at(s,at,time){
      const q=pass(s,at,185);group.visible=q>-.15&&q<1.12;if(!group.visible)return
      const p=frame(at+30);spot(at+30,-42+78*q,14.5,group.position);group.rotation.set(0,-p.h,0)
      box.rotation.set(.5+q*1.7,.4+q*2.6,.9-q*1.3)
      const mouth=new T.Vector3(0,0,-.6).applyEuler(box.rotation)
      for(let i=0;i<n;i++){
        // Each one leaves the box a moment after the last and tumbles on its own.
        const t=clamp((q-.02-i*.013)/.9,0,1),a=i*2.4,w=.25+.75*((i*.618)%1)
        o.position.copy(mouth).multiplyScalar(t>0?1:.2);o.position.x+=(-1.1*w-.5)*t*2.1+Math.cos(a)*t*.9;o.position.y+=(Math.sin(a)*.75+.2)*t;o.position.z+=Math.sin(a*1.7)*t*1.5
        o.rotation.set(box.rotation.x+a*t*1.4,box.rotation.y+t*(3+w*5),box.rotation.z+a*t);o.scale.setScalar(1);o.updateMatrix()
        coat.setMatrixAt(i,o.matrix);bare.setMatrixAt(i,o.matrix)
      }
      coat.instanceMatrix.needsUpdate=bare.instanceMatrix.needsUpdate=true
    }}
}

/** A sun much too close to the road. fall runs 0 (whole) to 1 (gone); past 1 it is only the hole. */
export function star(stage){
  const group=new T.Group(),u={time:{value:0},fall:{value:0},glow:{value:1},whole:{value:1}}
  const noise=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}`
  const face=new T.Mesh(new T.IcosahedronGeometry(1,24),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 p,n,v;uniform float fall,time;${noise}
      void main(){p=position;vec3 q=position;float heave=fbm(position*2.4+time*.35)-.5;q*=1.+heave*(.012+.16*fall*fall);
        vec4 w=modelViewMatrix*vec4(q,1.);n=normalMatrix*normal;v=-w.xyz;gl_Position=projectionMatrix*w;}`,
    fragmentShader:`varying vec3 p,n,v;uniform float time,fall,glow,whole;${noise}
      void main(){
        float mu=clamp(dot(normalize(n),normalize(v)),0.,1.);
        vec3 q=normalize(p);float swirl=time*.05*(1.+3.*fall);
        q.xz=mat2(cos(swirl),-sin(swirl),sin(swirl),cos(swirl))*q.xz;
        float big=fbm(q*3.2+vec3(0.,time*.04,0.)),cell=fbm(q*34.+big*4.+time*.12),fine=fbm(q*96.+cell*2.);
        // Bright rising cells, dark lanes between them, and spots that spread as it dies.
        float heat=.47+.50*(cell-.45)+.36*(fine-.45)+.30*(big-.5);
        float spot=smoothstep(.60-.17*fall,.71-.12*fall,fbm(q*5.3+11.)+.05*(fine-.45));
        heat*=1.-spot*(.42+.2*fall)*(.7+.6*cell);
        float vein=pow(1.-abs(2.*fbm(q*9.+cell*.6+time*.09)-1.),12.);heat+=vein*.26*(1.+fall);
        float limb=pow(mu,.55);
        vec3 cool=vec3(.62,.055,.008),warm=vec3(1.,.34,.055),hot=vec3(1.,.77,.42),white=vec3(.92,.96,1.1);
        vec3 c=mix(cool,warm,smoothstep(.08,.46,heat));c=mix(c,hot,smoothstep(.40,.86,heat));c=mix(c,white,smoothstep(.80,1.35,heat+fall*fall*.42));
        c*=(.35+2.2*heat*heat)*mix(vec3(.30,.13,.06),vec3(1.),limb)*glow*mix(.72,.60,fall);
        float rim=pow(1.-mu,3.);c+=vec3(1.5,.42,.09)*rim*glow*.9;
        gl_FragColor=vec4(c,whole);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}))
  const corona=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 q;void main(){q=position.xy*3.6;vec4 o=modelViewMatrix*vec4(0.,0.,0.,1.);o.xy+=q*length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*o;}`,
    fragmentShader:`varying vec2 q;uniform float time,fall,glow;${noise}
      void main(){float r=length(q);if(r<.9||r>3.6)discard;vec2 d=q/r;
        // Streamers: thrown outwards while it lives, dragged back in as it dies.
        float flow=time*mix(.16,-1.5,fall),ray=fbm(vec3(d*3.4,r*.55-flow*.5)),fine=fbm(vec3(d*13.,r*1.7-flow));
        float loops=smoothstep(.52,.86,fbm(vec3(d*8.,r*5.-flow*1.4)))*exp(-(r-1.)*7.);
        float a=exp(-(r-1.)*mix(2.3,1.5,fall))*(.25+1.05*ray*ray+.55*fine*fine)+.5*exp(-(r-1.)*9.);
        vec3 c=vec3(1.,.43,.13)*a+vec3(1.5,.5,.12)*loops*1.2;
        c*=smoothstep(3.6,2.2,r)*smoothstep(.93,1.02,r)*glow*(.8+.7*fall);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}))
  corona.renderOrder=1;face.renderOrder=2;corona.frustumCulled=false
  group.add(corona,face);group.visible=false;stage.scene.add(group)
  const death=collapse(stage.renderer,stage.scene),heart=new T.Vector3(),toward=new T.Vector3()
  const from=stage.center.clone();from.y=128
  const glowOut={value:1},lamp=stage.corona,own={distance:lamp.distance,decay:lamp.decay,colour:lamp.color.clone()}
  let since0=null
  return {group,death,heart,radius:150,wide:21,
    /** fall runs 0 to .86 while it holds; since is seconds after it stops holding. near runs 0 to 1 as you go over the edge. */
    set(fall,time,here,since=0,near=0,from0=0){
      const f=clamp(fall,0,.86),size=150*(1-.42*f-.06*Math.sin(f*34)*f),low=smooth(.45,.86,f)
      // It comes down to the end of the road as it shrinks, and lower still once it is only a hole.
      heart.copy(from).lerp(stage.center,.42*low+.58*near);if(since>0)heart.lerp(stage.center,.30*smooth(1,5,since)*(1-near))
      const lost=smooth(.05,.75,since)
      group.visible=here&&lost<1;group.position.copy(heart);group.scale.setScalar(size);this.radius=size
      u.time.value=time;u.fall.value=f;u.whole.value=1-smooth(.35,.75,since);u.glow.value=(1.15-.35*Math.sin(Math.PI*Math.min(1,f*1.1)))*(1+.25*smooth(0,.7,since))*(1+.10*Math.sin(time*7.3)*f)
      corona.material.uniforms.glow=glowOut;glowOut.value=u.glow.value*(1-lost)
      const now=death.set(since,time,{heart,rs:this.wide/SHADOW,whole:size,toward:toward.copy(stage.camera.position).sub(heart),fade:1})
      // Its light on the cars, from where it stands: gold, a last white second, then hardly any, then the disc.
      since0=here||since>0?since0??time:null
      if(here||since>0){
        glow.shown=smooth(0,2.6,time-since0)
        const star=since>0?now.star*now.glare*Math.max(.05,(now.waist*now.poles)/(size/this.wide*SHADOW)**2):1,disc=since>0?now.disc:0
        lamp.position.copy(heart);lamp.distance=0;lamp.decay=0
        lamp.color.setRGB(1,(.56+.25*f)*star+.42*(1-star),(.27+.45*f)*star+.18*(1-star));lamp.intensity=2.6*(1-.55*f)*star+1.9*disc
        // The rock and the mountains have their own shading, so they are told as well.
        glow.star.value.set(heart.x,heart.y,heart.z,((1-.45*f)*star+.55*disc)*glow.shown);glow.starTint.value.set(lamp.color.r,lamp.color.g,lamp.color.b);glow.night.value=glow.shown
      }else{lamp.position.copy(stage.center);lamp.color.copy(own.colour);lamp.distance=own.distance;lamp.decay=own.decay;glow.star.value.w=0;glow.night.value=0}
      return now
    }}
}
