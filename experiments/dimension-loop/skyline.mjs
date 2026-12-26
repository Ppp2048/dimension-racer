// Skyline • title sequence only. Metres, Y up, car heading +Z.
// The offline camera crosses the timeline seam in one tracking shot.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const V=T.Vector3,pi=Math.PI
const x=z=>13*Math.sin(z*.018)
const yaw=z=>Math.atan(.234*Math.cos(z*.018))
const place=(z,u,y=0)=>new V(x(z)+u*Math.cos(yaw(z)),y,z-u*Math.sin(yaw(z)))
const ease=u=>u*u*(3-2*u)
const math=`
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float cloud(vec2 p){
 return .51*noise2(p)+.27*noise2(p*2.1)+.13*noise2(p*4.4)+.07*noise2(p*9.);
}
`
export async function setup({url,width:W,portrait=false}){
 const H=portrait?W*16/9:W*9/16
 const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
 renderer.setSize(W,H)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,W/H,.035,8000)
 const mirror=cam.clone(),stage=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const settings={type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}
 const plate=new T.WebGLRenderTarget(W,H,{...settings,samples:4})
 plate.depthTexture=new T.DepthTexture(W,H)
 const focus={value:7}
 const wet=new T.WebGLRenderTarget(W/2,H/2,settings)
 const globe=new T.WebGLCubeRenderTarget(256,settings)
 const probe=new T.CubeCamera(.1,6000,globe)
 const shadow={value:new V()},clock={value:0}
 const worldVert=`
 varying vec3 P;varying vec2 U;
 void main(){U=uv;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
 `
 const surface=(geo,body,uniforms={})=>{
   const m=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:worldVert,uniforms,
    fragmentShader:math+'varying vec3 P;varying vec2 U;\n'+body}))
   scene.add(m);return m
 }
 const sky=surface(new T.SphereGeometry(4800,80,40),`
 void main(){
   vec3 d=normalize(P-cameraPosition);float e=max(d.y,0.);
   vec2 sky=d.xz/(.08+e);
   float sun=pow(max(0.,dot(d,normalize(vec3(.61,.04,1)))),5.);
   vec3 low=mix(vec3(.34,.46,.88),vec3(1.98,.43,.34),sun);
   vec3 c=mix(vec3(.003,.012,.054),low,exp(-9.5*e));
   float cirrus=cloud(sky*vec2(1.4,3.9)+10.);
   c*=.74+.3*cirrus;
   c+=vec3(.3,.1,.15)*smoothstep(.45,.8,cirrus)*exp(-5.*e);
   vec2 st=d.xy*530.+135.*d.z;
   c+=step(.997,hash(floor(st)))*exp(-17.*dot(fract(st)-.5,fract(st)-.5))*smoothstep(.08,.35,e)*2.;
   vec3 axis=normalize(vec3(.042,.26,1.));
   vec3 side=normalize(cross(axis,vec3(0,1,0))),up=cross(side,axis);
   vec2 q=vec2(dot(d,side),dot(d,up))/.104;
   float r=length(q);
   if(dot(d,axis)>0.){
     if(r<1.){
       vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));
       float light=max(0.,dot(n,normalize(vec3(-1,.25,-.41))));
       c=c*.44+vec3(.007,.02,.068)+vec3(.78,.73,1.)*pow(light,.74)*(.46+cloud(q*13.));
       c+=vec3(.26,.46,1.)*pow(r,20.)*(light+.07);
     }
     float h=(q.y-q.x*.24);
     float arc=length(vec2(q.x,h*8.));
     if(q.y<q.x*.24||r>1.)c+=vec3(.39,.5,.98)*exp(-4.*abs(arc-1.57))*(.05+.15*noise2(vec2(arc*139.,.1)));
   }
   gl_FragColor=vec4(c,1.);
 }`)
 sky.material.depthWrite=false;sky.renderOrder=-1
 let seed=914
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Serrated, layered alpine ridges with snow on the exposed faces.
 for(let layer=0;layer<3;layer++){
   const rows=76,cols=1280,geo=new T.PlaneGeometry(1,1,cols,rows)
   const p=geo.attributes.position,rad=670+650*layer
   for(let i=0;i<=cols;i++){
     const a=i/cols*2*pi
     const peak=.047+.028*layer+.024*Math.sin(a*21)+.022*Math.cos(a*13+layer)+.011*Math.sin(a*58)+.006*rand()
     for(let j=0;j<=rows;j++){
       const k=j/rows,r=rad*(1-.31*k+.03*Math.sin(88*a+2*k)+.0028*rand())
       p.setXYZ(j*(cols+1)+i,r*Math.sin(a),rad*(peak*(1-k)-.05*k+.0027*(rand()-.5)),r*Math.cos(a))
     }
   }
   surface(geo,`
   void main(){
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     float glint=pow(max(0.,dot(n,normalize(vec3(-.67,.59,-.4)))),1.5);
     float snow=smoothstep(.078,.119,P.y/${rad}.+cloud(P.xz*.019)*.045)*smoothstep(.08,.6,abs(n.y));
     vec3 c=mix(vec3(.009,.016,.043),(vec3(.12,.19,.38)+vec3(.73,.31,.28)*glint)*(.42+cloud(P.xz*.16)),snow);
     c+=vec3(.03,.039,.09)*glint;
     gl_FragColor=vec4(mix(c,vec3(.21,.19,.32),.18*${layer}.+.19*exp(-.015*P.y)),1.);
   }`)
 }
 const lake=surface(new T.PlaneGeometry(3000,3000),`
 void main(){
   float fleck=noise2(P.xz*vec2(1.52,4.9));
   float line=smoothstep(.42,.68,noise2(P.xz*vec2(1.19,4.4)))*smoothstep(.38,.8,noise2(P.xz*vec2(.14,.06)));
   vec3 c=vec3(.016,.04,.103)*(.5+fleck)+vec3(.04,.078,.15)*line+vec3(.095,.077,.15)*smoothstep(10.,340.,distance(P,cameraPosition));
   gl_FragColor=vec4(c,1.);
 }`)
 lake.rotation.x=-pi/2;lake.position.y=-11.9
 const parts=new Map(),obj=new T.Object3D()
 function box(kind,col,p,w,h,l,angle=0,roll=0){
   if(!parts.has(kind))parts.set(kind,[])
   obj.position.copy(p);obj.rotation.set(0,angle,roll,'YXZ')
   obj.scale.set(w,h,l);obj.updateMatrix()
   parts.get(kind).push([obj.matrix.clone(),new T.Color(col)])
 }
 const aqua=new T.Color(.44,2.3,5.1),cool=new T.Color(3.6,5,7.8),red=new T.Color(6,.048,.018)
 // Glass curtain walls, copper fins and softly lit mechanical crowns.
 // Near buildings stand on the quays. Keep the water and mountain saddles
 // visible between them. The two distant clusters frame the road axis.
 const ivory=new T.Color(2.4,1.42,.87),ice=new T.Color(.66,1.44,2.72)
 const blueSteel=0x42648d
 function tower(X,Z,h,w,l,style=0,turn=0){
   const c=Math.cos(turn),s=Math.sin(turn)
   const p=(x,y,z)=>new V(X+x*c+z*s,y-12,Z+z*c-x*s)
   const tile=(type,color,x,y,z,a,b,d)=>box(type,color,p(x,y,z),a,b,d,turn)
   const glass=[0x35466e,0x26456a,0x415376,0x353e62,0x294473][style]
   const accent=style===2||style===3?ivory:ice
   const tiers=style===1?3:style===2?2:1
   let y=0
   for(let i=0;i<tiers;i++){
     const v=i===0?(tiers===1?h:h*.68):h*(tiers===2?.32:i===1?.2:.12)
     tile('town',glass,0,y+.5*v,0,w,v,l)
     y+=v
     tile('metal',blueSteel,0,y-.85,0,w+.42,1.75,l+.42)
     tile('light',accent,0,y-1.5,0,w+.47,.13,l+.47)
     if(style===1||style===2||style===4){
       for(const a of [-1,1])for(const b of [-1,1]){
         tile('metal',0x87a1b7,a*w*.5,y-v*.5,b*l*.5,.49,v+.4,.49)
         if(i===0&&style!==2)tile('light',accent,a*(w*.5+.11),y-v*.5,b*(l*.5+.11),.28,v-.4,.28)
       }
     }
     w*=.76;l*=.78
   }
   if(h>52){
     tile('metal',0x455676,0,y+1.7,0,w*.82,3.4,l*.82)
     if(style===1||style===3){
       tile('metal',0x859aba,0,y+7,0,.34,14,.34)
       tile('light',red,0,y+14.1,0,.51,.45,.51)
     }
   }
   if(style===4){
     for(let i=-4;i<=4;i++){
       const tip=5.8+3.5*Math.cos(i*pi/8)
       for(const sign of [-1,1]){
         tile('metal',0x748eac,w*i*.135,h+tip*.5-2,sign*l*.51,.54,tip+4,.88)
         tile('light',ice,w*i*.135,h+tip-1,sign*l*.51,.58,.33,.92)
       }
     }
   }
 }
 for(let side of [-1,1]){
   for(let zi=-10;zi<15;zi++)for(let xi=0;xi<5;xi++){
     const z=zi*32+rand()*11
     const u=side*(116+xi*43+rand()*16)
     const crest=.44+.56*Math.cos(.024*z+side*1.9)**2
     tower(u,z,17+crest*(16+rand()**2*101),13+rand()*16,13+rand()*11,
       rand()>.86?1:rand()>.64?3:0,(rand()-.5)*.35)
   }
   // Low hotel plinths at the waterline with continuous strips of light.
   for(const bank of [-1,213]){
     const sign=bank<0?-1:1
     for(let i=0;i<4;i++){
       const z=bank+sign*(22+i*48)
       const u=side*(68+rand()*4)
       box('metal',0x34445f,new V(u,-8,z),62,8,47)
       box('light',ivory,new V(u,-4.3,z),62.4,.24,46.7)
       tower(u,z,20+rand()*13,53,44,0)
     }
   }
 }
 for(let j=0;j<2;j++){
   const S=j?1:-1,z=j?213:-1
   for(const sign of [-1,1])for(let i=0;i<4;i++){
     const X=sign*(33+30*i),Z=z+S*(48+96*rand())
     tower(X,Z,30+rand()*38,19+rand()*6,16+rand()*9,Math.floor(rand()*5),rand()*.36)
     tower(X*1.15,Z+S*128,36+rand()*51,25,24,0)
   }
 }
 // Landmark pairs with a suspended observation gallery between the towers.
 for(const [u,z,step,h] of [[-55,239,-1,77],[62,-36,1,89],[82,223,-1,60],[-73,-29,-1,64]]){
   tower(u,z,h,17,16,1,.12)
   tower(u+step*25,z-4,h*.78,16,17,4,-.08)
   box('town',0x4b6795,new V(u+step*12.5,h*.54-12,z-2),19,4.4,7)
   box('light',ice,new V(u+step*12.5,h*.54-14.22,z-2),19,.13,7.25)
 }
 tower(-34,-27,43,17,21,2,.17)
 tower(29,240,49,17,17,2,-.27)
 tower(-31,232,39,17,17,0,.12)
 tower(35,-19,37,14,14,0)
 // A pair of stepped quays turns each end of the tunnel into a station.
 for(const lip of [-1,213]){
   const s=lip<0?-1:1
   for(const side of [-1,1]){
     for(let j=0;j<6;j++){
       const p=place(lip+s*(7+j*.36),side*(9.2+j*3.3),0)
       const h=7.35+j*1.08
       box('town',0x596e92,p.clone().setY((h-12)*.5),3.36,h+12,11,yaw(lip))
       box('metal',0x7186a3,p.clone().setY(h),3.36,.5,11.2,yaw(lip))
       box('light',ivory,p.clone().setY(h-.44),3.37,.14,11.24,yaw(lip))
     }
   }
 }
 for(let z=-184;z<415;z+=2){
   const q=yaw(z),tunnel=z<0||z>=214
   const block=(k,col,u,y,w,h,l,a=0)=>box(k,col,place(z,u,y),w,h,l,q,a)
   const ln=2.045/Math.cos(q)
   for(const sign of [-1,1]){
     block('stone',0x263856,sign*6,.42,.66,.85,ln)
     block('stone',0x70809a,sign*6,.91,.69,.12,ln)
     block('light',sign<0?red:aqua,sign*5.636,.66,.02,.035,ln)
     if(z%4===0)block('light',cool,sign*5.63,.38,.025,.088,.13)
     if(tunnel){
       block('stone',0x384c63,sign*6.22,2,.4,4,ln)
       block('stone',0x141929,sign*6,1.72,.3,1.15,ln)
       for(const y of [1.39,1.53,2.15])block('light',y===2.15?aqua:red,sign*5.83,y,.068,.046,ln)
       if(z%8===0){
         block('metal',0x6e8caf,sign*5.959,3.16,.19,1.64,.52)
         block('light',cool,sign*5.841,3.19,.084,1.38,.15)
       }
       block('metal',0x5676a3,sign*5.953,2.49,.15,.17,ln)
       block('light',ice,sign*5.96,3.85,.18,.045,ln)
     }else{
       block('stone',0x313e52,sign*6,1.14,.087,.5,.09)
       block('stone',0x51647b,sign*6,1.39,.12,.07,ln)
       if(z%24===0){
         block('stone',0x263149,sign*6.31,4.23,.16,8.46,.16)
         block('stone',0x53627c,sign*5.31,8.47,2.16,.14,.32)
         block('light',cool,sign*4.84,8.36,1.15,.095,.34)
       }
       // Suspension bridge pylons and fan cables.
       for(const pier of [10,156]){
         if(z===pier){
           block('stone',0x3b4a63,sign*7,18,1.4,39,1.6)
           block('light',aqua,sign*6.24,17,.12,32,.29)
           block('light',red,sign*7,37.58,.3,.3,.3)
           for(let j=1;j<=9;j++)for(const dir of [-1,1]){
             const start=place(z,sign*7,18+j*2),end=place(z+dir*(12+4*j),sign*7.1,0)
             const delta=end.clone().sub(start)
             obj.position.lerpVectors(start,end,.5)
             obj.quaternion.setFromUnitVectors(new V(0,0,1),delta.clone().normalize())
             obj.scale.set(.072,.072,delta.length());obj.updateMatrix()
             parts.get('stone').push([obj.matrix.clone(),new T.Color(0x677a93)])
           }
         }
       }
     }
   }
   if(tunnel){
     for(let j=-5;j<=5;j++){
       const a=j*pi/11,c=Math.cos(a),s=Math.sin(a)
       block('stone',0x1d2943,s*6.12,3+6.12*c,1.82,.37,ln,-a)
       if(z%6===0)block('stone',0x4e617b,s*5.91,3+5.91*c,1.79,.34,.51,-a)
       if(Math.abs(j)===3)block('light',cool,s*5.74,3+5.74*c,.19,.11,ln,-a)
       if(z%12===0&&Math.abs(j)<3)block('light',j===0?red:aqua,s*5.7,3+5.7*c,1.64,.08,.105,-a)
       if(Math.abs(j)===1)block('light',ice,s*5.73,3+5.73*c,.053,.08,ln,-a)
     }
   }
 }
 for(const [kind,boxes] of parts){
   const mat=new T.ShaderMaterial({vertexShader:`
     varying vec3 tint,P,N;
     void main(){
       tint=instanceColor;P=(instanceMatrix*vec4(position,1.)).xyz;
       N=normalize(mat3(instanceMatrix)*normal);
       gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
     }`,fragmentShader:math+`
     varying vec3 tint,P,N;
     void main(){
       float d=distance(cameraPosition,P);
       vec3 c=tint;
       ${kind==='town'?`
       vec2 q=vec2(dot(P.xz,abs(N.zx)),P.y)/vec2(1.32,2.74);
       vec2 cell=floor(q);
       vec2 f=fract(q);
       vec2 aa=clamp(fwidth(q)*.56,.004,.49);
       vec2 pane=smoothstep(vec2(.043,.124)-aa,vec2(.043,.124)+aa,min(f,1.-f));
       float seeds=hash(floor(cell*vec2(.25,1.)));
       float suite=hash(cell+11.33);
       float floorLight=hash(vec2(cell.y,floor(q.x*.035)));
       float bright=step(.63,seeds*.52+floorLight*.3+suite*.18);
       float win=pane.x*pane.y*(1.-abs(N.y));
       float strip=smoothstep(.28-aa.y,.28+aa.y,f.y)*smoothstep(.14-aa.y,.14+aa.y,1.-f.y);
       float D=length(P.xz-cameraPosition.xz);
       vec3 ray=reflect(normalize(P-cameraPosition),N);
       float blush=pow(max(0.,dot(ray,normalize(vec3(.61,.02,1.)))),6.);
       vec3 reflected=mix(vec3(.045,.094,.184),vec3(.32,.11,.14),blush);
       float skyLight=sat(.45+ray.y*1.3-.32*noise2(ray.xz*45.));
       c*=.18+N.x*.085+.065*N.z;
       // Reflect the opposite skyline at grazing angles, with the
       // neighbouring towers broken up slightly by individual panes.
       float az=atan(ray.z,ray.x)+.003*suite;
       float silhouette=.02+.26*hash(vec2(floor(az*19.),0.))+.06*noise2(vec2(az*94.,.21));
       float openSky=smoothstep(-.017,.017,ray.y-silhouette);
       c+=reflected*(.14+.86*win)*skyLight*(.49+suite*.26)*(.16+.84*openSky);
       c+=vec3(.105,.075,.05)*win*(1.-openSky)*step(.78,hash(floor(vec2(az*58.,ray.y*49.))));
       float shadow=1.-.68*exp(-abs(P.y-1.)*.066);
       c*=shadow;
       vec3 room=mix(vec3(.48,.79,1.4),vec3(1.78,1.02,.51),smoothstep(.32,.7,hash(floor(q*vec2(.096,.46)))));
       float blinds=mix(.5,1.,step(.22,hash(cell*1.32)));
       // Recesses, vertical blinds, alternate office partitions and
       // narrow overhead luminaires seen through the window wall.
       vec2 back=q+vec2(dot(ray.xz,abs(N.zx)),-ray.y)*1.24;
       float desk=smoothstep(.22,.34,f.y+.045*hash(cell));
       float divider=smoothstep(.044,.12,abs(fract(back.x*.5)-.5));
       float lamp=smoothstep(.84-aa.y,.84+aa.y,fract(back.y))*step(.42,suite);
       float depth=(.21+.79*divider)*(.17+.83*desk);
       float glow=bright*(.08+.39*strip+.43*lamp)*blinds*(.17+.83*suite);
       c+=room*win*glow*depth;
       c+=vec3(.18,.24,.42)*exp(-26.*abs(f.x-.5))*step(.84,floorLight)*.43;
       c+=vec3(.013,.02,.036)*smoothstep(.96-aa.y,.96+aa.y,f.y);
       c+=vec3(.022,.041,.084)*exp(-.075*abs(P.y-2.));
       c=mix(c,vec3(.135,.14,.27),1.-exp(-D*.00071));`:kind==='metal'?`
       c*=.38+.27*N.y+.14*N.x+.16*cos(P.y*5.);
       c+=vec3(.048,.065,.12);`:kind==='stone'?`
       float ring=cos(P.z*.7854);
       c*=.63+.34*N.y+.19*ring+.25*hash(floor(P.zy*63.));
       c+=vec3(.28,.011,.013)*exp(-2.2*abs(P.y-.69));
       c+=vec3(.026,.087,.177)*exp(-.8*abs(P.y-2.15));
       c+=vec3(.1,.21,.35)*pow(.5+.5*ring,6.)*smoothstep(2.,6.,P.y);
       `:''}
       gl_FragColor=vec4(mix(c,vec3(.101,.118,.21),1.-exp(-.00083*d)),1.);
     }`})
   const inst=new T.InstancedMesh(new T.BoxGeometry(),mat,boxes.length)
   boxes.forEach(([m,col],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,col)})
   scene.add(inst)
 }
 // Recessed ribs on the station entrance pick up the passing headlights.
 for(const lip of [-1,213]){
   const sign=lip<0?-1:1
   for(let i=0;i<7;i++){
     const trim=i===1||i===5
     const arch=new T.Mesh(new T.TorusGeometry(6.28+i*.27,trim?.084:.195,12,96,pi),
       trim?new T.MeshBasicMaterial({color:ice}):new T.MeshStandardMaterial({color:0x7896be,roughness:.47,metalness:.35}))
     arch.position.copy(place(lip+sign*.2*i,0,3))
     arch.rotation.y=yaw(lip)
     scene.add(arch)
   }
 }
 const asphalt=new T.PlaneGeometry(1,1,1,600)
 for(let i=0;i<=600;i++)for(let j=0;j<=1;j++){
   const p=place(i-184,j?6:-6)
   asphalt.attributes.position.setXYZ(i*2+j,p.x,0,p.z)
 }
 const road=surface(asphalt,`
 uniform vec3 car;uniform sampler2D water;uniform vec2 screen;
 void main(){
   float u=12.*U.x-6.,z=P.z;
   vec2 p=vec2(u,z);
   float dust=.5+(hash(floor(p*230.))-.5)*.43,stone=.5+(noise2(p*83.)-.5)*.72;
   float puddle=cloud(p*vec2(1.45,.55));
   float shine=smoothstep(.21,.76,puddle+.12*dust);
   float du=max(.004,fwidth(u)*.56);
   float mark=1.-smoothstep(.081-du,.081+du,abs(abs(u)-2.04));
   float stripe=max(1.-smoothstep(.08-du,.08+du,abs(abs(u)-5.24)),mark*step(.52,fract(z/8.)));
   vec3 local=P-car;
   float a=-atan(.234*cos(car.z*.018));
   vec2 delta=mat2(cos(a),-sin(a),sin(a),cos(a))*local.xz;
   float behind=delta.y;
   vec2 uv=gl_FragCoord.xy/screen;uv.y=1.-uv.y;
   vec2 ripple=vec2(stone-.5,dust-.5)*(.004+.019*(1.-shine))+.012*(puddle-.5);
   float slope=normalize(cameraPosition-P).y;
   vec3 reflection=textureLod(water,uv+ripple,1.1+1.45*(1.-shine)).rgb;
   vec3 c=vec3(.024,.037,.059)*(.28+.6*stone+.7*dust)*(.53+puddle);
   c+=vec3(.33,.42,.53)*stripe*(.5+.56*dust);
   c+=reflection*(.036+.21*shine+.084*pow(max(0.,1.-slope),5.))*(1.-stripe*.55);
   c+=vec3(.45,.011,.007)*exp(-2.1*abs(5.8-abs(u)))*(.4+.6*dust);
   float beam=exp(-.61*pow(abs(abs(delta.x)-.74),2.))*smoothstep(1.7,4.,behind)*exp(-abs(behind)*.117);
   c+=vec3(.29,.42,.74)*beam*(.44+.42*dust);
   c+=vec3(.57,.004,.009)*exp(-.68*abs(behind+2.2)-1.26*abs(delta.x))*(.73+.46*stone);
   vec2 footprint=max(abs(delta)-vec2(.73,1.69),vec2(0.));
   c*=1.-.97*exp(-dot(footprint,footprint)*7.);
   gl_FragColor=vec4(mix(c,vec3(.12,.14,.23),smoothstep(32.,300.,distance(P,cameraPosition))),1.);
 }`,{water:{value:wet.texture},car:shadow,screen:{value:new T.Vector2(W,H)}})
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)
 const car=gltf.scene
 scene.add(car)
 const lamp=new T.DirectionalLight(0xffbd9d,2.8),fill=new T.HemisphereLight(0xb2d6ff,0x402540,1.6)
 lamp.position.set(5,3,7)
 scene.add(lamp,fill)
 const kicker=new T.DirectionalLight(0x96bcff,1.08)
 kicker.position.set(4,2,-2)
 scene.add(kicker)
 const light=new T.PointLight(0xb3dfff,30,12)
 scene.add(light)
 const stock=new Set()
 car.traverse(o=>{
   if(!o.isMesh||stock.has(o.material))return
   const m=o.material;stock.add(m)
   if(m.transparent)m.depthWrite=false
   if(/DRL|Optical projector/.test(m.name)){m.emissive.setRGB(.63,.86,1);m.emissiveIntensity=12}
   if(/Neon optical bar|Ruby lens|Red reflective lens|Parking optic/.test(m.name)){
     m.emissive.setRGB(1,.004,.008);m.emissiveIntensity=m.name.includes('Neon')?11:1.1
   }
   if(/Vanadium/.test(m.name)){
     m.color.set(0x7691b6);m.roughness=.245;m.metalness=.6
   }
   const glass=m.name==='Thermal glazing'
   if(glass){m.opacity=.94;m.roughness=.11;m.color.set(0x0b1220)}
   m.onBeforeCompile=s=>{
     s.uniforms.surround={value:globe.texture}
     s.fragmentShader='uniform samplerCube surround;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float edge=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),4.);
       vec3 reflected=textureLod(surround,ray,1.+roughnessFactor*3.9).rgb;
       outgoingLight+=reflected*(.018+.24*metalnessFactor+.42*edge)*(1.-.72*roughnessFactor)*smoothstep(-.36,.02,ray.y);
       #include <opaque_fragment>`)
   }
 })
 const tires=['FL','FR','RL','RR'].map(id=>[car.getObjectByName('Roll'+id),car.getObjectByName('Axle'+id)])
 const finish=new T.ShaderMaterial({uniforms:{shot:{value:plate.texture},time:clock,depthMap:{value:plate.depthTexture},focus},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position,1.);}',
   fragmentShader:math+`
    varying vec2 v;uniform sampler2D shot,depthMap;uniform float time,focus;
    void main(){
      vec2 p=v-.5;
      // Rack focus with the car. Keep the paint and wheels sharp while
      // taking the shimmer off distant office lights and road aggregate.
      float depth=.035/max(.000004375,1.-texture(depthMap,v).r*(1.-.000004375));
      float coc=smoothstep(.38,.98,abs(1.-focus/max(.1,depth)));
      float bokeh=coc*(.65+1.25*smoothstep(8.,15.,focus));
      vec3 c=textureLod(shot,v,bokeh).rgb;
      vec3 halo=vec3(0.);
      for(int i=1;i<7;i++){
        vec3 l=textureLod(shot,v,float(i)).rgb;
        halo+=max(l-.25,0.)*.089;
      }
      for(int j=-7;j<=7;j++){
        vec3 l=textureLod(shot,v+vec2(float(j)*.007,0.),2.).rgb;
        halo+=max(l-.83,0.)*vec3(.051,.036,.023)*(1.-abs(float(j))/8.);
      }
      c=(c+halo*.69)*vec3(.88,.99,1.08)*(.85-.19*dot(p,p));
      c=max(c-.004,0.);
      c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
      c=pow(clamp(c,0.,1.),vec3(.46));
      gl_FragColor=vec4(c+.006*(hash(gl_FragCoord.xy+time)-.5),1.);
    }`})
 stage.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
 return t=>{
   const at=(t+1.8)%12,z=-39+32*at,a=yaw(z),pos=place(z,0)
   shadow.value.copy(pos);clock.value=at
   car.position.copy(pos);car.rotation.y=a
   for(const [wheel,axle] of tires)wheel.rotation.x=z/axle.position.y
   const dark=T.MathUtils.smoothstep(-z,-12,7)+T.MathUtils.smoothstep(z,205,224)
   lamp.intensity=1.82*(1.-dark)+.38
   fill.intensity=1.55-dark*.74
   light.position.copy(place(z-Math.sin(at*3)*1.55,1.62,4.65))
   light.intensity=12+dark*(13+4*Math.cos(z*pi/4))
   const dir=new T.Vector3(0,1,0)
   let focal,tilt,lead,pivot,offset=.179
   const local=(s,h,l)=>new V(s,h,l).applyAxisAngle(dir,a).add(pos)
   if(at<4){
     // Shoulder-level reveal, crossing the end/start boundary.
     const b=at/4;offset=.159
     pivot=local(1.63+2.22*b,.59+.51*b+3.1*b**5,-6.45+1.44*Math.sin(pi*b))
     lead=local(0,.69,.29);focal=42+8*b;tilt=.026*Math.cos(pi*b)
   }else if(at<6.5){
     // Long lens, then let the 911 run past the rail camera.
     const b=(at-4)/2.5;offset=.153
     pivot=local(-4.37,.55+.51*(1-b),13-9*b-11*b**5)
     lead=local(0,.63,.33);focal=17+38*ease(b);tilt=-.046
   }else if(at<9.4){
     const b=(at-6.5)/2.9;offset=.157
     pivot=local(-3.8+4.7*ease(b),6.48-5.77*ease(b),-10+5.37*ease(b))
     lead=local(0,.68,1.1-1.03*b);focal=37+8*b;tilt=.061-.086*b
   }else{
     const b=(at-9.4)/2.6
     pivot=local(4.23+1.03*ease(b),.36+.73*b,1.27+4.65*b)
     lead=local(0,.65,.54-.67*b);focal=53-20*b;offset=.132;tilt=.057-.111*b
   }
   let lift=-.041
   if(at>4&&at<6.5){
     // An optical push on the approaching car before it passes the camera.
     focal*=1-.31*Math.sin(pi*(at-4)/2.5)**2
     offset=.155
   }
   if(portrait){
     // Recompose for tall displays. Keep the whole car inside the road
     // margins and reserve the sky for the title and the road for the menu.
     focal=2*Math.atan(Math.tan(focal*pi/360)*(at>=9.4?2.57:2.23))*180/pi
     offset=at>=9.4?-.028:0;lift=-.065
   }
   focus.value=pivot.distanceTo(lead)
   cam.position.copy(pivot);cam.up.set(0,1,0)
   cam.lookAt(lead);cam.rotateZ(tilt);cam.fov=focal
   cam.setViewOffset(W,H,-offset*W,lift*H,W,H)
   cam.updateMatrixWorld()
   road.visible=car.visible=false
   probe.position.copy(local(0,1.03,0))
   probe.update(renderer,scene)
   car.visible=true
   mirror.copy(cam)
   mirror.position.y*=-1
   mirror.up.set(0,1,0).applyQuaternion(cam.quaternion)
   mirror.up.set(-mirror.up.x,mirror.up.y,-mirror.up.z)
   mirror.lookAt(lead.x,-lead.y,lead.z)
   mirror.setViewOffset(W,H,-offset*W,-lift*H,W,H)
   renderer.setRenderTarget(wet);renderer.render(scene,mirror)
   road.visible=true
   renderer.setRenderTarget(plate);renderer.render(scene,cam)
   renderer.setRenderTarget(null);renderer.render(stage,lens)
   return renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1]
 }
}
