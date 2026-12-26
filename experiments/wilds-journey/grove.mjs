import {fronds} from './fronds.mjs'
import {buildRidge,mountainStone,modules} from './sun-ridge.mjs'
import {transplant} from './ridge-site.js'
import {stoneLight} from './sunlight.mjs'
import {precinct,copse} from './floodplain.mjs'
import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {common} from './work/env/light.js'
import {roadPoint,groundPoint,heading,random,creekExtent,noise} from './work/env/route.js'
import {seams} from './work/seams.mjs'
import {emergents} from './work/env/trees.js'

// Shared colour and relief maps for all LODs.
const family=name=>name.replace(/\d+$/,'')
const atlas={fig:'bark',drape:'bark',blade:'loam',lion:'stone',pylon:'stone',lintel:'stone',frieze:'stone',wall:'stone',column:'stone',temple:'stone'}
const vary='varying vec3 P,N,tone,localPoint; varying vec2 st; varying float height,gap;'
function surface(key,u,maps){
 const hero=key==='ivy'||key==='palm'
 const fade=({fern:39,moss:31,blade:59,root:31,snag:31,stump:31,drape:70,elder:135,fig:137,tangle:97,bloom:91})[key]
 const rock=key==='reef'
 const leaf=['blade','garden','moss','fern','palm','ivy','bloom'].includes(key)
 if(key==='thicket')return new T.ShaderMaterial({
   uniforms:u,side:T.DoubleSide,
   vertexShader:vary+`
     void main(){
       st=uv;tone=instanceColor;height=position.y;
       P=(instanceMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
     }`,
   fragmentShader:common+vary+`
     uniform sampler2D botany;
     void main(){
       vec4 c=texture2D(botany,st,-.68);
       if(c.a<.31)discard;
       vec3 leaf=mix(c.rgb,vec3(c.g),.18)*tone*vec3(.98,.85,.71);
       gl_FragColor=vec4(aerial(leaf*bounce*(.58+height*.088+.16*sin(P.x*.61+P.z*.33)),P),1.);
     }`
 })
 const tex=atlas[key]??key
 return new T.ShaderMaterial({
  uniforms:{...u,paint:{value:maps[tex]},relief:{value:maps[tex+'N']},loam:{value:maps.loam}},
  side:T.DoubleSide,
  vertexShader:vary+`
    uniform float clock;
    uniform vec3 playerPos;
    void main(){
      st=uv;localPoint=position;
      gap=distance(playerPos,instanceMatrix[3].xyz);
      tone=instanceColor;
      height=position.y;
      P=(instanceMatrix*vec4(position,1.)).xyz;
      mat3 M=mat3(instanceMatrix);
      N=normalize(M*(normal/vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2]))));
      ${leaf?'P.x+=.018*height*sin(clock*1.3+P.z+P.x*.73);':''}
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
  fragmentShader:common+vary+`
    ${tex==='stone'?stoneLight:''}
    uniform sampler2D paint,relief,loam; uniform float odometerWild;
    void main(){
      if(odometerWild>=372.&&odometerWild<=922.&&P.y<0.)discard;
      // An overlap in metres, sampled with the complementary mask of the
      // distant fronds. The shadow atlas uses its own opaque depth material.
      ${hero||fade?`
      float noise=foliageRank(gl_FragCoord.xy);
      if(passId<.5&&noise<${hero?'smoothstep(19.,30.,gap)':`smoothstep(${(fade*.71).toFixed(1)},${fade}.0,gap)`})discard;
      `:''}
      vec4 c=texture2D(paint,st);
      ${leaf?'if(c.a<.41)discard;':''}
      vec3 n=normalize(N);
      if(!gl_FrontFacing)n=-n;
      vec3 face=n;
      vec4 b=texture2D(relief,st);
      vec3 x=dFdx(P),y=dFdy(P);
      vec2 a=dFdx(st),e=dFdy(st);
      vec3 t=cross(y,n)*a.x+cross(n,x)*e.x;
      vec3 r=cross(y,n)*a.y+cross(n,x)*e.y;
      n=normalize(n+.49*(safeNorm(t)*(b.r*2.-1.)+safeNorm(r)*(b.g*2.-1.)));
      vec3 col=c.rgb*tone;
      ${tex==='bark'?`
       // Two metre detail scale on vertical wood, soft cavity occlusion.
       vec2 barkUV=vec2(P.x*.41+P.z*.29,P.y*.5);
       vec3 flutes=texture2D(relief,barkUV).rgb;
       float cavity=texture2D(paint,barkUV).g;
       col*=vec3(1.15,1.064,.98)*(.78+min(.73,4.4*cavity));
       vec3 mulch=texture2D(loam,P.xz*.24+P.y*vec2(.081,.116)).rgb;
       float bed=mulch.g*1.8+cavity*.9+n.y*.16+.15*flutes.r+.077*sin(.72*P.y+.81*P.z);
       vec3 velvet=vec3(.082,.157,.024)*(.46+2.24*mulch.g+1.16*flutes.g);
       col=mix(col,velvet,.79*smoothstep(.29,.56,bed));
       n=normalize(n+.32*(safeNorm(t)*(flutes.r*2.-1.)+safeNorm(r)*(flutes.g*2.-1.)));
      `:''}
      ${tex==='stone'?`
        // Larger courses for the massive walls. Break repetition between
        // stones with a coordinate hash, micro-normal and rain streaks.
        vec2 masonry=st*.71;
        vec3 mortar=texture2D(paint,masonry).rgb;
        vec3 dust=texture2D(loam,P.xz*.07+P.y*vec2(.036,.089)).rgb;
        vec2 cell=masonry*vec2(5.,8.);
        cell.x+=.5*mod(floor(cell.y),2.);
        float grain=fract(sin(dot(floor(cell),vec2(93.1,35.21)))*4583.71);
        vec2 seam=abs(fract(cell)-.5);
        float gap=1.-smoothstep(.011,.056+min(.14,fwidth(cell.y)),.5-max(seam.x,seam.y));
        float runoff=texture2D(loam,vec2(P.x*.43+P.z*.29,P.y*.036)).g;
        float reliefY=dot(mortar,vec3(.32,.54,.14));
        vec3 limestone=vec3(.83,.785,.70)*(.104+1.87*reliefY+.21*dust.g);
        col=mix(limestone,mortar,.21)*tone*(.8+.35*grain-.27*gap);
        col*=.76+min(.31,runoff*1.7);
        vec3 cut=texture2D(relief,masonry).rgb;
        n=normalize(n+.72*(safeNorm(t)*(cut.r*2.-1.)+safeNorm(r)*(cut.g*2.-1.)));
        ${rock?'col=mix(col*.79,dust*vec3(.74,.83,.56),.7);':''}
      `:''}
      ${['blade','garden','ivy','palm','bloom'].includes(key)?`
        float d=abs(st.x-.5);
        float vein=sin(st.y*173.-d*17.)*.072+.92;
        col=tone*vec3(.131,.174,.070)*(.73+c.g*1.19)*vein*(1.-.36*d);
        col+=vec3(.14,.18,.033)*(1.-smoothstep(.0,.024,d));
        n=normalize(n+safeNorm(r)*vein*.19);
      `:''}
      ${tex==='stone'||tex==='bark'?`
        vec3 growth=texture2D(loam,vec2(P.x+P.z*.47,P.y-P.z*.81)*.126).rgb;
        float patina=smoothstep(.05,.29,growth.g*.94+.094*n.y+.12*max(0.,1.-abs(height)*.42)+.042*sin(P.x*2.+P.y*.27));
        col=mix(col,vec3(.049,.113,.026)*(growth.g*4.+.44),patina*.82);
      `:''}
      ${leaf?`
        float luma=dot(col,vec3(.28,.59,.13));
        col=mix(col,vec3(luma),.21);
        float age=sin(P.z*.56+P.x*.47+height*1.72);
        col*=vec3(1.02+.14*age,.94+.07*age,1.05-.09*age);
      `:''}
      float visibility=surfaceLight(P,face);
      float diffuse=max(0.,dot(n,sun));
      vec3 v=safeNorm(cameraPosition-P);
      ${key==='lion'?'col*=vec3(1.37,1.12,.75);':''}
      ${key==='frieze'?'col=mix(col,tone*.22,.27);':''}
      ${tex==='stone'?`
      vec3 lit=sunOnStone(col,n,face,v,P,visibility,b.a,patina);`:`
      float wet=1.-b.a*.78;
      float spec=pow(max(0.,dot(n,normalize(v+sun))),mix(11.,67.,wet))*wet;
      vec3 lit=col*(ambientLight(n,P)*1.14+keyLight*visibility*diffuse);
      lit*=${leaf?'1.34':'1.16'};
      lit+=keyLight*spec*visibility*.083;`}
      ${tex==='bark'?'lit+=col*(vec3(.31,.29,.19)+.62*max(0.,n.y));':''}
      ${key==='ivy'||key==='palm'?'lit+=col*vec3(.27,.43,.06)*(1.+.68*sin(.84*P.y+.41*P.x));':''}
      ${leaf?'lit+=col*vec3(.76,.92,.42)*max(0.,dot(-sun,n))*(.33+.86*visibility);':''}
      ${tex==='stone'&&key!=='lion'?`
       float pat=smoothstep(.1,.28,texture2D(loam,P.xz*.19+P.y*.07).g+.065*n.y);
       lit=mix(lit,lit.g*vec3(.58,1.01,.28),pat*.8);
       lit+=vec3(.034,.032,.026)*(.42+diffuse*visibility)*(1.-pat);
       lit*=.68+.32*smoothstep(-.78,.12,n.y);
       lit*=1.14;
       ${key==='citadel'?`
         float tier=floor(height/6.2),rise=mod(height,6.2);
         float depth=27.5-tier*4.225-max(abs(localPoint.x),abs(localPoint.z));
         if(height>0.&&height<31.){
           float recess=smoothstep(.22,2.22,depth);
           float eave=smoothstep(4.25,5.27,rise)*(1.-smoothstep(5.27,5.48,rise));
           lit*=(1.-.77*recess)*(1.-.46*eave);
         }
       `:''}
       ${key==='crown'?'lit*=vec3(1.08,1.025,.92)*(.88+.22*smoothstep(.1,.24,mod(height,.86)));':''}
       if(P.y<1.42)lit*=mix(.53,1.,smoothstep(.02,1.42,P.y));
      `:''}
      ${key==='bloom'?`lit+=tone*vec3(.19,1.,.67)*smoothstep(2987.,3078.,odometerWild)*(.76+.28*sin(clock*3.+P.x));`:''}
      ${key==='braid'?`lit+=vec3(.021,.214,.103)*smoothstep(3000.,3078.,odometerWild)*max(0.,-n.y+.16)*(.8+.2*sin(P.x*4.-clock*3.));`:''}
      float arrival=step(3090.,odometerWild);
      lit+=mix(vec3(.055,.53,.28),vec3(.15,.42,1.),arrival)*smoothstep(3010.,3080.,odometerWild)
        *exp(-abs(odometerWild-3090.)*.06)*exp(-length(P-playerPos)*.081)*(.43+max(0.,n.y));
      gl_FragColor=vec4(aerial(lit,P),1.);
    }`
 })
}
import {opening,vaults,viaduct,bankPose} from './threshold.mjs'
Object.assign(atlas,{elder:'bark',tangle:'bark',reef:'stone',citadel:'stone',crown:'stone',carving:'stone',voussoir:'stone',braid:'bark',palm:'loam',ivy:'loam',guardian:'stone',arcade:'stone',shrine:'stone',vault:'stone',bloom:'loam'})
export async function grow(scene,u,renderer){
 const base='./grove/'
 const loader=new T.TextureLoader()
 const maps={}
 const [delta,file,ridge]=await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base+'delta.glb'),new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base+'sanctuary.glb'),new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base+'andes.glb'),
 ...['fern','moss','root','snag','stump','loam','stone','bark'].flatMap(k=>[k,k+'N']).map(async k=>{
    const t=await loader.loadAsync(base+k+'.webp')
    t.flipY=false
    t.wrapS=t.wrapT=T.RepeatWrapping
    if(!k.endsWith('N'))t.colorSpace=T.SRGBColorSpace
    t.anisotropy=2
    maps[k]=t
    renderer.initTexture(t)
 })])
 u.humus.value=maps.loam;u.slabMap.value=maps.stone
 const source=new Map([['vault',viaduct()]])
 for(const lib of [delta,file,ridge])lib.scene.traverse(o=>{if(o.isMesh)source.set(o.name,o.geometry)})
 const rng=random(2048),between=(a,b)=>a+rng()*(b-a)
 const records=new Map(),pose=new T.Object3D()
 const [entrance,exit]=seams.map(s=>s.d)
 const activate=opening(scene,u,exit)
 function add(name,d,l,h,size=1,yaw=0,tone=[1,1,1],tilt=0,along=0){
   const p=h===null?groundPoint(d,l,-.064):roadPoint(d,l,h)
   if(along)p.addScaledVector(new T.Vector3(Math.sin(heading(d)),0,-Math.cos(heading(d))),along)
   pose.position.copy(p)
   pose.rotation.set(0,-heading(d)+yaw,tilt,'YXZ')
   if(Array.isArray(size))pose.scale.fromArray(size)
   else pose.scale.setScalar(size)
   if(name==='vault')bankPose(pose,d)
   pose.updateMatrix()
   if(!records.has(name))records.set(name,[])
   records.get(name).push({d,m:pose.matrix.clone(),c:new T.Color(...tone)})
 }
 function plant(d,l,h,scale,rich=false){
   const name=rich?'fern'+(rng()>.5?1:2):rng()>.58?'fern'+(rng()>.5?0:3):'blade'+(rng()>.5?0:1)
   const s=name.startsWith('blade')?scale*.365:scale
   add(name,d,l,h,s,6.28*rng(),[between(.64,1.13),between(.87,1.36),between(.61,1.13)])
 }
 for(let d=entrance+2;d<exit-12;d+=between(1.32,2.8)){
   if(d>496&&d<786)continue
   const bank=rng()<.5?-1:1
   if(rng()<.54)add('moss'+Math.floor(rng()*6),d,bank*between(4.42,4.94),null,between(.52,1.26),rng()*6)
   if(rng()<.19)add('root0',d,bank*5.16,null,[1.4,.49,1.93],rng()*6)
   if(rng()<.32)add('palm',d,bank*(bank>0&&creekExtent(d)>.14?13:between(5.9,10.2)),null,between(.45,1.2),6*rng())
   for(const sign of [-1,1]){
     const wet=sign>0&&creekExtent(d)>.27
     const edge=wet?5.04:between(5.66,7.71)
     const patch=noise(d*.083,sign*11)
     if(!wet||rng()>.65)plant(d,sign*edge,null,between(1.03,2.24)*(wet?.46:1),rng()<.21)
     if(!wet&&patch>-.21){
       plant(d+1,sign*(edge+1.52),null,between(1.78,3.58))
       add('moss'+Math.floor(rng()*6),d,sign*between(5.22,6.03),null,between(.78,1.67),rng()*6)
       if(rng()<.23)add(rng()>.5?'root0':rng()>.5?'snag0':'stump0',d,sign*7.05,null,between(1.28,2.74),rng()*6)
     }
   }
 }
 for(const [d,initial,t,yaw] of emergents()){
     const l=transplant(d,initial)
     const sign=Math.sign(l)
     const y=groundPoint(d,l).y-roadPoint(d,l).y-1.6
     const v=Math.floor(rng()*3),kind=Math.floor(d*.019+v+(sign>0?2:0))%5
     const elder=kind<3
     add(elder?'elder'+kind:'fig'+v,d,l,y,t,yaw)
     if(elder){
       if(kind===1)add('snag0',d+2,sign*6.7+l-initial,null,1.37,yaw)
       add('tangle',d,l-sign*1.4*t,y+9*t,[.67,t*1.4,1],yaw)
       add('palm',d,l-sign*1.83*t,y+4.7*t,.62,yaw)
       add('ivy',d,l-sign*2*t,y+9*t,1.44,yaw)
     }
     add('ivy',d,l-sign*t*1.66,y+7.4*t,[.87,t*1.53,1],-sign*Math.PI/2)
     if(rng()>.3)add('palm',d,l-sign*1.37*t,y+t*4.4,.51,rng()*6)
     for(let i=0;i<3;i++){
        const z=d+between(-4,4),x=sign*between(3.4,9.3)+l-initial
        add('drape',z,x,y+t*between(14.3,17.6),t,between(-1.46,1.46),[.53,.79,.37])
     }
 }
 const lapis=[.18,1.06,1.43],ochre=[1.89,1.44,.81]
 function gate(d,j){
   const s=j===1?1.26:1
   for(const sign of [-1,1]){
     const x=sign*9.84*s
     add('pylon',d,x,-.38,s)
     if(j!==0)add('lion',d-4.36*s,x,4.2*s,s,0,ochre)
     for(let i=0;i<5;i++){
       const x1=x+between(-2.6,2.6)
       add('ivy',d-3.27*s,x1,between(12.5,18.2)*s,between(.6,1.36),.06,[.54,.88,.31])
       plant(d-3.38*s,x1,14.16*s,2.77)
     }
   }
   add('lintel',d,0,0,s)
   add('carving',d,0,0,s,0,[1.24,1.16,.96])
   for(const sign of [-1,1]){
     add('tangle',d-4*s,sign*9.5*s,15.4*s,[.93,1.54,1],0)
     add('ivy',d-4*s,sign*9*s,14*s,[1.47,2.2,1],0)
   }
   add('frieze',d,0,0,s,0,j===2?ochre:lapis)
   for(let i=0;i<11;i++){
     const x=between(-7,7)
     plant(d-2.49*s,x,13*s,between(1,3.15))
     if(i%2)add('ivy',d-3.2*s,x,13.44*s,.78,rng()*.4,[.58,.92,.46])
   }
 }
 for(let z=12;z<91;z+=8)for(const s of [-1,1]){
   add('column',z,s*5.12,-.06,.8)
   add('lion',z,s*5.11,1.22,.74,-s*Math.PI/2,ochre)
 }
 gate(408,1);gate(1470,2)
 vaults(add)
 for(const d of [536,627,716]){
    const side=d===627?1:-1
    add('arcade',d,0,-2.6,1.23)
    add('voussoir',d,0,-2.6,1.23,0,[1.16,1.13,1.05])
    add('tangle',d-2.38,side*6.66,17,[.73,1.17,1])
    add('ivy',d-2.42,side*7.4,15,1.61)
    for(let j=0;j<6;j++){
      const x=side*(7.8-j*1.68)
      add('palm',d-2,x,16.84,.87,j)
      add('ivy',d-2.27,x,17.5,1.53)
    }
    add('palm',d,side*7.84,18.96,1.21)
    for(const s of [-1,1])add('pier',d,s*9.8,-27,[.57,1.33,.87],0,[.91,1.05,.67])
 }
 for(let d=515;d<762;d+=14){
    for(const side of [-1,1]){
       if(rng()>.35)add('ivy',d,side*4.51,.04,[1.42,.54,1],Math.PI/2)
       if(rng()>.35)add('root0',d,4.22*side,-.14,[.99,.51,2.3],.4)
    }
 }
 for(const [d,x] of [[314,-10],[478,11],[1143,-11],[1255,-12],[1756,11],[1912,-10],[2567,-10],[2940,12]]){
   add('shrine',d,x,-.63,1,-Math.sign(x)*1.2)
   add('fig1',d,x,6.05,.77,3.16)
   add('ivy',d,x-Math.sign(x)*2.65,6.71,[1.49,1.1,1],1.57)
 }
 for(const [d,l] of [[393,8.8],[393,-8.8],[1450,-8.7],[1450,8.7],[1739,10],[2607,-9]]){
   add('guardian',d,l,-.17,1.27,l>0?-.48:.48,[1.29,1.26,1.02])
   add('ivy',d,l,4.8,.71,.52)
 }
 for(const [d,l,s] of [[1697,0,1.31],[1848,0,1.63],[1828,-28,1.57],[1856,24,1.54],[2647,0,1.08]]){
   add('arcade',d,l,-1.2,s)
   add('voussoir',d,l,-1.2,s)
   add('tangle',d-1.98*s,l+4.8*s,16*s,s)
   for(let x=-8;x<=8;x+=3){
     add('ivy',d-1.87*s,l+x*s,16.68*s-1.2,s*.92)
     add('palm',d-1.78*s,l+x*s,16.53*s-1.2,.67)
   }
 }
 for(const d of [entrance+3,196,277,466,824,1060,1176,1326,1554,1946,2250,2544,2669,2888,2988,exit]){
   const portal=d===exit
   const v=portal?0:Math.floor(rng()*3)
   const size=portal?1:between(.98,1.16)
   add('braid'+v,d,0,0,size)
   for(const sign of [-1,1]){
     add('fig'+(sign<0?1:2),d,sign*10.6*size,-1.4,[1.42,1.31,1.38],rng()*6)
     for(let j=0;j<4;j++){
       add('ivy',d-2.6,sign*(9.2+j*.56),12+j*2.1,1.44)
       add('palm',d-1.25,sign*9,9+j*2.13,.69)
     }
     for(let i=0;i<6;i++){
       add('palm',d-1.5,sign*between(6.8,11),i*.76,between(.4,1.03),i*1.83)
       add('ivy',d-2.3,sign*between(7.3,9.8),between(6,13),between(.65,1.42),rng()*.61)
     }
   }
   for(let i=0;i<12;i++){
     const a=(i+.49)*Math.PI/12
     const x=9.1*Math.cos(a)*size,y=(-1.75+(11.49+v*.7)*Math.sin(a)**.79)*size
     if(i%2===0)add('drape',d-1.18,x,y+.24,.53)
     add('ivy',d-1.3,x,y+.54,between(.48,.83),.36)
     add('palm',d-1.19,x,y+.9,between(.27,.54),i*1.8)
     if(portal){
       for(let j=0;j<3;j++){
          const scale=between(.53,1.36),tint=rng(),aqua=rng()
          add('bloom',d-1.96,x*.96+(tint-.5)*1.44,y+.19+(aqua-.5)*1.57,
            scale*(i%3===0?1.23:.79),j*2.4,[tint*1.3,.62,aqua*1.25])
       }
     }
   }
 }
 for(const [d,side,count] of [[310,-1,3],[436,1,3],[1080,-1,2],[1441,-1,3],[1437,1,2],[1764,-1,3],[2015,1,2],[2660,-1,2]]){
   for(let i=0;i<count;i++){
     const z=d+i*7.5,x=side*9.45,y=between(-1.38,.46)
     if(rng()>.22){
       add('wall',z,x,y,1,-side*Math.PI/2)
       add('ivy',z,side*8.46,y+4,.85,-side*Math.PI/2,[.64,.88,.45])
       plant(z,side*8.64,y+3.84,2.19)
     }
     const broken=rng()<.24
     add('column',z,side*7.4,broken?.64:0,between(.85,1.24),Math.PI/2,[1.19,1.1,.89],broken?1.49:.03)
   }
 }
 for(const [d,x,h,s] of [[476,-43,-4,.9],[850,57,14,1.36],[1512,-49,-3,1.22],[1820,-72,-7,1.54],[2810,85,16,1.36]]){
   const facing=-Math.sign(x)*1.57
   if(d===1820||d===1512){
      const angle=facing-.57,top=h+41*s
      add('citadel',d,x,h,s,angle,[1.08,1.05,1])
      add('crown',d,x,top,s*.94,angle)
      add('pylon',d,x,h-17*s,[s*7.9,1.14*s,s*9],angle,[.58,.64,.43])
      for(let tier=0;tier<5;tier++){
        const w=(27.3-tier*4.23)*s,y=h+(6.19*tier+6.1)*s
        for(const side of [0,-Math.PI/2,Math.PI/2]){
          const a=side+angle
          for(let i=0;i<6;i++){
             const dx=(i/5-.5)*w*1.9
             if(Math.abs(dx)<5*s&&side===0)continue
             const off=w*Math.sin(a)+dx*Math.cos(a),along=dx*Math.sin(a)-w*Math.cos(a)
             // Place in the same tangent frame as the temple on this bend.
             add('thicket',d,x+off,y,.54+.29*Math.cos(i+tier),i,undefined,0,along)
             if(i%2===0)add('ivy',d,x+off,y+.4,1.69,a,undefined,0,along)
             if(i===4)add('tangle',d,x+off,y+.3,1.38,a,undefined,0,along)
          }
        }
      }
      continue
   }
   add('temple',d,x,h,s,facing,[1.27,1.14,.91])
   add('shrine',d,x,h+39*s,s*1.21,facing)
   if(x<0)add('pylon',d,x,h-17.9*s,[s*8.25,1.04*s,s*9.38],facing,[.51,.59,.36])
   for(let j=0;j<6;j++){
     const l=x-Math.sign(x)*s*(28.5-j*3.45)
     for(let i=-2;i<=2;i++){
       const z=d+i*s*(11-j*1.44)
       add('ivy',z,l,h+s*(j*6+3.1),s*1.36,Math.PI/2,[.5,.77,.46])
       if(i!==0&&j%2===0)add('garden',z,l,h+s*(j*6+2.4),s*1.56,i+j,[.61,.92,.39])
       plant(z,l,h+s*(j*6+2.75),s*3.54)
     }
   }
 }
 // Reuse scanned foliage instead of the opaque Blender proxy at close range.
 source.set('thicket',copse())
 source.set('garden',source.get('blade1'))
 source.set('pier',source.get('pylon'))
 atlas.pier='stone';atlas.garden='loam'
 buildRidge(add)
 const ridgeMaterial=mountainStone(u,maps)
 const bins=[],materials={},counts={}
 for(const [name,list] of records){
    const key=family(name)
    if(!source.has(name))throw Error('Missing '+name)
    const reach=({crown:410,citadel:410,thicket:320,tangle:102,carving:238,voussoir:225,elder:141,pier:340,garden:159,guardian:124,shrine:143,braid:169,palm:57,arcade:293,vault:320,ivy:77,bloom:97,temple:435,pylon:276,lintel:276,frieze:255,wall:159,column:135,lion:118,drape:74,fig:146,blade:64,fern:42,moss:33})[key]||33
    const mat=modules[key]?ridgeMaterial:materials[key]??=surface(key,u,maps)
    const obj=new T.InstancedMesh(source.get(name),mat,list.length)
    obj.name=name
    obj.setColorAt(0,list[0].c)
    obj.frustumCulled=true
    if(['moss','fern','drape','garden','ivy','palm','root','stump','snag'].includes(key))obj.layers.set(2)
    else if(['blade','bloom'].includes(key))obj.layers.set(4)
    scene.add(obj)
    counts[name]=list.length
    const hero=key==='palm'||key==='ivy'
    list.sort((a,b)=>a.d-b.d)
    bins.push({obj,list,reach:modules[key]??(hero?37:reach)})
    if(hero){
       const {geo,mat}=fronds(key==='palm',u)
       const proxy=new T.InstancedMesh(geo,mat,list.length)
       proxy.name=name+' middle';proxy.layers.set(9)
       scene.add(proxy)
       bins.push({obj:proxy,list,reach:90,middle:true})
    }
 }
 const island=precinct(scene,renderer,u,source,name=>materials[name]??=surface(family(name),u,maps))
 let previous=-Infinity
 let rear=false
 function update(d,progress=0,car,around=false){
    activate.update(d,progress,car);island.update(d)
    if(Math.abs(previous-d)<4&&around===rear)return
    rear=around
    previous=d
    // Draw all visible instances of a species as a single batch.
    for(const bin of bins){
       const {obj,list,reach}=bin
       let n=0
       const back=around?reach:Math.min(reach,reach>=290?97:32)
       // Sort once per four metres. Shorter auxiliary passes draw prefixes
       // of the same GPU buffer without rewriting matrices between passes.
       const nearby=list.filter(x=>x.d>=d-back&&x.d<=d+reach&&(!bin.middle||Math.abs(x.d-d)>9||x.m.elements[13]>10))
       nearby.sort((a,b)=>Math.abs(a.d-d)-Math.abs(b.d-d))
       bin.cube=bin.mirror=0
       for(const item of nearby){
          const gap=Math.abs(item.d-d)
          if(gap<41)bin.cube++
          if(gap<89)bin.mirror++
          obj.setMatrixAt(n,item.m)
          obj.setColorAt(n++,item.c)
       }
       bin.full=n
       obj.visible=n>0
       obj.count=n
       if(!n)continue
       obj.computeBoundingSphere()
       for(const [attr,stride] of [[obj.instanceMatrix,16],[obj.instanceColor,3]]){
          attr.clearUpdateRanges()
          attr.addUpdateRange(0,n*stride)
          attr.needsUpdate=true
       }
    }
 }
 update(130)
 function select(pass){
   for(const b of bins){
     b.obj.count=pass===1?b.mirror:pass===2?b.cube:b.full
     b.obj.visible=b.obj.count>0
   }
 }
 return {effects:activate.effects,counts,update,maps,select,reflect:island.reflect}
}
