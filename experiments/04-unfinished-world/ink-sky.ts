import * as T from 'three'
import {random,type Pass} from '../strada-adoption/playable/pass/route'

// Geometry covers only the marks. A single draw, no texture, screen quad or light.
// Scatter each crown in the local frame of its fixed point along the survey.
export function inkSky(scene:T.Scene,pass:Pass){
 const rand=random(7401)
 const centre:number[]=[],offset:number[]=[],flow:number[]=[],pigment:number[]=[],indices:number[]=[]
 const clock={value:0},metres={value:0}
 const runs:{at:number,start:number,end:number}[]=[]
 let at=538
 for(let i=0;at<3730;i++,at+=Math.round(63+rand()*47)){
   if(at>1810&&at<2230)continue
   const start=indices.length,r=pass.rows[at],side=i%2?1:-1,kind=i%4
   const street=at>1250&&at<1630||at>2150
   const lateral=side*(street?1.8+rand()*5:16+rand()*31)
   const h=street?24+rand()*5:20+rand()*6
   const x=r.p.x+lateral*Math.cos(r.a),y=r.p.y+h,z=r.p.z+lateral*Math.sin(r.a)
   const radius=street?8+rand()*4:11+rand()*7,delay=rand(),tone=new T.Color([0x25201d,0x4d3c30,0x302d29,0x694831][kind])
   const pace=.22+rand()*.13
   function vertex(u:number,v:number,w:number,alpha:number,drop:number){
     centre.push(x,y,z)
     offset.push(u*radius,v*radius,w*radius)
     flow.push(at,delay,pace,drop)
     pigment.push(tone.r,tone.g,tone.b,alpha)
     return centre.length/3-1
   }
   function blot(u:number,v:number,w:number,size:number,alpha:number,n:number,drop=0,soft=false){
     const a=vertex(u,v,w,alpha,drop)
     for(let j=0;j<n;j++){
       const t=2*Math.PI*j/n,rad=size*(.68+.52*rand())
       vertex(u+Math.cos(t)*rad,v+Math.sin(t)*rad*(1+drop*.7),w,soft?0:alpha,drop)
       indices.push(a,a+1+j,a+1+(j+1)%n)
     }
   }
   // Dilute washes, torn centre, irregular fine branches and satellite droplets.
   for(let j=0;j<6;j++)blot(rand()*.62-.31,rand()*.49-.23,0,.36+rand()*.29,.16,11,0,true)
   blot(0,0,0,.143,.93,23)
   const arms=[19,13,26,11][kind]
   for(let k=0;k<arms;k++){
     const t=k*Math.PI*2/arms+rand()*.25
     const length=.32+rand()*.87,depth=(rand()-.5)*.38
     let u=0,v=0
     for(let j=0;j<10;j++){
       const f=(j+1)/10,a=t+[.42,-.52,.08,.83][kind]*f+rand()*.31
       const du=Math.cos(a),dv=Math.sin(a)
       const U=u+du*length*.1,V=v+dv*length*.1-(kind===1?.046:.013)*f
       const width=.006+.029*(1-f)**3
       const b=vertex(u-width*dv,v+width*du,depth*f,.94,0)
       vertex(u+width*dv,v-width*du,depth*f,.94,0)
       vertex(U-width*dv*.78,V+width*du*.78,depth*f,.84,0)
       vertex(U+width*dv*.78,V-width*du*.78,depth*f,.84,0)
       indices.push(b,b+1,b+2,b+1,b+3,b+2)
       if(j>2&&rand()<.42){
         const sign=rand()>.5?1:-1
         const tip=vertex(U+.11*du+.12*sign*dv,V+.11*dv-.12*sign*du,depth*f,.46,0)
         indices.push(b,b+1,tip)
       }
       u=U;v=V
       if(j>3&&rand()<.27)blot(u+rand()*.14-.07,v+rand()*.14-.07,depth*f,.007+rand()*.023,.85,6,rand())
     }
     blot(u,v,depth,.016+rand()**2*.046,.95,8,rand())
   }
   runs.push({at,start,end:indices.length})
 }
 const geo=new T.BufferGeometry()
 for(const [name,array,n] of [['position',centre,3],['spread',offset,3],['flow',flow,4],['pigment',pigment,4]] as const)
   geo.setAttribute(name,new T.Float32BufferAttribute(array,n))
 geo.setIndex(indices)
 const ink=new T.ShaderMaterial({uniforms:{clock,metres},side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:`
    uniform float clock,metres;
    attribute vec3 spread;
    attribute vec4 pigment,flow;
    varying vec4 dye;
    void main(){
      float d=flow.x-metres;
      float age=fract(clock*flow.z+flow.y);
      float size=.045+.955*(1.-pow(1.-smoothstep(0.,.55,age),2.));
      float fall=smoothstep(.24,1.,age);
      vec3 p=position+spread*(size+.27*flow.w*fall);
      p.y-=fall*(.83+4.2*flow.w);
      p.x+=fall*(2.1+.7*sin(spread.y));
      float distanceFade=smoothstep(62.,101.,d)*(1.-smoothstep(153.,237.,d));
      float dissolve=1.-smoothstep(.58+.13*flow.w,1.,age);
      dye=vec4(pigment.rgb,pigment.a*smoothstep(0.,.054,age)*dissolve*distanceFade);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying vec4 dye;
    void main(){
      gl_FragColor=dye;
      #include <colorspace_fragment>
    }`})
 ink.forceSinglePass=true
 const mesh=new T.Mesh(geo,ink)
 mesh.frustumCulled=false;mesh.name='Ink sky';scene.add(mesh)
 return (s:number,t:number)=>{
   clock.value=t;metres.value=s
   let start=-1,end=0
   for(const run of runs){
     if(run.at<=s+62)continue
     if(run.at>=s+237)break
     if(start<0)start=run.start
     end=run.end
   }
   mesh.visible=start>=0
   if(mesh.visible)geo.setDrawRange(start,end-start)
 }
}
