// Author in metres. A shared collection of vaulted marble and lapis instruments.
// This module runs only in the Node build, never in the driver's frame.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const tau=2*Math.PI
export function instruments(){
 const kit=new T.Group()
 const pieces=new Map()
 const materials=['Porcelain','Electrum','Lapis','Starlight','Bronze'].map(name=>{
   const m=new T.MeshStandardMaterial()
   m.name=name;return m
 })
 function put(m,g,x=0,y=0,z=0,yaw=0){
   if(!pieces.has(m))pieces.set(m,[])
   if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
   pieces.get(m).push(g.rotateY(yaw).translate(x,y,z))
 }
 function spun(m,ring,x=0,z=0,n=48){
   const geom=new T.LatheGeometry(ring.map(([r,y])=>new T.Vector2(r,y)),n)
   const uv=geom.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,geom.attributes.position.getY(i)*.17)
   put(m,geom,x,0,z)
 }
 function drum(m,y,r,h,x=0,z=0,top=r,n=32){
   put(m,new T.CylinderGeometry(top,r,h,n),x,y+h/2,z)
 }
 function orbit(n,r,fn){
   for(let i=0;i<n;i++){
     const a=i*tau/n
     fn(r*Math.sin(a),r*Math.cos(a),a,i)
   }
 }
 function finish(name){
   const part=new T.Group()
   part.name=name
   for(const [m,list] of pieces){
     const mesh=new T.Mesh(mergeGeometries(list),materials[m])
     mesh.name=name+' '+materials[m].name
     part.add(mesh)
   }
   kit.add(part);pieces.clear()
 }
 // Undercroft and tiered stylobate, hung below the ring gallery.
 spun(4,[[.03,-27],[1,-20],[2,-19],[2,-17],[4,-14],[5,-9],[9,-5],[9.8,-3],[9.8,-1]])
 spun(0,[[2.5,-14],[4.5,-11],[4.5,-9],[7,-7],[7.3,-5],[9.9,-3],[9.9,-2.5],[9.6,-2.4],[9.6,-1.9],[10.2,-1.6],[10.2,-1.2],[9.4,-1],[9.4,0],[0,0]])
 for(const [y,r,h] of [[-19,2,.35],[-11,4.65,.48],[-5,7.55,.38],[-2.6,10.1,.22],[-.8,9.6,.27],[.04,8,.18],[1.1,7.8,.2],[12.1,8,.22],[13.3,8.7,.25],[14,7.8,.45]])drum(1,y,r,h)
 drum(0,.1,8,1);drum(2,1.1,5.3,11)
 orbit(16,7,(x,z,a,i)=>{
   spun(0,[[.82,1],[.82,1.5],[.64,1.6],[.63,1.86],[.52,2],[.4,10.6],[.54,10.9],[.64,11.1],[.64,11.3],[.86,11.7],[.86,12.1]],x,z,12)
   drum(1,1.75,.68,.24,x,z,.68,12)
   drum(1,11.05,.7,.28,x,z,.7,12)
   const theta=a+Math.PI/16
   put(1,new T.TorusGeometry(1.35,.13,5,14,Math.PI),6.97*Math.sin(theta),9.8,6.97*Math.cos(theta),theta)
   put(3,new T.BoxGeometry(i%2?.54:.24,7.4,.15),x*.76,6.2,z*.76,a)
   put(4,new T.BoxGeometry(.78,8.1,.1),x*.75,6.2,z*.75,a)
   put(1,new T.CylinderGeometry(.18,.032,12,6).rotateX(.39),x*.73,-9.3,z*.73,a)
   if(i%2===0){
     drum(0,-2,.74,4.4,x*1.31,z*1.31,.52,8)
     drum(1,2.32,.76,.45,x*1.31,z*1.31,.61,8)
     drum(1,2.74,.45,3.2,x*1.31,z*1.31,.02,8)
   }
 })
 drum(0,11.8,7.92,.92,0,0,8.2)
 drum(2,12.73,8.2,.55)
 drum(0,13.32,8.4,.7,0,0,7.8)
 // Petalled dome with gold ribs and a tall lantern.
 const cupola=[[7.6,14],[7.45,15.2],[7,16.5],[6.14,17.9],[4.85,19.1],[3.1,20],[1.7,20.48],[.5,20.6]]
 spun(2,cupola)
 orbit(24,1,(x,z,a,i)=>{
   const arc=new T.CatmullRomCurve3(cupola.map(([r,y])=>new T.Vector3(0,y,r)))
   put(1,new T.TubeGeometry(arc,12,i%3?.063:.145,5,false),0,0,0,a)
   put(1,new T.BoxGeometry(.14,.65,.4),8.12*x,13,8.12*z,a)
 })
 drum(1,20.45,1.65,.57);drum(3,21,1.07,2.8)
 orbit(8,1.23,(x,z)=>drum(1,21,.13,3,x,z,.11,7))
 spun(1,[[1.8,23.9],[1.8,24.2],[1.22,24.6],[.4,26],[.01,31]])
 finish('Meridian')
 // Curved dials of an armillary with visible graduation marks and inset jewels.
 for(const [r,thick,angle,tilt] of [[12,.21,0,0],[10.9,.13,.6,.24],[10.6,.08,.6,.24],[9,.26,-.53,.85],[8.5,.052,-.53,.85],[7,.12,.34,-.94]]){
   put(1,new T.TorusGeometry(r,thick,6,96).rotateX(tilt),0,0,0,angle)
 }
 orbit(80,11.58,(x,z,a,i)=>{
   put(i%10?1:3,new T.BoxGeometry(i%5?.074:.16,i%5?.56:1.32,.19).rotateZ(-a),x,z,0)
 })
 orbit(8,12,(x,z,a,i)=>{
   put(1,new T.OctahedronGeometry(i%2?.47:.79).scale(1,2,1).rotateZ(-a),x,z,0)
   put(3,new T.SphereGeometry(.32,8,6),x,z,.59)
 })
 put(3,new T.SphereGeometry(2.64,32,16))
 for(let i=0;i<3;i++)put(1,new T.TorusGeometry(3.43+i*.35,.087,5,60).rotateX(i*.72),0,0,0,i*.55)
 finish('Astrolabe')
 return kit
}
