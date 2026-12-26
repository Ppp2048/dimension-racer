import * as T from 'three'
import {common} from './work/env/light.js'
import {random,smooth} from './work/env/route.js'
import {throat} from './ridge-site.js'

// One material for the modules. UVs encode the Blender face finish and
// stone-to-stone value. Projection in metres keeps the grain in scale.
export function mountainStone(u,maps){
 return new T.ShaderMaterial({
   uniforms:{...u,earth:{value:maps.loam}},
   side:T.DoubleSide,
   vertexShader:`
    varying vec3 P,N,tint;
    varying vec2 finish;
    void main(){
      finish=uv;tint=instanceColor;
      mat3 m=mat3(instanceMatrix);
      N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
      P=(instanceMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
   fragmentShader:common+`
    varying vec3 P,N,tint;
    varying vec2 finish;
    uniform sampler2D slate,schist,earth;
    uniform float damp;
    void main(){
      vec3 n=normalize(N);
      if(dot(n,cameraPosition-P)<0.)n=-n;
      vec3 view=normalize(cameraPosition-P);
      vec3 ax=abs(n);
      vec2 st=ax.y>.715?P.xz:vec2(ax.x>ax.z?P.z:P.x,P.y);
      vec2 uv=st*vec2(.121,.159)+finish.y*.67;
      vec4 rock=texture2D(slate,uv);
      vec4 grit=texture2D(schist,uv*4.24);
      vec2 gn=(rock.rg-.5)*.51+(grit.rg-.5)*.55;
      vec3 turf=texture2D(earth,st*.29+P.zx*.033).rgb;
      float streak=texture2D(fields,vec2(P.x+P.z*.89,P.y*.189)*.13).y;
      float id=floor(finish.x+.5);
      float grain=.38*rock.b+.58*grit.b+.13*(rock.a-.5);
      vec3 base=mix(vec3(.34,.331,.304),vec3(.591,.503,.347),streak)
          *(.56+.91*grain);
      float v=staticShadow(P+n*.078+sun*.063);
      float moss=smoothstep(.49,.81,turf.g*1.22+streak*.43+.22*n.y+.124*(1.-v)+.29*(grit.a-.43));
      vec3 green=vec3(.079,.137,.024)*(.42+3.6*turf.g+streak);
      if(id==1.)base*=.19;
      if(id==2.)base=green;
      if(id==4.)base*=vec3(.59,.63,.645);
      if(id==5.){
        base*=vec3(.43,.464,.46)*(.6+.4*streak);
        moss=max(moss,smoothstep(.19,.76,n.y+.58*streak));
      }
      if(id==6.)base*=.22+.16*streak;
      if(id==7.)base*=vec3(.21,.52,.39);
      if(id!=6.)base=mix(base,green,moss*.91);
      vec3 bump=normalize(n+vec3(gn.x,gn.y,gn.x*.46)*.76);
      float cavity=.86+.14*smoothstep(.17,.63,grain);
      float faceLight=max(0.,dot(bump,sun));
      float glint=max(0.,dot(bump,normalize(sun+view)));
      vec3 light=bounce*(1.17+.45*n.y)+keyLight*v*(.15+.88*faceLight);
      vec3 col=base*light*cavity*(1.-.19*damp)+keyLight*v*pow(glint,32.)*(.024+.085*damp);
      if(id==3.){
         vec3 alloy=vec3(.81,.618,.323)*(.41+.72*streak+.38*grit.b);
         float spec=pow(glint,18.)+.52*pow(glint,90.);
         float sky=max(0.,reflect(-view,bump).y);
         col=alloy*(.14+.71*sky+keyLight*(spec+.4*faceLight)*(.18+.82*v)+.56*bounce);
         col=mix(col,vec3(.114,.168,.098),smoothstep(.65,.96,streak+.25*turf.g)*.75);
      }
      col*=finish.y*tint;
      gl_FragColor=vec4(aerial(col,P),1.);
    }`
 })
}

// The chase rig is rebuilt every tick. Keep this small orbit about the
// chassis in the presentation pass, leaving manual views in control.
const vertical=new T.Vector3(0,1,0)
export function ridgeView(camera,cameras,d,p){
 if(cameras.index>1||d<2370||d>2920||cameras.look.rear)return
 const span=(a,b,c,e)=>smooth(a,b,d)*(1-smooth(c,e,d))
 const vista=span(2370,2444,2479,2532)+span(2532,2565,2584,2626)+span(2725,2758,2815,2920)
 const gate=span(2624,2663,2683,2708)
 const glance=smooth(0,1.2,cameras.look.angle)
 const yaw=-.207*vista*(1-smooth(0,.74,Math.abs(cameras.look.angle)))
 camera.position.sub(p).applyAxisAngle(vertical,yaw).add(p)
 camera.rotateOnWorldAxis(vertical,yaw)
 camera.rotateX(vista*(.128+glance*.172)+gate*.145)
 camera.fov=Math.min(97,camera.fov+vista*12+gate*12)
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}
export const modules={anden:244,flight:221,kancha:253,sunHall:338,solarGate:248,spine:386,recess:158,corbel:158,crossing:256}
export function buildRidge(add){
 const rand=random(25202740)
 const earth=[.85,.9,.82],sun=[1.06,1.04,.98]
 const rocky=(d,x,h,w,y,z,angle)=>add('spine'+(rand()>.5?1:0),d,x,h,[w,y,z],angle,earth)
 // Work in one local frame for each plaza. Curved strings of lower
 // platforms use individual survey tangents so the stairs meet the slope.
 function court(d,x,h,yaw,size=1){
   const c=Math.cos(yaw),s=Math.sin(yaw)
   return (name,i,j,k,scale=1,turn=0,tone=undefined)=>{
      const sc=Array.isArray(scale)?scale.map(v=>v*size):size*scale
      add(name,d,x+size*(i*c+k*s),h+size*j,sc,yaw+turn,tone,0,size*(i*s-k*c))
   }
 }
 function reclaimed(place,x,y,z,f=1){
    place('ivy',x,y,z,[f,1.58*f,f],0,[.69,.86,.45])
    place('palm',x-.32,y+.13,z-.32,.44*f,rand()*6)
    if(rand()<.48)place('tangle',x+.49,y+.04,z,.81*f,0,earth)
 }
 function stepped(d,x,h,angle,size,tiers,hall=true){
    const place=court(d,x,h,angle,size)
    for(let j=0;j<tiers;j++){
       const w=tiers-j>2?3:2,y=j*4,z=-j*6.19
       for(let i=-w;i<=w;i++){
          const off=i*11.91,depth=z-.51*Math.abs(i)
          place('anden'+((j+Math.abs(i))%2),off,y,depth,[1.01,1.01,1.35],0,i?earth:sun)
          if(i){
             if(rand()<.83)reclaimed(place,off-3.7,y+4.03,depth+.14,.75+rand()*.66)
             place('thicket',off+3.18,y+3.91,depth-1.31,.093+rand()*.143,i)
             if(j===tiers-1||Math.abs(i)===w&&j>0){
                place('kancha'+(i<0?0:1),off,y+3.99,depth-3.83,[.79,.94,.89],0)
             }
          }
       }
       place('flight',0,y,z+6.21,[1.33,1,1.01])
    }
    if(hall){
       place('anden0',-5.9,tiers*4-4,-tiers*6.19,[1,1,1.64])
       place('anden1',5.9,tiers*4-4,-tiers*6.19,[1,1,1.64])
       place('sunHall',0,tiers*4,-tiers*6.19-1,1,0,sun)
    }
 }
 // Foothill hints at the Blackwater falls.
 for(const [d,x,h] of [[2241,13,1],[2287,19,6],[2323,18,3],[2350,23,10]]){
    const p=court(d,x,h,-1.13,.83)
    p('anden0',0,0,0)
    p('kancha0',0,4,-3.31)
    reclaimed(p,2,4,.12)
 }
 stepped(2503,31,1.25,-1.14,1.13,5)
 stepped(2587,19,.3,-1.36,.84,3)
 for(let i=0;i<16;i++){
    const d=2426+i*13.1
    rocky(d,99+rand()*24,9,3.9,4+rand()*4.2,3.1,i)
    if(i%3===0)add('thicket',d,93,null,.85,i)
 }
 // Short roofed passage. Six metre bays follow both azimuth and grade.
 const [entry,exit]=throat
 for(let d=entry+3;d<exit;d+=6){
    for(const sign of [-1,1]){
       add('recess',d,sign*6.81,-.13,[1.057,1.06,1],-sign*Math.PI/2)
       rocky(d,sign*20,0,1.76,1.42+rand(),1.6,d)
    }
    add('corbel',d,0,-.18,[1,1,1.078])
    add('anden0',d,0,11.8,[2.03,.82,1.09])
    add('thicket',d,3,15,.28,1.6*d)
    if(d%12===1)add('kancha0',d,-5,15.06,1.1)
 }
 for(const [d,yaw] of [[entry,0],[exit,Math.PI]]){
    const p=court(d,0,0,yaw)
    p('solarGate',0,0,0)
    for(const sign of [-1,1]){
       for(let j=0;j<4;j++){
         reclaimed(p,sign*(6.58+j*2.88),j<1?16.56:14.61,j<1?2.64:.69,1.46)
         p('thicket',sign*(8+j*3.4),14.44,-1.3,.22,2*j)
       }
       p('tangle',sign*9,10,1.06,1.47,0,earth)
       p('palm',sign*8.3,.19,2.21,1.27)
    }
    p('sunHall',0,16.34,-4.7,.92)
 }
 // A long sequence of lower agricultural benches supporting the existing
 // 2810 m shrine, then a second urban centre in the next fold of the hill.
 for(let i=0;i<12;i++){
    const d=2751+11.44*i,x=18.5+1.85*Math.cos(i*.78)
    const p=court(d,x,.14,-1.44)
    for(let j=0;j<4;j++){
       const z=-j*6.35,y=j*4
       p('anden'+((i+j)%2),0,y,z,[1.153,1,1.14],0,j===3?sun:earth)
       if(i%4===1)p('flight',0,y,z+6.26,[.89,1,1.02])
       else{
         reclaimed(p,2.92,y+4.04,z+.11,.83+rand()*.42)
         p('thicket',-3.27,y+3.96,z-.7,.087+rand()*.081,rand()*6)
         if((i+j)%5===2||j===3&&i<3)p('kancha0',0,y+4,z-3.83,.9)
       }
    }
 }
 stepped(2864,51,15,-1.26,1.1,4)
 stepped(2791,-27,-2,1.24,.76,3)
 // A high path links the two inhabited banks beyond the dark passage.
 const bridge=court(2806,0,0,.06)
 bridge('crossing',0,0,0)
 for(const side of [-1,1]){
   for(let i=0;i<5;i++){
     const x=side*(9+i*4.72)
     reclaimed(bridge,x,17.39,4.43,.81+rand())
     if(i%2===0)bridge('tangle',x,21.88,2.77,1.12)
     bridge('thicket',x,17.31,3.04,.095+rand()*.116,i)
   }
   bridge('anden0',side*25.9,13.31,3.6,[1,1,1.12])
   bridge('anden1',side*25.9,6.45,3.62,[1,1,1.12])
   bridge('anden0',side*25.9,-.27,3.64,[1,1,1.12])
   bridge('kancha0',side*26,17.28,-4.31)
 }
 for(let j=0;j<4;j++){
    const ledge=court(2793+j*12,-17,-1,1.44)
    for(let k=0;k<3;k++)ledge('anden'+(k%2),0,4*k,-6.34*k,1.08)
    reclaimed(ledge,3,3.33,.08,1.23)
    if(j!==1)ledge('kancha0',0,11.31,-16,1)
 }
 for(const d of [2445,2458,2545,2553,2560,2609,2616]){
    const x=d<2530?17:12
    for(let j=0;j<4;j++){
      const z=d+rand()*6
      add('thicket',z,x+2*j,null,.22+rand()*.22,z)
      add('palm',z,x+j*1.6,null,1.16+rand(),z)
    }
 }
 // Saddle and distant peaks. Vary the silhouette in depth.
 for(let i=0;i<19;i++){
    const d=2748+i*9.58
    const crest=5+8*Math.exp(-(((i-10)/3.63)**2))+rand()*2
    rocky(d,141+rand()*26,4,4.81,crest,3.8,i*.57)
    rocky(d,118+rand()*18,9,2.79,3.4+rand()*3,2.52,i)
    add('thicket',d,119,null,.72+rand()*.56,i)
 }
 for(let i=0;i<6;i++){
    const d=2899+i*11.6
    const p=court(d,14+Math.sin(i)*2,1,-1.4)
    p('anden0',0,-1,0,1.11)
    p('kancha'+(i%2),0,3.45,-3.6,.83)
    reclaimed(p,-2.5,3.48,.22)
 }
}
