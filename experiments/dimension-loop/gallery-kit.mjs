import * as T from 'three'
import {centre,width,crown,span} from './passage.ts'

// One indexed sweep. Work in unrolled metres so the lamp pools, joints and
// stonework follow the bends and stay fixed when the camera moves.
export function galleryKit(){
 const positions=[],uv=[],profile=[],indices=[]
 function point(t,x,y,kind,u){
   const {p,a}=centre(t)
   positions.push(p.x+x*Math.cos(a),p.y+y,p.z+x*Math.sin(a))
   uv.push(u,t)
   profile.push(x,y,kind)
 }
 function strip(from,to,sample){
   let prev
   for(let t=from;t<=to;t++){
     const i=positions.length/3
     sample(t,width(t))
     if(t!==from)for(let j=i;j<positions.length/3-1;j++){
       const k=prev+j-i
       indices.push(k,j,j+1,k,j+1,k+1)
     }
     prev=i
   }
 }
 strip(-6,span,(t,w)=>{
   for(const k of [-1.17,-1,-.84,-.5,0,.5,.84,1,1.17]){
     const x=k*w
     point(t,x,crown(t,x)+.032,0,x)
   }
 })
 function section(t,w,inset,kind){
   const radius=w+.75-inset
   const rise=3.74-inset
   point(t,-radius,-.15,kind,-3.5)
   for(let n=0;n<=24;n++){
     const a=n*Math.PI/24
     point(t,-radius*Math.cos(a),3.35+rise*Math.sin(a),kind,a*4.8)
   }
   point(t,radius,-.15,kind,15.1+3.5)
 }
 strip(-5,span,(t,w)=>section(t,w,0,1))
 for(let t=-4;t<span;t+=12){
   // Recessed arch stones with projecting bronze trim.
   for(const [a,b] of [[0,.49],[.49,.49],[.49,0]]){
     const i=positions.length/3
     const side=a===0?-1:b===0?1:0
     section(t+(side||-1),width(t),a,2)
     section(t+(side||1),width(t),b,2)
     for(let j=i;j<i+26;j++)indices.push(j,j+1,j+27,j+27,j+1,j+28)
   }
 }
 for(const side of [-1,1]){
   strip(-5,span,(t,w)=>{
     const x=side*w
     for(const [l,h] of [[0,0],[0,.32],[.08,.43],[.86,.43]])point(t,x+side*l,h,3,h+l)
   })
   for(let t=2;t<span;t+=12){
     strip(t-1,t+1,(d,w)=>{
       const x=side*(w+.66)
       for(const [l,h] of [[0,.65],[.37,.91],[.37,1.06],[.18,1.17],[.18,2.64],[.42,2.76],[.42,2.96],[0,3.3]])
         point(d,x-side*l*(d===t?1:0),h,4,h)
     })
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('section',new T.Float32BufferAttribute(profile,3))
 geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial())
 mesh.name='SunGallery'
 return mesh
}
