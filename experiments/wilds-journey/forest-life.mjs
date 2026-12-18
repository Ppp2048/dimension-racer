import * as T from 'three'
import {common} from './work/env/light.js'
import {STRIDE} from './work/env/scatter.js'
import {CHUNK,random,heading,roadPoint,groundPoint,creekExtent} from './work/env/route.js'

import {emergents} from './work/env/trees.js'

// Small meshes assembled at load time. with vertex pigment gradients. Wing flag isolates the shoulder
// and outer primaries from the rigid body. One draw per family, main view only.
function sculpture(){
 const vertices=[],colors=[],hinges=[]
 const tone=new T.Color()
 function tri(a,b,c,col,wing=0){
   tone.set(col)
   for(const [x,y,z,s=1] of [a,b,c]){
     vertices.push(x,y,z)
     colors.push(tone.r*s,tone.g*s,tone.b*s)
     hinges.push(wing)
   }
 }
 function quad(a,b,c,d,col,w=0){tri(a,b,c,col,w);tri(c,d,a,col,w)}
 function bulb(x,y,z,w,h,d,col){
   function p(i,j){
     const t=i*Math.PI/4,a=j*Math.PI/5
     return [x+w*Math.cos(t)*Math.sin(a),y+h*Math.cos(a),z+d*Math.sin(t)*Math.sin(a),1-.37*j/5]
   }
   for(let i=0;i<8;i++)for(let j=0;j<5;j++)quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),col)
 }
 function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setAttribute('pigment',new T.Float32BufferAttribute(colors,3))
   g.setAttribute('wing',new T.Float32BufferAttribute(hinges,1))
   return g
 }
 return {tri,quad,bulb,finish}
}

function macaw(){
 const {quad,tri,bulb,finish}=sculpture()
 bulb(0,0,0,.098,.109,.236,0xd42310)
 bulb(0,.059,.175,.085,.098,.107,0xf63915)
 bulb(0,.044,.266,.057,.058,.062,0xffdfaa)
 tri([-.047,.049,.302],[.047,.049,.302],[0,-.019,.305],0x241619)
 for(const s of [-1,1]){
   bulb(s*.069,.054,.212,.018,.046,.048,0xffeacc)
   bulb(s*.085,.073,.225,.011,.014,.014,0x211813)
   for(let i=0;i<3;i++){
     const x=s*i*.022,z=-.72+i*.109
     quad([x-.025,0,-.1],[x+.025,0,-.1],[x*2+.012,-.088,z],[x*2-.012,-.088,z+.04],i===0?0xe32815:0x0675b3)
   }
   // Overlapping tapered flight feathers, ochre coverts and scarlet leading edge.
   for(let i=0;i<11;i++){
     const t=i/10,x=s*(.11+.75*t),z=-.34+.39*t*t
     quad([s*(.04+.51*t),.029,.12],[s*(.15+.5*t),.029,.12],
       [x+s*.041,-.025,z,1.22],[x-s*.032,-.048,z-.026,.62],i<4?0x03798f:i<8?0x0851ac:0x193368,s)
   }
   quad([s*.052,.046,.097],[s*.685,.015,.102],[s*.43,.035,-.112],[s*.04,.045,-.17],0xfbbd0b,s)
   quad([s*.035,.045,.153],[s*.37,.067,.162],[s*.64,.033,.074],[s*.056,.064,-.056],0xfa3212,s)
 }
 return finish()
}

