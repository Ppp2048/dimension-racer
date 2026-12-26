import * as T from 'three'
import {smooth,type Pass} from '../strada-adoption/playable/pass/route.ts'
import {abrasive,impasto} from './pigment'
import {elevation,launches} from './ramps'
import {length} from './journey'

export async function stock(){
 const loader=new T.TextureLoader()
 const files=import.meta.glob('./stock/*.jpg',{query:'?url',import:'default',eager:true}) as Record<string,string>
 async function card(id:string){
   const [map,normalMap,roughnessMap]=await Promise.all(['Color','NormalGL','Roughness'].map(async name=>{
     const t=await loader.loadAsync(files['./stock/'+id+'001_1K-JPG_'+name+'.jpg'])
     t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2
     return t
   }))
   map.colorSpace=T.SRGBColorSpace
   const m=new T.MeshStandardMaterial({map,normalMap,roughnessMap,normalScale:new T.Vector2(.68,.68),
      side:T.DoubleSide,vertexColors:true,roughness:1})
   m.shadowSide=T.DoubleSide
   m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       vec3 fibre=texture2D(map,vMapUv).rgb;
       float l=dot(fibre,vec3(.27,.57,.16));
       diffuseColor.rgb*=mix(fibre,vec3(l),.74)*${id==='Paper'?'1.0':'2.18'};
       diffuseColor.rgb*=.78+.25*texture2D(roughnessMap,vMapUv*.19).r;
       float groove=abs(fract(vMapUv.x*19.)-.5);
       float fine=1.-smoothstep(.022,.108,fwidth(vMapUv.x));
       diffuseColor.rgb*=1.-.17*(1.-smoothstep(0.,.09,groove))*fine;
       vec2 sheet=fract(vMapUv*vec2(.85,1.42));
       float seam=min(sheet.x,sheet.y);
       float curl=1.-smoothstep(.012,.051,seam);
       float tear=1.-smoothstep(.005,.019,abs(seam-.012+.08*(l-.72)));
       float crease=1.-smoothstep(.0,.01,abs(sheet.y-.2*sheet.x-.53+.024*(l-.5)));
       float kraft=${id==='Cardboard'?'1.':'0.'};
       float glue=fine*step(.88,sheet.x)*(1.-smoothstep(.03,.055,abs(sheet.y-.69+.045*(l-.7))))*kraft;
       diffuseColor.rgb*=1.03-.1*curl+fine*(.18*tear*kraft-.12*crease);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.74,.47),glue*.19);`)
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.64+.32*roughnessFactor,.32,glue);')
   }
   m.customProgramCacheKey=()=>id
   return m
 }
 const [paper,kraft]=await Promise.all([card('Paper'),card('Cardboard')])
 return {paper,kraft}
}

export function desk(scene:T.Scene,pass:Pass,paper:T.MeshStandardMaterial,lunar=false){
 // A printed, gilded tile pattern on the existing sheet and ribbon. Both use
 // metres along the survey, so seams stay put under the car as it moves.
 const gilding=lunar?`
   if(st.y>3610.){
     float reach=smoothstep(3610.,3690.,st.y);
     vec2 slab=st*vec2(.57,.4);
     slab.x+=.5*mod(floor(slab.y),2.);
     vec2 seamDist=abs(fract(slab+.5)-.5);
     float joint=min(seamDist.x,seamDist.y);
     float cut=1.-smoothstep(.004,.009+min(.086,fwidth(joint)),joint);
     float slabId=fract(dot(floor(slab),vec2(.257,.421)));
     float off=abs(st.x);
     float band=abs(mod(off+3.5,7.)-3.5);
     vec3 jasper=vec3(.052,.094,.184)*(.72+.47*slabId);
     float sand=smoothstep(16.,56.,off);
     vec3 shade=mix(jasper,vec3(.46,.274,.135)*(.93+.18*sin(off*.53+st.y*.25)),sand);
     shade*=1.-.61*cut*(1.-sand);
     shade+=vec3(.65,.355,.067)*step(6.,off)*(1.-smoothstep(.045,.08+fwidth(off),band))*(1.-sand);
     diffuseColor.rgb=mix(diffuseColor.rgb,shade,reach*.88);
   }
 `:''

 impasto(scene,pass)
 const surface=new T.MeshStandardMaterial({map:paper.map,bumpMap:abrasive(),bumpScale:.019,roughness:.86})
 surface.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
    vec2 st=vMapUv;
    st.x*=4.585/5.4;
    float d=st.y;
    float fleck=texture2D(bumpMap,vBumpMapUv).r;
    float ramp=0.,stockType=0.;
    ${launches.map(({at},i)=>'if(abs(d-'+at+'.)<77.){ramp=d-'+at+'.;stockType='+ (i+1) +'.;}').join('\n')}
    float grit=(1.-smoothstep(57.,76.,abs(ramp)))*step(.5,stockType);
    float aged=smoothstep(710.,2600.,d);
    float sand=smoothstep(2890.,3230.,d);
    float ink=smoothstep(290.,620.,d);
    float fiber=texture2D(map,st/3.6).r;
    float grain=texture2D(map,st/19.).g;
    float x=abs(st.x+.021*sin(d*2.)+.014*sin(d*4.51)+.19*(fiber-.93));
    float lw=max(.008,fwidth(x));
    vec2 grid=abs(fract(st*1.45-.5)-.5)/max(fwidth(st*1.45),vec2(.001));
    float rule=1.-smoothstep(.0,1.24,min(grid.x,grid.y));
    float curb=1.-smoothstep(.026,.026+lw,abs(x-4.26));
    float rail=1.-smoothstep(.017,.017+lw,abs(x-4.04));
    float dash=1.-smoothstep(.1,.1+lw,x);
    float block=step(.5,fract(.5*d))*smoothstep(4.25,4.26+lw,x);
    float pencil=clamp(curb+rail*.54+.91*block+.82*dash*step(.51,fract(d*.159)),0.,1.);
    vec3 stock=mix(vec3(.81,.80,.773),vec3(.55,.376,.222),aged);
    stock=mix(stock,vec3(.584,.333,.147),sand);
    float seam=1.-smoothstep(0.,.021+fwidth(d),abs(mod(d+.04*st.x,11.)-5.5));
    float a=clamp(.98+(fiber-.94)*2.21+(grain-.94)*1.25,.48,1.26);
    stock*=mix(1.,a,.43+.53*ink);
    float tooth=1.-smoothstep(0.,.06+lw,abs(mod(d+.16*st.x,26.)-12.));
    stock*=1.-(1.-ink)*(.071*rule+.085*tooth+.12*(1.-smoothstep(.0,.054+lw,abs(x-3.9))));
    stock*=1.+(fleck-.434)*(.1+ink*.085);
    stock*=1.-ink*((.115*rule+.16*seam)*(1.-sand)+.19*smoothstep(3.3,4.67,x));
    stock*=1.-pencil*(.09+ink*.78)*(1.-.86*sand);
    float edge=step(3.86,x);
    vec3 gritBase=stockType<1.5?vec3(.16,.10,.07):stockType<2.5?vec3(.083,.06,.05):vec3(.25,.124,.05);
    vec3 abrasive=mix(gritBase,vec3(.78,.52,.24),edge)*(.48+1.19*fleck)*(.78+.26*grain);
    float arrow=1.-smoothstep(.42,.5+fwidth(d),abs(mod(ramp+x*.74,8.)-4.));
    float cue=arrow*step(-43.,ramp)*step(ramp,-2.)*(1.-smoothstep(2.9,3.,x));
    if(stockType>1.5&&stockType<2.5)cue=mix(cue,step(.65,fract(ramp*.24))*step(-53.,ramp),step(2.05,x));
    if(stockType>2.5)cue=max(cue,.82*(1.-smoothstep(.08,.14+lw,abs(x-2.96))));
    float tape=step(3.14,x)*step(x,3.74)*step(.44,fract((ramp-x)*.42));
    abrasive=mix(abrasive,vec3(.98,.82,.53),.87*max(tape,cue)*(.76+.4*fleck));
    stock=mix(stock,abrasive,grit);
    diffuseColor.rgb=mix(vec3(.066,.052,.052)+.8*pencil,stock,smoothstep(86.,104.,d));
${gilding}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.68+.25*grain,.98,grit);')
 }
 const geo=new T.BufferGeometry()
 const {positions,normals,indices,uv}=pass.ribbon
 geo.setAttribute('position',new T.BufferAttribute(positions,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 const lane=new T.Mesh(geo,surface)
 lane.receiveShadow=true;scene.add(lane)
 const pts:number[]=[],ids:number[]=[],colors:number[]=[],tex:number[]=[]
 for(let i=0;i<=length;i+=4){
   const r=pass.rows[i],k=T.MathUtils.smoothstep(i,770,2350),sand=T.MathUtils.smoothstep(i,2990,3180)
   const color=new T.Color('#f8f7f1').lerp(new T.Color('#ac8056'),k).lerp(new T.Color('#d9a169'),sand)
   for(const x of [-210,-22,-10,-6,0,6,10,22,210]){
     const j=pts.length/3
     pts.push(r.p.x+x*Math.cos(r.a),r.p.y-elevation(i)-.19+smooth(11,85,Math.abs(x))*Math.sin(i*.086+x)*2.7*k,r.p.z+x*Math.sin(r.a))
     colors.push(...color.clone().multiplyScalar(Math.abs(x)===10?1-k*.56:1).toArray())
     tex.push(x/6,i/6)
     if(i&&x!==-210)ids.push(j-10,j-9,j-1,j-9,j,j-1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids);g.computeVertexNormals()
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 const page=new T.MeshLambertMaterial({vertexColors:true,map:paper.map})
 page.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 st=vMapUv*6.;
     float fold=mod(st.y+st.x*.18,30.);
     float curl=1.-smoothstep(.0,.4,abs(fold-5.));
     float left=abs(st.x-9.);
     float dotMark=length(vec2(left,mod(st.y,6.)-3.));
     float mark=1.-smoothstep(.13,.165+fwidth(dotMark),dotMark);
     float ruled=step(left,1.7)*(1.-smoothstep(.02,.05+fwidth(st.y),abs(mod(st.y,2.)-1.)));
     float margin=1.-smoothstep(.015,.05+fwidth(left),abs(left-1.12));
     float graphite=mark*.56+.19*ruled+.31*margin+.105*curl;
     diffuseColor.rgb*=1.-graphite*(1.-smoothstep(390.,650.,st.y));
     ${gilding}`)
 }
 const floor=new T.Mesh(g,page)
 // Opaque street, architecture and car can reject hidden page fragments.
 floor.renderOrder=2
 floor.receiveShadow=true;scene.add(floor)
 const perMetre=indices.length/length
 return {mesh:floor,window(s:number,reverse:boolean,end=length){
    const from=Math.max(0,Math.floor((s-(reverse?332:36))/4))
    const to=Math.min(end/4,Math.ceil((s+332)/4))
    geo.setDrawRange(from*4*perMetre,(to-from)*4*perMetre)
    g.setDrawRange(from*48,(to-from)*48)
 }}
}

