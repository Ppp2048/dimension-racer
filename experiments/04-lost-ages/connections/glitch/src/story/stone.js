import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

let pictures
/** The same two photographs of a cliff for every stone in this world, fetched once. */
export const maps=()=>pictures??=Promise.all(['marble_cliff_01_diffuse_1k.jpg','marble_cliff_01_normal_1k.png'].map(f=>new T.TextureLoader().loadAsync('./'+f))).then(([rock,grain])=>{
  rock.colorSpace=T.SRGBColorSpace
  for(const t of [rock,grain]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}
  return {rock,grain}
})
const random=seed=>()=>((seed=seed*16807%2147483647)/2147483647)
const h=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
function noise(x,y,z){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);x-=i;y-=j;z-=k
  const f=t=>t*t*(3-2*t),a=f(x),b=f(y),c=f(z),m=(p,q,t)=>p+(q-p)*t
  return m(m(m(h(i,j,k),h(i+1,j,k),a),m(h(i,j+1,k),h(i+1,j+1,k),a),b),m(m(h(i,j,k+1),h(i+1,j,k+1),a),m(h(i,j+1,k+1),h(i+1,j+1,k+1),a),b),c)
}
const fbm=(x,y,z,n=4)=>{let s=0,a=.5;for(let i=0;i<n;i++){s+=a*noise(x,y,z);x=x*2.03+3.1;y=y*2.03+1.7;z=z*2.03+5.3;a*=.5}return s}

/** A block torn out of a mountain: broken along flat planes, split into beds, chipped at the edges.
 *  It fills the same space as the shape it replaces. */
export function boulder(seed,detail,height=20,width=14){
  const rnd=random(seed*7919+13),planes=[]
  for(let i=0;i<12;i++){
    const y=2*(i+.5)/12-1,r=Math.sqrt(1-y*y),a=i*2.4+rnd()*.9
    planes.push([r*Math.cos(a),y+(rnd()-.5)*.25,r*Math.sin(a),.46+.5*rnd()**1.4])
  }
  const tilt=.18+.3*rnd(),beds=5.5+4*rnd(),g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,v=new T.Vector3()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).normalize()
    let near=1.12,next=9
    for(const [x,y,z,d] of planes){const c=v.x*x+v.y*y+v.z*z;if(c>.05){const t=d/c;if(t<near){next=near;near=t}else if(t<next)next=t}}
    // Worn a little where two faces meet, never quite straight in between.
    let r=near-.055*Math.exp(-(next-near)*16)
    const q=v.clone().multiplyScalar(r),bed=(q.y+tilt*q.x)*beds+1.3*fbm(q.x*1.7+seed,q.y*1.7,q.z*1.7,3)
    const in_=bed-Math.floor(bed),hard=h(Math.floor(bed),seed,3)
    r*=1-.085*hard*Math.min(1,Math.max(0,(in_-.12)/.2))*(1-Math.max(0,(in_-.86)/.14))
    r*=1.12+.26*(fbm(q.x*2.3+seed,q.y*2.3,q.z*2.3)-.47)+.055*(fbm(q.x*9+seed,q.y*9,q.z*9,3)-.44)
    p.setXYZ(i,v.x*r*width,v.y*r*height,v.z*r*width*.9)
  }
  // Smooth across the triangles, hard along the breaks: average the face normals that nearly agree.
  g.computeVertexNormals()
  const n=g.attributes.normal,at=new Map(),key=i=>`${Math.round(p.getX(i)*50)},${Math.round(p.getY(i)*50)},${Math.round(p.getZ(i)*50)}`
  for(let i=0;i<p.count;i++){const k=key(i);if(!at.has(k))at.set(k,[]);at.get(k).push(i)}
  const face=n.array.slice(),a=new T.Vector3(),b=new T.Vector3(),sum=new T.Vector3()
  for(const list of at.values())for(const i of list){
    a.fromArray(face,i*3);sum.set(0,0,0);for(const j of list){b.fromArray(face,j*3);if(a.dot(b)>.80)sum.add(b)}
    n.setXYZ(i,...sum.normalize().toArray())
  }
  g.deleteAttribute('uv')
  return g
}

