import {patient,rehearse,rest,settleScene} from '../series/patient.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {passage} from './passage.js'
import {steady} from '../series/steady.js'
import {sparse,thin} from '../series/tiles.js'
import {objects,END,height,mouthOpen,CROSSING} from './desert.js'
import {loadCar} from './car.js'
import {lay} from '../series/strips.js'
import {driftZones,hide} from '../series/trials.js'
import {flock} from '../series/flocks.js'
import {pyramids} from './pyramids.js'
import {valley} from './valley.js'
import {erode} from './erosion.js'
import {coat,photographCalmly,brightness} from '../series/surroundings.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {exposure} from './exposure.js'
import {walker} from './walker.js'
import {cinema} from '../series/cinema.js'
import {shots} from '../series/shots.js'
import {wind} from './wind.js'
import {strongholds,wake} from './erg.js'
import {STORY} from './story/on.js'
import {dustyAir,wideShadow} from './story/light.js'
if(STORY)dustyAir()

function bakeHorizon(){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./horizon.worker.js',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{worker.terminate();resolve(data)}
    worker.onerror=event=>{worker.terminate();reject(new Error(event.message))}
  })
}

function sculptedSand({grid,width},map,normalMap){
  const material=new T.MeshStandardMaterial({map,normalMap,color:0xffffff,vertexColors:true,normalScale:new T.Vector2(.24,.24),roughness:.9})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 ground;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ground=position;')
    shader.fragmentShader='varying vec3 ground;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 sand=ground.xz;
      float fine=texture2D(map,sand*.74).g;
      float rock=texture2D(map,sand*.053).g;
      float broad=texture2D(map,sand*.0137).r;
      // Two crossing ripple systems. On the lee faces the wind shifts
      // direction and ripples branch before fading below pixel scale.
      float ridge=sand.y+.41*sand.x+sin(sand.x*.86+sand.y*.28)*.24+sin(sand.x*.24+sand.y*.38)*.61;
      float swale=texture2D(map,sand*vec2(.012,.003)).r;
      float bend=texture2D(map,sand*vec2(.022,.017)).g;
      float phase=ridge*19.+sin(sand.x*2.6)*.43+1.4*rock+5.*swale+7.*bend;
      float crosswind=phase*1.31-sand.x*6.+1.43*sin(sand.y*1.34);
      float secondary=smoothstep(.22,.76,bend*.64+broad*.36)*.68;
      float flutes=1.-smoothstep(.48,3.15,fwidth(phase));
      float light=mix(sin(phase)+.27*sin(phase*2.),sin(crosswind),secondary)*flutes;
      float detail=1.-smoothstep(6.,74.,length(ground-cameraPosition));
      // Clean, wind-sorted sand. Colour shifts are broad and slow, with rust
      // coloured spice combed into the lee of the ripples.
      vec3 dune=mix(vec3(.41,.245,.135),vec3(.63,.415,.245),smoothstep(.12,.55,broad*.55+swale*.45));
      dune*=.66+.78*fine;
      // Heavy black mineral grains collect in the troughs. Coarse grit and
      // small stones break up the windward side near the car.
      float tar=smoothstep(.34,.56,texture2D(map,sand*vec2(.043,.011)+bend*.09).g)*smoothstep(.55,-.6,light);
      float coarse=texture2D(map,sand*2.9).g;
      dune*=1.-.46*tar*(.35+.65*detail);
      dune*=mix(1.,.52+1.05*coarse,detail*.72);
      float spice=smoothstep(.30,.52,texture2D(map,sand*vec2(.019,.0062)+swale*.11).g)*smoothstep(.2,.5,texture2D(map,sand*.0049+.37).r);
      dune=mix(dune,vec3(.42,.165,.06)*(.7+.75*fine),spice*(.52+.26*light*detail));
      diffuseColor.rgb=dune*(1.+light*detail*.13);
      float portal=1.-smoothstep(11.,18.,ground.z+${END}.);
      diffuseColor.rgb*=1.-portal*(1.-smoothstep(7.,9.,abs(ground.x)))*.92;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float facet=mix(cos(phase)+.36*cos(phase*2.),cos(crosswind),secondary)*flutes;
      normal=normalize(normal+mat3(viewMatrix)*vec3(.41,0.,1.)*facet*detail*.112
        +mat3(viewMatrix)*vec3(texture2D(map,sand*2.9+.02).g-coarse,0.,texture2D(map,sand*2.9+vec2(.0,.02)).g-coarse)*detail*1.15);
    `).replace('#include <opaque_fragment>',`
      vec3 viewDir=normalize(cameraPosition-ground);
      vec3 sunDir=normalize(vec3(-170.,81.,-245.));
      vec3 face=normalize(mat3(transpose(viewMatrix))*normal);
      float away=length(cameraPosition-ground);
      // Estimate the shade from the finished light, so gloss stays in the sun.
      float open=smoothstep(.10,.42,dot(outgoingLight,vec3(.3,.55,.15)));
      // Smooth grains line up on a slope and shine like water towards the sun.
      vec3 halfway=normalize(sunDir+viewDir);
      float sheen=pow(max(dot(face,halfway),0.),26.);
      outgoingLight+=vec3(1.4,.70,.28)*sheen*.30*open;
      // Single grains flash as the camera moves past them.
      vec2 cell=floor(sand*34.);
      float pick=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
      float spin=sin(pick*917.+dot(viewDir,vec3(61.,37.,53.)));
      float near=1.-smoothstep(5.,30.,away);
      outgoingLight+=vec3(3.2,1.9,.9)*step(.978,pick)*pow(max(spin,0.),18.)*near*open*(.25+sheen);
      // Blown sand glows along a crest when the sun is behind it.
      float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      float towardSun=max(0.,dot(-viewDir,sunDir));
      outgoingLight+=vec3(.78,.36,.12)*pow(grazing,4.)*pow(towardSun,4.)*smoothstep(19.,95.,away);
      #include <opaque_fragment>
    `)
  }
  // Tile the desert so the frustum rejects the valley behind the driver.
  const valley=new T.Group()
  // Far tiles use every second or fourth point inside, and all of them along the rim.
  const levels=[2,4].map(n=>new T.BufferAttribute(new Uint16Array(sparse(120,100,n)),1))
  for(let k=-1;k<=Math.ceil(END/200);k++)for(let j=-2;j<2;j++){
    const g=new T.PlaneGeometry(240,200,120,100).rotateX(-Math.PI/2).translate(120+240*j,0,-100-200*k)
    const {position:p,uv,normal}=g.attributes
    const tone=new T.BufferAttribute(new Float32Array(p.count*3),3)
    g.setAttribute('color',tone)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),s=-p.getZ(i)
      const u=(x+480)/2,z=(s+200)/2,n=z*width+u
      const y=grid[4*n]
      p.setY(i,y)
      const nx=grid[n*4+1],nz=grid[n*4+2],shade=grid[n*4+3]
      normal.setXYZ(i,nx,Math.sqrt(Math.max(0,1-nx*nx-nz*nz)),nz)
      tone.setXYZ(i,1-.47*shade,1-.425*shade,1-.38*shade)
      uv.setXY(i,x*.24,s*.24)
    }
    const patch=new T.Mesh(g,material)
    patch.receiveShadow=true
    patch.userData.s=100+200*k
    patch.userData.x=120+240*j
    patch.userData.levels=[g.index,...levels]
    valley.add(patch)
  }
  return valley
}
function sandstone(material,stone,grain,blocks=false,erosion=stone){
  const m=material.clone()
  m.roughness=.84
  if(m.name==='Gold'){m.roughness=.59;m.metalness=.61}
  m.customProgramCacheKey=()=>blocks?'blocks':'stone'
  m.onBeforeCompile=shader=>{
    shader.uniforms.erosion={value:erosion}
    shader.uniforms.mineral={value:stone}
    shader.uniforms.relief={value:grain}
    shader.vertexShader='varying vec3 vStone,vNorm;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vStone=transformed; vNorm=normal;
      #ifdef USE_INSTANCING
      vStone=(instanceMatrix*vec4(transformed,1.)).xyz;
      #endif
    `)
    if(blocks)erode(shader)
    shader.fragmentShader='uniform sampler2D mineral,relief,erosion; varying vec3 vStone,vNorm;'+(blocks?'varying float vBroken;':'')+'\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 w=pow(abs(normalize(vNorm)),vec3(4.));
      w/=max(.0001,w.x+w.y+w.z);
      vec3 p=vStone*${blocks?'.13':'.151'};
      vec3 rock=texture2D(mineral,p.zy).rgb*w.x+texture2D(mineral,p.xz).rgb*w.y+texture2D(mineral,p.xy).rgb*w.z;
      float weathering=texture2D(mineral,(p.xy+p.z*.37)*.29).g;
      float patina=smoothstep(.18,.65,weathering*.54+rock.g*.73);
      diffuseColor.rgb*=mix(vec3(.53,.51,.54),vec3(1.23,1.12,.96),patina);
      // Stone close to the sand is scoured. Recessed areas keep a cold stain.
      float stains=texture2D(mineral,p.xy*vec2(.92,.19)+p.z*.41).b;
      diffuseColor.rgb*=.75+.45*stains;
      float course=fract(vStone.y*.72+.035*weathering);
      float groove=(1.-smoothstep(.002,.027,abs(course-.5)))*(1.-smoothstep(.018,.19,fwidth(vStone.y)));
      diffuseColor.rgb*=(.22+rock*1.21+.41*weathering)*(1.-.24*groove${STORY&&blocks?'*(1.-.75*smoothstep(60.,260.,vViewPosition.z))':''});
      diffuseColor.rgb*=mix(.62,1.,smoothstep(-1.,4.,vStone.y));
      #ifdef USE_INSTANCING
        vec2 face=vec2(vStone.x+vStone.z,vStone.y);
        float soot=texture2D(erosion,face*vec2(.06,.009)).g;
        float salt=texture2D(erosion,face*.021).r;
        float scour=texture2D(erosion,face*.33+soot*.018).g;
        float exposed=smoothstep(.16,.53,soot*.47+salt*.27+scour*.51);
        diffuseColor.rgb*=mix(vec3(.64,.53,.48),vec3(1.74,1.69,1.49),exposed);
        float edge=fract(face.x*.21+floor(face.y*.72+.5)*.46+.015*scour);
        float cut=(1.-smoothstep(.002,.024,abs(edge-.5)))*(1.-smoothstep(.012,.09,fwidth(face.x*.21)));
        // Soot settles streakily in the damp joint. Bleached lower lips
        // and a different quarry tone per stone break up the big facades.
        float bleed=texture2D(erosion,face*vec2(.29,.024)+salt*.06).g;
        float exposedLip=smoothstep(.48,.53,course)*(1.-smoothstep(.55,.61,course));
        float batch=floor(face.y*.72+.5);
        float blockId=floor(face.x*.21+batch*.46+.5);
        float fleck=fract(sin(batch*73.1+blockId*67.3)*1874.39);
        float side=1.-w.y;
        diffuseColor.rgb*=mix(.70,1.36,bleed)*mix(1.,.70+.58*fleck+.24*exposedLip${STORY?'*(1.-smoothstep(60.,240.,vViewPosition.z))':''},side)*(1.-.52*cut*side);
        // Whole beds of a softer quarry, dark rain tracks below the ledges,
        // pale fresh stone where a corner has gone, and sand on every shelf.
        float bedding=texture2D(erosion,vec2(.013,vStone.y*.021)).g;
        diffuseColor.rgb*=mix(vec3(.80,.74,.70),vec3(1.13,1.10,1.04),smoothstep(.25,.65,bedding));
        float tears=texture2D(erosion,vec2(face.x*.19,face.y*.012)).r;
        diffuseColor.rgb*=1.-.42*side*smoothstep(.52,.78,tears);
        diffuseColor.rgb*=1.+vBroken*(.20+.35*scour);