export function eclipse(scene:T.Scene){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0}},
 vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 v; uniform float time;
 void main(){
   vec2 q=v; q.y+=q.x*.14; float r=length(q);
   float orbit=atan(q.y,q.x);
   float drift=.6+.4*cos(orbit*7.+sin(r*125.-time*4.)+time*1.8);
   float plasma=exp(-abs(.316-r)*23.)*(.67+.6*drift);
   plasma+=exp(-abs(q.y)*57.)*(.82+.28*cos(r*142.+time*3.));
   plasma+=.45*exp(-abs(length(vec2(q.x,q.y*2.4))-.48)*43.);
   vec3 c=vec3(1.,.82,.67)*plasma;
   gl_FragColor=vec4(c*smoothstep(.292,.306,r),1.-smoothstep(.36,.92,r));
 }`})
 const mesh=new T.Mesh(new T.PlaneGeometry(68,68),material)
 mesh.position.set(0,39,-90);scene.add(mesh)
 return (station:number,time:number)=>{
  mesh.visible=station<90
  material.uniforms.time.value=time
 }
}

// Shadow anchor moves on the light's texel grid. The direction never follows the vehicle.
export function sunlight(scene:T.Scene,tour=false){
 const sun=new T.DirectionalLight(0xfff2da,2.13),fill=new T.HemisphereLight(0xfffaf3,0xe7cdb4,1.55)
 scene.add(sun,sun.target,fill)
 sun.castShadow=true
 const half=tour?144:42,resolution=tour?1792:1280
 Object.assign(sun.shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:1,far:tour?530:181})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(resolution,resolution)
 sun.shadow.bias=-.00022;sun.shadow.normalBias=.038;sun.shadow.radius=tour?1.08:2
 const dir=new T.Vector3(49,74,-37),axis=dir.clone().normalize()
 const across=new T.Vector3(0,1,0).cross(axis).normalize(),up=axis.clone().cross(across)
 const warm=new T.Color(0xffebcc)
 if(tour)dir.setLength(265)
 const snap=2*half/sun.shadow.mapSize.x
 return (p:T.Vector3,d:number)=>{
   const a=sun.target.position.copy(p)
   for(const u of [across,up])a.addScaledVector(u,Math.round(a.dot(u)/snap)*snap-a.dot(u))
   sun.position.copy(a).add(dir)
   const start=T.MathUtils.smoothstep(d,350,1300)
   sun.intensity=1.22+1.54*start;fill.intensity=1.83-.53*start
   sun.color.setHex(0xffffff).lerp(warm,start)
 }
}