/** A temple column, 12.9 high: plinth, rolled base, twenty flutes in four drums, and a leafed capital. */
export function fluted(seed=5){
  const parts=[],TAU=Math.PI*2
  const wear=(x,y,z)=>{const n=fbm(x*1.6+seed,y*1.1,z*1.6,3);return Math.max(0,n-.56)*1.5}
  // radius(y,angle) wrapped round, so flutes, joints and wear are real relief.
  const wrap=(ys,radius,around)=>{
    const P=[],I=[],w=around+1
    for(const y of ys)for(let i=0;i<=around;i++){const a=i/around*TAU,r=radius(y,a);P.push(Math.cos(a)*r,y,Math.sin(a)*r)}
    for(let j=0;j<ys.length-1;j++)for(let i=0;i<around;i++){const a=j*w+i,b=a+w;I.push(a,b,a+1,b,b+1,a+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()
    const n=g.attributes.normal;for(let j=0;j<ys.length;j++){const a=j*w,b=a+around,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
    return g
  }
  const box=(w,ht,y)=>{
    const g=new T.BoxGeometry(w,ht,w,9,2,9),p=g.attributes.position
    for(let i=0;i<p.count;i++){const x=p.getX(i),yy=p.getY(i),z=p.getZ(i),e=(Math.abs(x)>w/2-.01?1:0)+(Math.abs(yy)>ht/2-.01?1:0)+(Math.abs(z)>w/2-.01?1:0),c=e>1?.03+.22*Math.max(0,fbm(x*2+seed,yy*2+y,z*2)-.42):0
      p.setXYZ(i,x*(1-c),yy*(1-c*.5),z*(1-c))}
    g.computeVertexNormals();g.deleteAttribute('uv');return g.translate(0,y,0)
  }
  parts.push(box(3.35,.46,.23))
  const base=[[.46,1.42],[.50,1.58],[.60,1.64],[.71,1.62],[.79,1.52],[.81,1.42],[.86,1.34],[.96,1.30],[1.04,1.34],[1.06,1.42],[1.13,1.47],[1.21,1.45],[1.27,1.36],[1.29,1.25],[1.36,1.215]]
  parts.push(wrap(base.map(b=>b[0]),(y,a)=>base.find(b=>b[0]===y)[1]-.10*wear(Math.cos(a),y,Math.sin(a)),64))
  const ys=[],joints=[3.75,6.2,8.7]
  for(let y=1.36;y<11.2;y+=.42)if(!joints.some(j=>Math.abs(j-y)<.13))ys.push(y)
  for(const j of joints)ys.push(j-.07,j-.02,j+.02,j+.07);ys.push(11.2);ys.sort((a,b)=>a-b)
  parts.push(wrap(ys,(y,a)=>{
    const t=(y-1.36)/9.84,drum=joints.filter(j=>y>j).length,slip=.022*Math.cos(a-drum*2.1),taper=1.20-.20*t+.03*Math.sin(Math.PI*t*.8)
    const u=(a/TAU*20+drum*.06)%1,c=(u-.5)/.42,deep=Math.abs(c)<1?.105*Math.sqrt(1-c*c):0,ends=Math.min(1,Math.max(0,(y-1.5)/.22))*Math.min(1,Math.max(0,(11.05-y)/.22))
    const joint=joints.some(j=>Math.abs(j-y)<.03)?.045:0
    return taper+slip-deep*ends-joint-.33*wear(Math.cos(a)*1.3,y,Math.sin(a)*1.3)
  },160))
  // The capital: a bell, two rows of leaves that curl over, and scrolls under the corners.
  const bell=[[11.2,1.02],[11.24,1.12],[11.32,1.13],[11.38,1.02],[11.7,1.0],[12.1,1.06],[12.36,1.22],[12.46,1.36]]
  parts.push(wrap(bell.map(b=>b[0]),y=>bell.find(b=>b[0]===y)[1],48))
  const leaf=(ht,w,out,turn,y0,r0)=>{
    const g=new T.PlaneGeometry(1,1,6,9),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)*2,t=p.getY(i)+.5,lobes=.72+.28*Math.abs(Math.cos(t*Math.PI*3.2)),half=w*Math.sin(Math.min(1,.28+t*.95)*Math.PI*.86+.25)*lobes*.62
      const curl=Math.max(0,t-.62)/.38,rad=r0+out*t*t+.30*curl*curl+.05*Math.cos(u*2.6)-.06*Math.abs(u),yy=y0+ht*(t-.42*curl*curl*curl),x=u*half
      p.setXYZ(i,rad*Math.cos(turn)-x*Math.sin(turn),yy,rad*Math.sin(turn)+x*Math.cos(turn))
    }
    g.computeVertexNormals();g.deleteAttribute('uv')
    const back=g.clone(),ix=back.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}
    const bn=back.attributes.normal;for(let i=0;i<bn.count;i++)bn.setXYZ(i,-bn.getX(i),-bn.getY(i),-bn.getZ(i))
    const bp=back.attributes.position;for(let i=0;i<bp.count;i++)bp.setXYZ(i,bp.getX(i)-.05*Math.cos(turn),bp.getY(i),bp.getZ(i)-.05*Math.sin(turn))
    return [g,back]
  }
  for(let i=0;i<8;i++)parts.push(...leaf(.66,.40,.24,(i+.5)/8*TAU,11.36,1.03),...leaf(1.02,.40,.32,i/8*TAU,11.36,1.02))
  for(let i=0;i<4;i++){
    const a=(i+.5)/4*TAU,pts=[];for(let k=0;k<=22;k++){const t=k/22,b=t*Math.PI*3.1,r=.27*(1-t*.8);pts.push(new T.Vector3((1.62+r*Math.cos(b))*Math.cos(a),12.24+r*Math.sin(b),(1.62+r*Math.cos(b))*Math.sin(a)))}
    const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),34,.065,6,false);g.deleteAttribute('uv');parts.push(g)
  }
  parts.push(box(3.0,.17,12.55),box(3.2,.26,12.77))
  return mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g))
}