${STORY?`        // The great walls have lost whole sheets of their facing, and rain has cut gullies down the rest.
        float sheet=texture2D(erosion,face*vec2(.0068,.0053)+.3).g*.65+texture2D(erosion,face*.031).r*.35;
        float gone=smoothstep(.40,.47,sheet)*side,gully=texture2D(erosion,vec2(face.x*.052,face.y*.0035)).g;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.54,.50)*(.75+.7*scour),gone*.85);
        diffuseColor.rgb*=1.-.38*side*smoothstep(.36,.20,gully);
`:''}        float settled=smoothstep(.62,.9,vNorm.y)*smoothstep(.22,.5,salt*.6+scour*.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.36,.18),settled*.78);
      #endif
    `).replace('#include <color_fragment>',`
      // Paint has long since blown away. Keep a trace of it in the carving.
      #ifdef USE_COLOR
        float worn=dot(vColor.rgb,vec3(.3,.55,.15));
        diffuseColor.rgb*=mix(vec3(worn),vColor.rgb,.26)*.72+.28*vec3(.74,.60,.45);
      #endif
    `).replace('#include <normal_fragment_maps>',`
      vec2 weather=texture2D(relief,(p.xy+p.zy*vec2(.56,.06))*1.87).xy-.5;
      normal=normalize(normal+vec3(weather*.43,0.));
      #ifdef USE_INSTANCING
        // Raise every block out of its joint, and chip the worn ones.
        float close=1.-smoothstep(70.,330.,vViewPosition.z);
        float lipY=smoothstep(.0,.055,abs(course-.5)),lipX=smoothstep(.0,.02,abs(edge-.5));
        float worn=texture2D(erosion,face*.11+fleck).g*.62+scour*.38;
        float proud=.21*min(lipY,lipX)*(.45+1.1*fleck)+.38*smoothstep(.25,.6,worn)+.14*scour;
        vec2 slope=vec2(dFdx(proud),dFdy(proud));
        vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
        vec3 r1=cross(py,normal),r2=cross(normal,px);
        float det=dot(px,r1);
        // A broken corner shows its own rough facets.
        vec3 facet=normalize(cross(px,py));
        facet*=sign(dot(facet,normal));
        normal=normalize(mix(normal,facet,.85*vBroken));
        r1=cross(py,normal);r2=cross(normal,px);det=dot(px,r1);
        normal=normalize(abs(det)*normal-close*1.35*sign(det)*(slope.x*r1+slope.y*r2));
      #endif
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      // Wind polishes the proud faces a little. Stained hollows stay dull.
      roughnessFactor=clamp(roughnessFactor+.22*(.5-patina)+.16*(.5-stains),.42,1.);
    `)
  }
  return m
}
// Stone that has stood in the wind for a very long time. The carving, breaks
// and layers are in the mesh. Vertex colour holds what the sculptor's script
// measured: red is open sky, green old pigment, blue a freshly exposed edge.
function hewn(rock,grain,block,joints,span=1){
  const m=new T.MeshStandardMaterial({roughness:.94,vertexColors:true})
  m.customProgramCacheKey=()=>'hewn'
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{rock:{value:rock},grain:{value:grain},slab:{value:block},joint:{value:joints},span:{value:span}})
    shader.vertexShader='varying vec3 vAt,vOut;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      // Metres in the world, so that a taller statue does not get coarser stone.
      vAt=position*length(modelMatrix[1].xyz);vOut=normal;`)
    shader.fragmentShader=`uniform sampler2D rock,grain,slab,joint;uniform float span;uniform mat3 normalMatrix;varying vec3 vAt,vOut;
      vec3 hewnN;float hewnAO;
      vec3 around(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;}
      vec3 relief(sampler2D t,vec3 p,vec3 n,vec3 w,float k){
        vec2 a=texture2D(t,p.zy).xy*2.-1.,b=texture2D(t,p.xz).xy*2.-1.,c=texture2D(t,p.xy).xy*2.-1.;
        return n+k*(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z);
      }
      `+shader.fragmentShader.replace('#include <color_fragment>',`
      vec3 n0=normalize(vOut),w=pow(abs(n0),vec3(5.));w/=w.x+w.y+w.z;
      vec3 p=vAt/span;
      float far=smoothstep(60.,260.,vViewPosition.z/span);
      vec3 big=around(rock,p*.043,w),mid=around(rock,p.yzx*.17+.31,w.yzx),tiny=around(slab,p*.83,w);
      float tone=dot(big,vec3(.5,.35,.15)),pit=dot(mid,vec3(.5,.35,.15)),dust=dot(tiny,vec3(.34));
      // Beds of the quarry: buff, rust and pale grey, bent a little.
      float y=p.y+1.7*(tone-.4)+.4*(pit-.4);
      float bedA=texture2D(rock,vec2(.13,y*.031)).g,bedB=texture2D(rock,vec2(.57,y*.117)).r;
      vec3 c=mix(vec3(.335,.215,.125),vec3(.475,.345,.215),smoothstep(.2,.62,bedA));
      c=mix(c,vec3(.36,.18,.085),.6*smoothstep(.42,.68,bedB));
      c*=.62+.52*tone/.42*.6+.34*pit/.42*.5+mix(.22*(dust/.5-.8),0.,far);
      // Where the wind polishes, desert varnish has not had time to darken it.
      float varnish=smoothstep(.36,.6,tone+.35*(bedB-.4));
      c*=mix(vec3(.62,.55,.5),vec3(1.),varnish);
      // Rare rain leaves long stains below every ledge.
      vec2 run=vec2(n0.x*n0.x>n0.z*n0.z?p.z:p.x,p.y);
      float streak=texture2D(rock,run*vec2(.071,.007)+.2*tone).g*.7+texture2D(rock,run*vec2(.19,.016)+.13*pit).g*.3;
      c*=1.-.42*smoothstep(.42,.24,streak)*(1.-abs(n0.y));
      float open=vColor.r,pigment=vColor.g,edge=vColor.b;
      // A little paint survives where the wind cannot reach.
      float kept=smoothstep(.52,.3,pit+.3*(tone-.4))*smoothstep(1.,.55,open);
      c=mix(c,vec3(.10,.16,.19),.6*kept*smoothstep(.36,.48,pigment)*smoothstep(.66,.54,pigment));
      c=mix(c,vec3(.45,.26,.075),.55*kept*smoothstep(.75,.95,pigment));
      // Broken faces show clean, lighter stone.
      c=mix(c,vec3(.56,.41,.26)*(.62+.8*pit),.42*edge);
      c*=mix(vec3(.27,.19,.15),vec3(1.),smoothstep(.06,.8,open));
      // Blown sand rests on every ledge and in the lee of the carving.
      float lie=smoothstep(.72,.97,n0.y+.22*(pit-.4)+.12*(1.-open));
      c=mix(c,vec3(.50,.29,.135)*(.75+.5*dust),.8*lie);
      // Near the ground the sand has scoured it smooth and coloured it.
      c=mix(c,vec3(.43,.26,.135)*(.7+.7*pit),.45*smoothstep(7.,0.,vAt.y/span));
      diffuseColor.rgb=c;
      hewnAO=mix(.34,1.,open);
      hewnN=relief(grain,p*.17,n0,w,.62*(1.-.5*far)*(1.-.7*lie));
      hewnN=relief(grain,p.zxy*.71+.4,hewnN,w.zxy,.42*(1.-far)*(1.-.6*lie));
      hewnN=relief(joint,p*2.3,hewnN,w,.3*(1.-smoothstep(8.,45.,vViewPosition.z/span)));
      `).replace('#include <normal_fragment_maps>',`normal=normalize(normalMatrix*hewnN);`)
      .replace('#include <aomap_fragment>',`
      reflectedLight.indirectDiffuse*=hewnAO;reflectedLight.indirectSpecular*=hewnAO*hewnAO*.5;
      reflectedLight.directDiffuse*=mix(.72,1.,hewnAO);`)
  }
  return m
}
// Full carving nearby, a lighter copy beyond.
const specks=new Map()
export function carved(source,name,material,reach){
  const o=new T.LOD()
  for(const [suffix,from] of [['',0],['_far',reach],...reach<400?[['_far',640]]:[]]){
    const m=source.getObjectByName(name+suffix).clone()
    // At this distance a statue is a hundred pixels tall and stands in dust.
    if(from===640){if(!specks.has(name))specks.set(name,thin(m.geometry,.5));m.geometry=specks.get(name)}
    m.material=material;m.castShadow=m.receiveShadow=true
    o.addLevel(m,from,.06)
  }
  return o
}
function monuments(scene,gltf,noise,shapes,forest,rock,grain,block,joints){
  const source=gltf.scene, groups={}
  const old=hewn(rock,grain,block,joints)
  for(const key of ['Pharaoh','PharaohB','Sphinx','SphinxB'])groups[key]=()=>carved(source,key,old,270)
  for(const key of ['Seal']){
    const base=source.getObjectByName(key)
    base.traverse(o=>{
      if(o.isMesh){
        o.material=sandstone(o.material,rock,grain)
        o.material.vertexColors=!!o.geometry.attributes.color
        const colours={Sandstone:0xefd9bf,Gold:0xb59371,Shadow:0x45372e,Lapis:0x9e8871}
        if(colours[o.material.name])o.material.color.setHex(colours[o.material.name])
        o.castShadow=o.receiveShadow=true
      }
    })
    groups[key]=()=>base.clone()
  }
  const masonry=sandstone(new T.MeshStandardMaterial({color:0xffe6c3}),block,joints,true,rock)
  const gold=new T.MeshStandardMaterial({color:0xdfa047,roughness:.37,metalness:.74})
  const lod=pyramids(scene,objects,block,joints,rock,shapes)
  const water=valley(scene,masonry,gold,noise)
  const count={}
  for(const o of objects){
    if(!groups[o.type]&&o.type!=='Obelisk')continue
    let obj
    if(o.type==='Obelisk'){
      obj=new T.Group()
      for(const [y,r,h,mat] of [[10,2.8,24,masonry],[23,1.9,3,gold]]){
        const m=new T.Mesh(new T.CylinderGeometry(y===23?0:1.94,r,h,4).rotateY(.785).translate(0,y,0),mat)
        m.castShadow=m.receiveShadow=true
        obj.add(m)
      }
    }else{
      // No two neighbours have lost the same pieces.
      const k=count[o.type]=(count[o.type]??-1)+1
      obj=groups[o.type+(k%4===1||k%4===2?'B':'')]()
    }
    obj.position.set(o.x,height(o.x,o.s)-(o.type==='Sphinx'?2.1:1.35),-o.s)
    obj.rotation.y=o.rot
    obj.scale.setScalar(o.scale)
    scene.add(obj)
  }
  // Kings the height of a tower guard the outer citadels, up to their knees in sand.
  if(STORY)for(const [x,s,h] of [[-315,475,171],[312,1355,208],[-342,1910,152],[327,2260,189],[-314,3127,236]])for(const k of [-1,1]){
    const side=Math.sign(x),o=carved(source,k>0?'Pharaoh':'PharaohB',old,270)
    o.position.set(x-side*50,-9,-(s-6+k*17));o.rotation.y=-side*Math.PI/2;o.scale.setScalar(h/72);scene.add(o)
  }
  // The slab at the back of the mouth is gone. The tunnel starts there.
  const portal=hewn(rock,grain,block,joints,1.7),before=portal.onBeforeCompile
  portal.customProgramCacheKey=()=>'hewn-open'
  portal.onBeforeCompile=shader=>{
    before(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(abs(vAt.x)<8.65&&vAt.y>.1&&vAt.y<10.&&vAt.z<-10.&&vAt.z>-13.)discard;')
  }
  const gate=carved(source,'Gate',portal,620),seal=groups.Seal()
  gate.position.set(0,8.06,-END)
  seal.position.copy(gate.position)
  scene.add(gate,seal)
  const tunnel=passage(scene,[rock,grain,block,joints],forest)
  return (x,s,time)=>{
    lod(x,s)
    tunnel(s,time)
    water(s,time)
    seal.position.y=gate.position.y-13*mouthOpen(x,s)
  }
}

export async function kingdom(canvas,model,limited){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.1,1950)
  r.toneMapping=T.ACESFilmicToneMapping
  r.toneMappingExposure=.84
  r.shadowMap.enabled=true
  r.shadowMap.type=T.PCFShadowMap
  r.shadowMap.autoUpdate=false
  let lastX=Infinity,lastZ=Infinity
  const mobile=matchMedia('(pointer:coarse)').matches
  let scale=()=>1
  const resize=()=>{
    const {clientWidth:w,clientHeight:h}=canvas
    if(!w||!h)return
    camera.aspect=w/h
    r.setPixelRatio(scale()*Math.min(devicePixelRatio,Math.sqrt((mobile?940000:2320000)/(w*h))))
    r.setSize(w,h,false)
  }
  new ResizeObserver(resize).observe(canvas);resize()
  scale=steady(resize)
  const loader=new T.TextureLoader()
  const files=['sand_03','sandstone_cracks','large_sandstone_blocks'].flatMap(id=>['Diffuse','nor_gl'].map(type=>id+'-'+type+'.jpg'))
  const [horizon,gltf,animal,initialCar,sky,noise,forest,...maps]=await Promise.all([
    bakeHorizon(),
    new GLTFLoader().loadAsync('./colossi-worn.glb'),new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./caravan.glb'),loadCar(model),
    new HDRLoader().loadAsync('./sunset.hdr'),loader.loadAsync('./wear.webp'),loader.loadAsync('./forest-ahead.jpg'),
    ...files.map(name=>loader.loadAsync('./'+name))
  ])
  maps.forEach((t,i)=>{
    if(i%2===0)t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=6
  })
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  sky.mapping=T.EquirectangularReflectionMapping
  scene.environment=sky
  scene.environmentIntensity=.39
  // The HDR sun is at u=.600 in the capture. Tilt it down through the
  // mineral haze, keeping its azimuth consistent with the sand shadows.
  scene.environmentRotation.y=2.74
  const air={orbit:{value:0},eclipse:{value:0},duneSky:{value:sky},gust:{value:0},clock:{value:0},wisps:{value:noise}}
  const dome=new T.Mesh(new T.SphereGeometry(1620,40,24),new T.ShaderMaterial({
    uniforms:air,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      }`,
    fragmentShader:`
      varying vec3 dir;
      uniform sampler2D duneSky;
      uniform float gust,clock,eclipse,orbit; uniform sampler2D wisps;
      void main(){
        vec3 d=normalize(dir);
        float v=.5+asin(clamp(d.y*.72,-1.,1.))/3.141593;
        vec2 uv=vec2(fract(.5+(atan(d.z,d.x)+2.74)/6.283185),v);
        vec3 sun=normalize(vec3(-170.,81.,-245.));
        float glow=max(dot(d,sun),0.);
        vec2 wind=d.xz/(.09+max(d.y,0.))*.21+clock*.001;
        float curl=texture2D(wisps,wind*.53).g;
        float mist=texture2D(wisps,wind*vec2(.56,1.56)+curl*.14).r;
        vec2 belt=d.xz/max(.22,.26+d.y)*.33+vec2(clock*.0013,.01);
        float bank=texture2D(wisps,belt+curl*.031).r;
        float rolling=texture2D(wisps,belt*2.8+bank*.16).g;
        float edge=texture2D(wisps,belt*8.+rolling*.18).g;
        float front=smoothstep(.44,.74,bank*.6+rolling*.3+edge*.1+.16*d.y);
        float veil=mix(1.,.46,front);
        // Dust scatters the light. Pale gold low down, a washed-out blue above.
        vec3 colour=mix(vec3(.80,.37,.145),vec3(.36,.215,.125),smoothstep(-.02,.26,d.y));
        colour=mix(colour,vec3(.058,.056,.062),smoothstep(.10,.66,d.y));
        colour+=min(vec3(1.3),texture2D(duneSky,uv).rgb)*vec3(.03,.028,.022);
        colour+=vec3(.13,.075,.04)*smoothstep(.36,.86,mist*.67+curl*.33)*smoothstep(0.,.3,d.y);
        colour=mix(colour,vec3(.155,.085,.048)*(.55+1.*edge),front*.74);
        colour+=veil*(vec3(.72,.30,.085)*pow(glow,6.)+vec3(2.4,1.05,.32)*pow(glow,44.)+vec3(6.,3.1,1.25)*pow(glow,620.));
        // Two pale moons, thinned by the daylight in front of them.
        for(int i=0;i<2;i++){
          vec3 at=normalize(i==0?vec3(.46,.40,-.80):vec3(.70,.56,-.62));
          float size=i==0?.062:.021;
          vec3 q=(d-at)/size;
          float r=length(q);
          float lit=smoothstep(-.35,.75,dot(q,normalize(vec3(-.8,.15,-.3)))+.45*sqrt(max(0.,1.-r*r)));
          float seas=.72+.5*texture2D(wisps,q.xy*.16+float(i)*.4).r;
          colour+=vec3(.21,.15,.105)*lit*seas*(1.-smoothstep(.955,1.,r))*(1.-front*.6)*step(0.,dot(d,at));
        }
        // Only a few hundred metres of the valley see the eclipse. Preserve
        // the penumbra and the dusty red rim behind the high cloud cover.
        float corona=exp(-abs(length(d-sun)-.031)*208.);
        float solarDisc=smoothstep(.9997,.99983,glow);
        colour+=veil*vec3(18.,13.,8.)*solarDisc;
        vec3 crescent=colour*vec3(1.,.43,.29)+vec3(4.,.64,.15)*corona;
        vec3 occluder=normalize(sun+vec3(-.821,.18,.57)*orbit+vec3(0.,.002,0.));
        float lunarDisc=1.-smoothstep(.023,.025,length(d-occluder));
        vec3 lunar=mix(vec3(.046,.037,.038),vec3(.37,.12,.065),1.-veil);
        colour=mix(colour,crescent,eclipse);
        colour=mix(colour,lunar,lunarDisc*smoothstep(0.,.14,eclipse));
        vec3 air=vec3(.546,.242,.093);
        colour=mix(air,colour,smoothstep(-.02,.13,d.y));
        colour=mix(colour,air,clamp(gust*1.75,0.,1.));
        gl_FragColor=vec4(colour,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  dome.frustumCulled=false
  scene.add(dome)
  const sun=new T.DirectionalLight(0xffd699,5.15)
  const ambient=new T.HemisphereLight(0xb9a89c,0xb8693a,.92)
  sun.name='LGT_Key_Sunset'
  ambient.name='LGT_Fill_SandAndSky'
  scene.add(sun,sun.target,ambient)
  const broad=STORY?wideShadow(scene):null
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(mobile?1536:2048)
  Object.assign(sun.shadow.camera,{left:-112,right:112,bottom:-112,top:112,near:2,far:690})
  sun.shadow.radius=2.5
  sun.shadow.bias=-.00019
  sun.shadow.normalBias=.067
  scene.fog=new T.FogExp2(0xc38756,.0021)
  await rest(r)
  const terrain=sculptedSand(horizon,...maps)
  let car=initialCar
  const garage=new Map([[model,car]])
  async function changeVehicle(id){
    if(!garage.has(id)){
      const next=await loadCar(id)
      next.root.traverse(o=>o.castShadow=!!o.isMesh&&!o.material.transparent)
      garage.set(id,next)
    }
    scene.remove(car.root)
    car=garage.get(id)
    model=id
    scene.add(car.root)
    r.shadowMap.needsUpdate=true
  }
  await rest(r)
  scene.add(terrain,car.root)
  // No road here. Wide strips mark the line through the open sand.
  lay(scene,(s,x)=>({x,y:height(x,s),z:-s}),STORY?[1640]:[170,560,1080,1600,2160,2500],{width:7,length:13,tint:0xa8661c,plate:.34,metal:0xe0b566,lamp:0xd8a870})
  const dune=(s,x)=>({x,y:height(x,s),z:-s})
  if(!STORY)driftZones(scene,dune,[{s:1250,run:190},{s:2200,run:190}],{half:10,reach:70})
  // Each board stands behind a statue, out of sight from the crossing.
  if(!STORY)hide(scene,dune,[{s:249,offset:-48},{s:404,offset:-42},{s:1235,offset:-45},{s:1836,offset:-54},{s:2727,offset:38}],'desert',{width:2.2})
  // Sacred ibis: pale bodies and black wing tips.
  flock(scene,(s,x)=>({x,y:height(x,s),z:-s}),[[265,-20,6],[700,18,7],[1190,-19,6],[1680,20,5],[2060,-18,5],[2560,19,7]],{count:20,size:1.8,body:0xc79a62,tip:0x15110f,flap:7,spread:11})
  // Update the contact shadows during travel and near animated geometry.
  car.root.traverse(o=>o.castShadow=!!o.isMesh&&!o.material.transparent)
  await rest(r)
  const updateCity=monuments(scene,gltf,noise,horizon.masonry,forest,...maps.slice(2))
  await rest(r)
  const stride=walker(scene,animal,noise)
  const director=cinema(shots.sand,{floor:(x,z)=>height(x,-z)}),nose=new T.Vector3()
  const fortStone=hewn(...maps.slice(2),4.6)
  await rest(r)
  const forts=strongholds(scene,()=>carved(gltf.scene,'Fort',fortStone,560))
  await rest(r)
  // The thing under the sand, and the eclipse, belong to free drive.
  const beneath=STORY?()=>0:wake(scene,terrain.children[0].material,noise)
  const film=exposure(r,scene,camera,noise,mobile,limited,STORY?(await import('./story/lens.js')).lens():null)
  const animate=wind(scene,noise,mobile)
  await rest(r)
  // Gold dust overhead and lit sand all round: that is what the paint mirrors.
  const mirror=new T.Vector3(0,height(0,96)+1.1,-96)
  sun.color.setHex(0xffb673);sun.intensity=6.8
  sun.position.set(-170,81,mirror.z-245);sun.target.position.set(0,0,mirror.z)
  scene.updateMatrixWorld()
  r.shadowMap.needsUpdate=true
  await photographCalmly(r,scene,mirror,[car.root])
  const look=new T.Vector3()
  const lampGlow=new T.Color(0xffb468),tunnelDust=new T.Color(0x1d1c14),tunnelStone=new T.Color(0x55524b)
  const eclipseLight=new T.Color(0xff8151),eclipseDust=new T.Color(0xa6553b)
  const eye=new T.Vector3(),rotation=new T.Quaternion()
  const sunOffset=new T.Vector3(-170,81,-245),sunward=sunOffset.clone().normalize(),spot=new T.Vector3()
  const sunRight=new T.Vector3(0,1,0).cross(sunward).normalize(),sunUp=sunward.clone().cross(sunRight)
  const shadowPixel=224/sun.shadow.mapSize.x
  function draw(d,dt,brake,wide){
    const {x,s,h,time,speed,storm}=d
    const fx=Math.sin(h),fs=Math.cos(h)
    updateCity(x,s,time)
    stride(d)
    forts(s)
    const near=limited?0:beneath(d)
    const emergence=d.fromRift&&!limited?1-T.MathUtils.smoothstep(time,.18,1.95):0
    const ground=height(x,s)
    const grade=(height(x+fx*1.4,s+fs*1.4)-height(x-fx*1.4,s-fs*1.4))/2.8
    const cross=(height(x+fs,s-fx)-height(x-fs,s+fx))*.5
    car.root.position.set(x,ground+.04,-s)
    car.root.rotation.set(Math.atan(grade),-h,Math.atan(cross)+d.steer*d.slip*.045,'YXZ')
    if(d.paperLens&&time===0&&Number.isFinite(d.paperLens.travel))car.setTravel(d.paperLens.travel)
    car.damage?.sync(d)
    car.update(speed,d.steer,brake,dt)
    // The story puts its own people on the sand first, then points the camera at them.
    const story=draw.story
    story?.cast(dt,time,car.root)
    for(const patch of terrain.children){
      const {s:at,x:side,levels}=patch.userData,gap=Math.hypot(Math.max(0,Math.abs(s-at)-100),Math.max(0,Math.abs(x-side)-120))
      patch.visible=Math.abs(s-at)<970
      const now=levels.indexOf(patch.geometry.index),want=gap>(now>1?430:450)?2:gap>(now>0?210:230)?1:0
      if(now!==want)patch.geometry.setIndex(levels[want])
    }
    // The shadow box glides with the car by whole shadow pixels. In larger
    // steps the shadow of a pyramid arrived all at once, in smaller ones edges crawl.
    spot.set(x,0,-s-28)
    const across=Math.round(spot.dot(sunRight)/shadowPixel),along=Math.round(spot.dot(sunUp)/shadowPixel)
    if(lastX!==across||lastZ!==along||speed>.02||s>END-155||Math.abs(s-CROSSING)<180){
      r.shadowMap.needsUpdate=true
      lastX=across;lastZ=along
    }
    sun.target.position.copy(sunward).multiplyScalar(spot.dot(sunward)).addScaledVector(sunRight,across*shadowPixel).addScaledVector(sunUp,along*shadowPixel)
    sun.position.copy(sun.target.position).add(sunOffset)
    scene.fog.density=.0021+storm*.034
    air.clock.value=time
    air.gust.value=storm
    const shadowBand=T.MathUtils.smoothstep(Math.sin(s*.0057+x*.004+time*.038-.39),.06,1)
    const eclipse=story?0:1-T.MathUtils.smoothstep(Math.abs(s-1750),51,176)
    air.eclipse.value=eclipse
    air.orbit.value=T.MathUtils.clamp((s-1750)*.00045,-.1,.1)
    sun.color.setHex(0xffb673).lerp(eclipseLight,eclipse*.87)
    sun.intensity=(8.2-2.1*shadowBand)*(1-storm*.86)*(1-.55*eclipse)
    ambient.intensity=.92-.2*eclipse
    scene.fog.color.setHex(0xc38756).lerp(eclipseDust,eclipse)
    scene.environmentIntensity=.47-.07*shadowBand-.16*storm
    // Move into the shade of the lintel before reaching the portal plane.
    const shade=T.MathUtils.smoothstep(s,END-19,END+4)*(1-T.MathUtils.smoothstep(Math.abs(x),6,10))
    const inside=s>END+4
    scene.environmentIntensity*=1-.73*shade
    ambient.intensity*=1-.62*shade
    sun.intensity*=1-shade
    brightness((1.5-.22*shadowBand)*(1-.45*storm)*(1-.5*eclipse)*(1-.42*shade))
    if(shade){
      // Lamps pass overhead, one pair every eight metres.
      const lit=T.MathUtils.smoothstep(s,END+66,END+104),beat=.5+.5*Math.cos((s-END-4)*Math.PI/4)
      ambient.color.setHex(0xb9a89c).lerp(lampGlow,lit)
      ambient.groundColor.setHex(0xb8693a).lerp(tunnelStone,lit)
      ambient.intensity+=lit*(.05+.9*beat*beat)
      scene.fog.color.lerp(tunnelDust,shade)
      scene.fog.density*=1-.6*shade
    }else{ambient.color.setHex(0xb9a89c);ambient.groundColor.setHex(0xb8693a)}
    story?.light?.({sun,ambient,fog:scene.fog,scene})
    if(broad){
      broad(s)
      // With the storm standing over the valley there is less light in the dust, too.
      scene.fog.color.multiplyScalar(1-.52*film.lens.front.value.y)
      // Shade here is lit by the open sky, so it is a little cooler than the sand.
      if(!shade){ambient.color.setHex(0x9fa9bd);ambient.groundColor.setHex(0x9a5c36)}
    }
    // Nothing of the desert can be seen from in here.
    const deep=s>END+26
    terrain.visible=dome.visible=!deep
    const lift=model==='rift'?2.12:model==='kestrel'?.58:0
    const dist=(wide?11:7.95)+lift*1.78
    const yaw=h-(limited?0:d.steer*d.slip*.24)
    const cx=x-dist*Math.sin(yaw),cs=s-dist*Math.cos(yaw)
    // Keep clear of the tunnel walls.
    const clear=s>END-12?T.MathUtils.clamp(cx,-4.9,4.9):cx
    camera.position.set(clear,Math.max(height(cx,cs)+1.65,ground+lift+(wide?4.75:2.79)-grade*4.8),-cs)
    look.set(x+fx*10,ground+1.21+lift*.54+grade*5,-s-fs*10)
    camera.lookAt(look)
    camera.rotateX(.045)
    // The ground trembles while the thing below is close.
    if(near)camera.rotateZ(Math.sin(time*37)*.0011*near)
    camera.fov=emergence*14+(wide?65:53)+(limited?0:speed*.136)
    if(d.bonnet){
      // Stay ahead of the windscreen. An interior-to-chase interpolation
      // through an opaque roof would cover the road.
      camera.position.set(0,1.17+lift,-1.12).applyQuaternion(car.root.quaternion).add(car.root.position)
      camera.quaternion.copy(car.root.quaternion)
      camera.rotateX(-.04)
      camera.fov=64+Math.min(6,speed*.09)
    }
    const lens=d.paperLens
    if(lens){
      const duration=limited?.6:1.9
      if(time>=duration||wide!==d.paperView)delete d.paperLens
      else{
        const weight=1-T.MathUtils.smoothstep(time,.16,duration)
        eye.fromArray(lens.eye)
        if(d.bonnet===true)eye.z=Math.min(-.68,eye.z)
        eye.applyQuaternion(car.root.quaternion).add(car.root.position)
        rotation.fromArray(lens.rotation).premultiply(car.root.quaternion)
        camera.position.lerp(eye,weight)
        camera.quaternion.slerp(rotation,weight)
        camera.fov=T.MathUtils.lerp(camera.fov,lens.fov,weight)
      }
    }
    director.apply(camera,{s,car:car.root.position,forward:nose.set(fx,0,-fs),dt,ready:!story&&!d.bonnet&&!d.finished&&d.started!==false})
    const shot=story?.view(camera,car.root)
    if(!car.sit?.(d.bonnet===2&&!d.finished&&!shot,camera,{dt}))camera.updateProjectionMatrix()
    animate(d,dt,limited)
    film(d)
    if(d.finished){
      const q=car.root.quaternion.clone().invert()
      d.lens={eye:camera.position.clone().sub(car.root.position).applyQuaternion(q).toArray(),
        rotation:q.multiply(camera.quaternion).toArray(),fov:camera.fov,travel:car.travel}
    }
  }
  // Ready the first view behind the previous world. See series/patient.js.
  async function ready(step){
    if(!patient)return
    r.debug.checkShaderErrors=false
    await settleScene(r,scene)
    await film.calmly()
    await rehearse(r,()=>{r.shadowMap.needsUpdate=true;step()})
    r.shadowMap.needsUpdate=true
  }
  const stage=STORY?{coat,scene,renderer:r,camera,loadCar,noise,statues:gltf.scene,carved,hewn:(...a)=>hewn(...maps.slice(2),...a),sand:terrain.children[0].material,lens:film.lens,maps}:undefined
  return Object.assign(draw,{changeVehicle,calmly:ready,stage})
}
