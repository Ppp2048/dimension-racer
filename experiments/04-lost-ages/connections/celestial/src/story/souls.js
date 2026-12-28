// Someone is in there. A finely cut head for the statues you are shown up close, in marble
// that light can enter: behind the calm face a second one moves, and it is crying out.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {asset} from '../assets.js'
import {mineralScan} from '../stonework.js'

// The head, in the statue's own measure: eyes at this height, this large.
const EYES=.846,SIZE=.119,WIDE=2.4

async function inner(){
  const raw=new Uint16Array(await (await fetch(asset('soul-faces.bin'))).arrayBuffer()),n=Math.sqrt(raw.length/2)
  if(n%1)throw Error('soul-faces.bin is not square')
  const half=new Uint16Array(n*n*2);for(let i=0;i<raw.length;i++)half[i]=T.DataUtils.toHalfFloat(raw[i]/65535*1.25-.2)
  const map=new T.DataTexture(half,n,n,T.RGFormat,T.HalfFloatType);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
  return map
}
function stone(vein,map,own){
  const m=new T.MeshPhysicalMaterial({color:0xf6eadb,roughness:.46,metalness:0,envMapIntensity:.75,clearcoat:.25,clearcoatRoughness:.38,vertexColors:true})
  m.name='Living marble';m.customProgramCacheKey=()=>'living-marble'
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,own,{veinMap:{value:vein},soulMap:{value:map}})
    shader.vertexShader='varying vec3 at0,from0;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      at0=position;from0=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;`)
    shader.fragmentShader=`varying vec3 at0,from0;uniform sampler2D veinMap,soulMap;
      uniform float awake,press,cry,when;uniform vec2 turn;
      float worn,veinDark;
      vec3 veinAt(vec3 p){return texture2D(veinMap,vec2(p.x+.61*p.z,p.y+.24*p.z)*.17).rgb;}
      // Where the one inside is, seen from a point in the stone.
      vec3 within(vec3 p){
        p-=vec3(.10*turn.x,.05*sin(when*.9),press);
        p.xz=mat2(cos(turn.x),sin(turn.x),-sin(turn.x),cos(turn.x))*p.xz;
        p.yz=mat2(cos(turn.y),-sin(turn.y),sin(turn.y),cos(turn.y))*p.yz;
        return p;}
      float reach(vec2 q){vec2 uv=vec2(q.x/${WIDE.toFixed(1)}+.5,(q.y+1.4)/${WIDE.toFixed(1)});vec2 h=textureLod(soulMap,uv,0.).rg;
        return any(lessThan(uv,vec2(.01)))||any(greaterThan(uv,vec2(.99)))?-.2:mix(h.g,h.r,cry);}
      vec3 soul(vec3 p,vec3 dir,float grain){
        // The light bends as it enters, and thins out with every bit of stone it crosses.
        float t=.015,hit=-1.;vec3 glow=vec3(0.);
        for(int i=0;i<22;i++){
          vec3 q=within(p+dir*(t+.022*grain));float gap=q.z-reach(q.xy);
          if(gap<0.){hit=t;break;}
          glow+=exp(-gap*13.)*.05*exp(-t*3.4);
          t+=clamp(gap*.5,.012,.05);
        }
        vec3 cold=vec3(.42,.72,1.),c=cold*glow*.55;
        if(hit>0.){
          vec3 q=within(p+dir*hit);vec2 e=vec2(.020,0.);
          vec3 n=normalize(vec3(reach(q.xy-e.xy)-reach(q.xy+e.xy),reach(q.xy-e.yx)-reach(q.xy+e.yx),.040));
          float low=reach(q.xy),lit=.10+.62*max(0.,dot(n,normalize(vec3(-.35,.75,.45))))+.55*pow(1.-max(n.z,0.),2.);
          // Eyes and mouth are holes: no light comes back from them.
          float mouth=smoothstep(.17,.09,length((q.xy-vec2(0.,-.60-.20*cry))*vec2(1.25,.72))),eye=smoothstep(.135,.07,length((vec2(abs(q.x),q.y)-vec2(.243,-.01))*vec2(1.,1.2)));
          lit*=1.-.93*max(mouth,eye);
          float edge=smoothstep(-.12,.42,low)*smoothstep(-1.05,-.72,q.y);
          c+=mix(cold,vec3(.86,.95,1.),lit)*lit*edge*exp(-hit*3.1)*1.55;
        }
        return c;}
      `+shader.fragmentShader
      .replace('#include <color_fragment>',`
        worn=vColor.r;
        vec3 v1=veinAt(at0*1.5),v2=veinAt(at0.zyx*4.1+3.);veinDark=smoothstep(.28,.62,v1.g*.7+v2.g*.3);
        diffuseColor.rgb*=mix(vec3(.66,.67,.70),vec3(1.05),veinDark)*mix(vec3(.16,.18,.25),vec3(1.),smoothstep(.02,.72,worn));
        // Rain has run down it for longer than anyone has watched.
        float run=smoothstep(.45,.75,texture2D(veinMap,vec2(at0.x*1.9+at0.z*.6,at0.y*.13)).g);
        diffuseColor.rgb*=mix(.80,1.,run);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness+.22*(1.-veinDark)+.12*(1.-worn);')
      .replace('#include <opaque_fragment>',`
        vec3 look=normalize(at0-from0);
        // Marble is not a shell: light creeps round into the shade.
        vec3 nn=normalize(normal);float rim=pow(1.-max(dot(nn,normalize(vViewPosition)),0.),2.6);
        vec3 wn=inverseTransformDirection(nn,viewMatrix);
        outgoingLight+=diffuseColor.rgb*vec3(.37,.36,.42)*(max(dot(wn,normalize(vec3(-.84,.37,.52))),0.)+.42*rim+.42+.16*wn.y);
        // It lives in the head; towards the shoulders the stone is only stone again.
        float deep=awake*smoothstep(-1.48,-.92,at0.y);
        if(deep>.002){
          float grain=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
          vec3 inside=soul(at0,normalize(look+.20*vec3(0.,0.,-1.)),grain);
          // Dark veins stand in its way; behind the lids and between the lips the stone is thinnest.
          inside*=mix(.34,1.,veinDark)*(.55+.45*worn);
          float az=atan(abs(at0.x)-.243,at0.z-.59),el=atan(at0.y+.012,at0.z-.59);
          float lid=exp(-abs(el-(-.42+.34*az*az+.05*az))*19.)*smoothstep(.95,.5,abs(az))*step(length(vec3(abs(at0.x),at0.yz)-vec3(.243,-.012,.59)),.186);
          float lips=exp(-abs(at0.y+.588+.10*at0.x*at0.x)*95.)*smoothstep(.17,.08,abs(at0.x))*step(.6,at0.z);
          inside+=vec3(.60,.84,1.)*(lid*.62+lips*.34*cry);
          outgoingLight=mix(outgoingLight,outgoingLight*vec3(.15,.18,.27),deep)+inside*deep*1.25;
        }
        #include <opaque_fragment>`)
  }
  return m
}
/** Gives the statues at these distances their new head. Returns one keeper for each. */
export async function souls({divide,figure,camera},sites,giant){
  const [gltf,vein,map,model]=await Promise.all([new GLTFLoader().loadAsync(asset('soul-head.glb')),mineralScan(),inner(),figure])
  let head;gltf.scene.traverse(o=>{if(o.isMesh)head=o.geometry})
  let body;model.traverse(o=>{if(o.isMesh)body=o})
  // The old head sinks into the neck, and its slope becomes the shoulders'.
  const P=body.geometry.attributes.position,v=new T.Vector3(),cx=-.005,cz=-.032,bare=body.geometry.clone()
  const flat=new Float32Array(P.count*3)
  for(let i=0;i<P.count;i++){
    v.fromBufferAttribute(P,i);const near=Math.hypot(v.x-cx,v.z-cz)
    if(near<.155){
      // The neck draws in under the new one; everything above the jaw goes with it.
      const S=T.MathUtils.smoothstep,k=v.z<-.088?S(v.y,.585,.70):near<.060?S(v.y,.655,.715):S(v.y,.684,.694)
      v.x+=(cx-v.x)*k;v.z+=(cz-v.z)*k;v.y+=(Math.min(v.y,.722)-v.y)*k
    }
    v.toArray(flat,i*3)
  }
  bare.setAttribute('position',new T.BufferAttribute(flat,3));bare.computeBoundingSphere()
  const fit=statue=>{
    const own={awake:{value:0},press:{value:-.4},cry:{value:0},when:{value:0},turn:{value:new T.Vector2()}}
    const mesh=new T.Mesh(head,stone(vein,map,own));mesh.name='Living marble';mesh.castShadow=mesh.receiveShadow=true
    let host;statue.traverse(o=>{if(o.isMesh&&o.geometry===body.geometry)host=o})
    host.geometry=bare;mesh.position.set(cx,EYES,cz+.032);mesh.scale.setScalar(SIZE);host.add(mesh)
    return {mesh,own,
      /** awake: how much light is in there; press: how close to the surface; cry: how far the mouth opens. */
      stir({awake=0,press=-.4,cry=0,yaw=0,nod=0},time){own.awake.value=awake;own.press.value=press;own.cry.value=cry;own.turn.value.set(yaw,nod);own.when.value=time},
      /** A point in the head's own measure: x to its left, y up, z out of its face; a head is 2 tall. */
      at(x,y,z,to){mesh.updateWorldMatrix(true,false);return mesh.localToWorld(to.set(x,y,z))}}
  }
  const found=sites.map(p=>{
    let best,far=2;for(const g of divide.children)for(const o of g.children){const d=Math.hypot(o.position.x-p.x,o.position.z-p.z);if(d<far&&o.position.y>p.y){let is=false;o.traverse(q=>{if(q.isMesh&&q.geometry===body.geometry)is=true});if(is){far=d;best=o}}}
    if(!best)throw Error('No statue there');return fit(best)
  })
  return {faces:found,giant:giant&&fit(giant)}
}