// Cambered leaves, rib highlight and taper. Same topology for airborne
// litter, broad leaves of heliconias and the small leaves on trailing vines.
function blade(mesh,at,length,width,col,steps=5){
 let prev
 for(let i=0;i<=steps;i++){
   const t=i/steps,w=width*Math.sin(Math.PI*t)**.72
   const row=[at(t,-w,-w*.36,.57+.25*t),at(t,w*.036,.006*length,1.26),
              at(t,w,-w*.19,.72+.33*t)]
   if(prev)for(let k=0;k<2;k++)mesh.quad(prev[k],prev[k+1],row[k+1],row[k],col)
   prev=row
 }
}
function litter(){
 const m=sculpture()
 blade(m,(t,w,h,s)=>[w+.014*t*t,h+.037*Math.sin(t*3.6),(t-.5)*.29,s],.29,.064,0xffffff)
 return m.finish()
}
function clump(vine){
 const mesh=sculpture(),rng=random(vine?34:582)
 const a0=rng()*6
 for(let j=0;j<(vine?24:11);j++){
   const a=a0+j*2.4,L=vine?.19+rng()*.19:.82+rng()*.58
   const rise=vine?-.29*j:0
   const x=vine?.15*Math.sin(rise)*Math.cos(.35*rise):0,z=vine?.18*Math.cos(rise):0
   const up=.56+.091*j
   const leg=vine?.82:1.09-.048*j
   if(vine){
     const r=rise-.3,x1=.15*Math.sin(r)*Math.cos(.35*r),z1=.18*Math.cos(r)
     mesh.quad([x-.017,rise,z],[x+.017,rise,z],[x1+.014,r,z1],[x1-.014,r,z1],0x4b561c)
   }
   blade(mesh,(t,w,h,s)=>{
     const f=L*t*leg
     return [x+f*Math.cos(a)-w*Math.sin(a),rise+h+L*(vine?.27*t-.95*t*t:up*t-.82*t*t*t),
             z+f*Math.sin(a)+w*Math.cos(a),s*(.42+.71*t)]
   },L,L*(.11+rng()*.063),[0x7dba2a,0x3b961e,0x428922,0x25723d,0x699a1c][j%5],vine?3:5)
 }
 if(!vine){
   mesh.quad([-.014,0,0],[.014,0,0],[.013,1.24,0],[-.013,1.24,0],0x50781d)
   for(let j=0;j<7;j++){
     const x=(j%2?1:-1)*(.25-.024*j),y=.73+j*.08
     blade(mesh,(t,w,h,s)=>[t*x,y+.15*t+h,w,s*(.49+t)],.25,.052,j>4?0xff9e07:0xf83708,3)
   }
 }
 return mesh.finish()
}