/** Three-sided photographs for anything without a sensible unwrap. scale is pictures per unit. */
export function dress(material,maps,{scale=.16,fine=.9,bump=1.1,tone=[1,1,1],stain=.55}){
  const before=material.onBeforeCompile
  material.onBeforeCompile=(s,r)=>{
    before?.call(material,s,r)
    s.uniforms.sRock={value:maps.rock};s.uniforms.sGrain={value:maps.grain}
    s.vertexShader='varying vec3 sAt,sN;varying mat3 sIn;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      sAt=position;sN=normal;sIn=normalMatrix;
      #ifdef USE_INSTANCING
        sIn=normalMatrix*mat3(instanceMatrix);sAt+=instanceMatrix[3].xyz*.37;
      #endif`)
    s.fragmentShader=`varying vec3 sAt,sN;varying mat3 sIn;uniform sampler2D sRock,sGrain;
      vec3 sTri(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;}
      vec3 sRelief(vec3 p,vec3 w){vec2 x=texture2D(sGrain,p.zy).xy-.5,y=texture2D(sGrain,p.xz).xy-.5,z=texture2D(sGrain,p.xy).xy-.5;return vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z,0.)*w.z;}
      `+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec3 sW=pow(abs(normalize(sN)),vec3(5.));sW/=sW.x+sW.y+sW.z;
      vec3 sBig=sTri(sRock,sAt*${(scale*.31).toFixed(4)}+.17,sW),sMid=sTri(sRock,sAt*${scale.toFixed(4)},sW),sFine=sTri(sRock,sAt*${fine.toFixed(4)}+.4,sW);
      {float grey=dot(sMid,vec3(.33));vec3 body=mix(vec3(grey),sMid,.55)*(.42+1.05*dot(sBig,vec3(.33)))*(.62+.72*sFine.g);
       // Soot and rain under every ledge, dust on what faces up.
       float under=smoothstep(.2,-.7,normalize(sN).y),run=smoothstep(.38,.62,sTri(sRock,sAt*vec3(${(scale*1.6).toFixed(4)},${(scale*.18).toFixed(4)},${(scale*1.6).toFixed(4)}),sW).r);
       body*=1.-${stain.toFixed(2)}*(under*.7+(1.-run)*.55*(1.-abs(normalize(sN).y)));
       diffuseColor.rgb*=body*vec3(${tone.map(n=>n.toFixed(3)).join()})*1.9;}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+sIn*(sRelief(sAt*${scale.toFixed(4)},sW)*${bump.toFixed(2)}+sRelief(sAt*${fine.toFixed(4)}+.4,sW)*${(bump*.8).toFixed(2)})/max(.001,length(sIn[1])));`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.55+.5*sFine.r,.4,1.);')
  }
  const key=material.customProgramCacheKey?.bind(material)
  material.customProgramCacheKey=()=>(key?.()||'')+'|dressed-'+scale+'-'+fine
  return material
}