const flight=`
 float a=seed.x+time*seed.y;
 vec3 p=vec3(8.8*sin(a),.57*sin(a*2.+.34),13.6*cos(a));
 vec3 f=normalize(vec3(8.8*cos(a),1.14*cos(a*2.+.34),-13.6*sin(a)))*sign(seed.y);
 vec3 right=normalize(vec3(f.z,0.,-f.x)),up=cross(f,right);
 float glide=smoothstep(.27,.84,sin(a*2.2+seed.z));
 float beat=time*21.+seed.z;
 if(wing!=0.){
   float bend=max(0.,abs(v.x)-.39);
   v.x-=wing*bend;
   v.xy=rotate(wing*mix(.12+.84*sin(beat),.19,glide))*v.xy;
   v.xy+=rotate(wing*mix(.08+1.19*sin(beat-.78),.125,glide))*vec2(wing*bend,0.);
 }
 v.xy=rotate(.31*sign(seed.y)+.086*sin(a*3.))*v.xy;
 v=p+right*v.x+up*v.y+f*v.z;
`
const drift=`
 float t=fract(time*seed.y+seed.x);
 float flutter=time*(4.+seed.z*.2)+seed.z;
 v.xy=rotate(flutter*.65)*v.xy;
 v.yz=rotate(.36+.96*sin(flutter))*v.yz;
 v.xz=rotate(seed.z+time*1.8)*v.xz;
 v*=smoothstep(.0,.07,t)*(1.-smoothstep(.92,1.,t));
 v+=vec3(1.37*sin(flutter*.49)+.52*sin(time*.84+seed.z)+1.95*t,
         (1.-t)*seed.w+.13*sin(flutter),.59*cos(flutter*.59)+1.1*sin(seed.z+time*.52));
`
const sway=`
 v.x+=.026*sin(time*1.24+seed.z+v.y)*v.y;
 v.z+=.018*cos(time*.92+seed.z)*v.y;
`
function surface(u,motion,end){
 return new T.ShaderMaterial({
   uniforms:u,side:T.DoubleSide,
   vertexShader:`
    uniform float clock;
    varying vec3 tint,P;
    attribute vec3 pigment;
    attribute vec4 seed;
    attribute float wing;
    mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      float time=clock;
      vec3 v=position;
      ${motion}
      vec3 base=instanceMatrix[3].xyz;
      float size=1.-smoothstep(${(end*.63).toFixed(1)},${end}.0,distance(cameraPosition,base));
      P=base+mat3(instanceMatrix)*v*size;
      tint=pigment*instanceColor;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
   fragmentShader:common+`
    varying vec3 tint,P;
    void main(){
      vec3 n=safeNorm(cross(dFdx(P),dFdy(P)));
      float lit=staticShadow(P+sun*.064);
      vec3 c=tint*(bounce*(.85+.32*n.y)+keyLight*(.23+.59*abs(dot(n,sun)))*lit);
      gl_FragColor=vec4(aerial(c,P),1.);
    }`
 })
}

// A single reusable run of leaves overlapping a sinuous root. Anchors
// follow actual trunk transforms even when the detailed trees retire.
function creeper(){
 const mesh=sculpture(),rng=random(7301)
 function p(t,s=0){
   const r=.54+.35*Math.exp(-t*.71)+.075*Math.cos(2.54*t)
   const a=.63*t+.28*Math.sin(t*1.26)
   return [Math.sin(a)*r+s,t,Math.cos(a)*r+s*.31]
 }
 for(let j=0;j<51;j++){
   const t=.185*j
   mesh.quad(p(t,-.036),p(t,.036),p(t+.185,.035),p(t+.185,-.036),0x556319)
   const [x,y,z]=p(t),a=t*.63+(j%2?1:-1)*.83,L=.19+.35*rng()
   blade(mesh,(k,w,h,s)=>[x+L*k*Math.sin(a)-w*Math.cos(a),
     y+L*(k*.43-.98*k*k)+h,z+L*k*Math.cos(a)+w*Math.sin(a),s*(.61+.47*k)],
     L,L*.34,j%4===0?0x88ac2d:j%3===1?0x5c9526:0x3f8223,3)
 }
 return mesh.finish()
}

export function forestLife(scene,u,nature){
 const rng=random(204852)
 const groups=[]
 function family(name,geometry,motion,end){
   const items=[]
   const mat=surface(u,motion,end)
   groups.push({name,items,geometry,mat,end})
   return (d,p,yaw,size,col,data)=>{
     const m=new T.Matrix4().makeRotationY(-yaw)
     m.scale(new T.Vector3(size,size,size))
     m.setPosition(p)
     items.push({d,m,col:new T.Color(col),data})
   }
 }
 const bird=family('Scarlet macaws',macaw(),flight,128)
 const leaf=family('Canopy litter',litter(),drift,50)
 const bloom=family('Heliconia',clump(false),sway,70)
 const runner=family('Strangler vines',creeper(),sway,56)
 const trunks=groups.at(-1)
 const ivy=family('Trailing epiphytes',clump(true),sway,84)
 for(let d=123;d<3060;d+=.34+rng()*.65){
    if(d>493&&d<785)continue
    const x=rng()*14-7
    const p=roadPoint(d,x,.09)
    if(Math.abs(x)>4.62)p.y=Math.max(p.y,groundPoint(d,x).y)
    const tint=[0xa7b71e,0xdf9816,0xe5bd34,0xcb5314,0x689d19,0x519228][Math.floor(rng()*6)]
    leaf(d,p,heading(d),.57+rng()*.72,tint,[rng(),.084+rng()*.065,6.28*rng(),8+rng()*5])
 }
 for(let d=113;d<3020;d+=4+rng()*14){
    if(d>488&&d<790)continue
    const sign=creekExtent(d)>.16||rng()<.5?-1:1
    const n=1+Math.floor(rng()*4)
    for(let j=0;j<n;j++){
       const at=d+j*.84,x=sign*(5.93+rng()*2.64)
       bloom(at,groundPoint(at,x,-.075),rng()*6,.55+rng()*.86,0xffffff,[0,0,6*rng(),0])
    }
 }
 for(const [d,l,t] of emergents()){
    const root=groundPoint(d,l)
    for(let j=0;j<6;j++){
       const p=roadPoint(d+1.91*rng()-.91,l-Math.sign(l)*(1.16+rng()*1.36)*t)
       p.y=root.y+(4.86+rng()*5.32)*t
       ivy(d,p,rng()*6,.59+rng()*.67,0xe2f4be,[0,0,6*rng(),0])
    }
 }
 for(const d of [166,251,391,549,624,742,884,1030,1236,1450,1625,1827,1994,2158,2336,2504,2707,2880,3011]){
    const angle=d===251?Math.PI:rng()*6.28
    const speed=(rng()>.5?1:-1)*(.54+rng()*.3)
    const count=3+Math.floor(rng()*3)
    for(let j=0;j<count;j++){
       const y=(d===251?5.15:d>490&&d<783?8:4.72)+j*.68+rng()*.48
       bird(d,roadPoint(d,(j%2?1:-1)*j*.94,y),heading(d),.81+rng()*.26,
            0xffffff,[angle+j*.157,speed,6*rng(),0])
    }
 }
 for(const g of groups){
    const {geometry,mat,items,name}=g
    items.sort((a,b)=>a.d-b.d)
    const limit=g===trunks?512:items.length
    const obj=g.obj=new T.InstancedMesh(geometry,mat,limit)
    g.params=new T.InstancedBufferAttribute(new Float32Array(4*limit),4)
    geometry.setAttribute('seed',g.params)
    obj.name=name;obj.layers.set(9);obj.frustumCulled=false
    obj.setColorAt(0,items[0]?.col??new T.Color())
    for(const a of [obj.instanceColor,obj.instanceMatrix,g.params])a.setUsage(T.DynamicDrawUsage)
    scene.add(obj)
 }
 let last=-Infinity,cell
 function trunksAt(d){
   const next=Math.floor(d/CHUNK)
   if(cell===next)return
   cell=next;trunks.items.length=0
   const p=new T.Vector3(),road=new T.Vector3()
   for(let i=cell-1;i<=cell+1;i++){
     const chunk=nature.landscape.grove.get(i)
     if(!chunk)continue
     const rows=nature.silhouettes(chunk)
     for(let j=0;j<rows.length;j+=STRIDE){
       const at=rows[j+15]
       if(at<103||at>3040||rows[j+11]>.5)continue
       p.fromArray(rows,j+12);roadPoint(at,0,0,road)
       const dx=road.x-p.x,dz=road.z-p.z
       if(dx*dx+dz*dz>265||trunks.items.length>=510)continue
       const yaw=-Math.atan2(dx,dz)
       const size=rows[j]/(rows[j+7]<4?17.37:18.54)
       runner(at,p,yaw+.8*Math.sin(at),size,0xebfccc,[0,0,at,0])
       if(Math.cos(at)>.1)runner(at,p,yaw-1.8,size*.93,0xe3f4bf,[0,0,at*.69,0])
     }
   }
   trunks.items.sort((a,b)=>a.d-b.d)
 }
 function update(d){
   if(Math.abs(last-d)<7)return
   last=d
   trunksAt(d)
   for(const {obj,params,end,items} of groups){
     let n=0
     for(const item of items){
       if(item.d>d+end+24)break
       if(item.d<d-end-24)continue
       obj.setMatrixAt(n,item.m)
       obj.setColorAt(n,item.col)
       params.array.set(item.data,4*n++)
     }
     obj.count=n;obj.visible=n>0
     if(n)for(const a of [obj.instanceColor,obj.instanceMatrix,params]){
       a.clearUpdateRanges()
       a.addUpdateRange(0,n*a.itemSize)
       a.needsUpdate=true
     }
   }
 }
 update(190)
 return {update,objects:groups.map(g=>g.obj)}
}
