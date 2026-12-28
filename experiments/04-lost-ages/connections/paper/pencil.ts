import * as T from 'three'
import {smooth} from '../strada-adoption/playable/pass/route'

// The child's own pencils. Two giant ones sketch the street ahead, and a
// small one draws the car. They are real objects lying over the drawing, so
// the lens leaves them lit instead of turning them into strokes.
type Road=(s:number,x:number)=>{x:number,y:number,z:number}
export function build(){
 const made:T.Material[]=[]
 const coat=(color:number,roughness:number,metalness=0,flatShading=false)=>{
   const m=new T.MeshStandardMaterial({color,roughness,metalness,flatShading,fog:false})
   // Tag these pixels for the lens. See "real" in lens.ts.
   m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=.5;')}
   m.customProgramCacheKey=()=>'pencil'
   made.push(m);return m
 }
 const lacquer=coat(0x2c2e33,.34,0,true),band=coat(0xc9c9c6,.4,0,true),wood=coat(0xcfae84,.86),lead=coat(0x17171a,.38,.35),metal=coat(0xb4b6ba,.28,.85),rubber=coat(0x8d8a88,.92)
 const pencil=new T.Group()
 // One unit is the radius. The tip rests on the origin and points down.
 const part=(top:number,bottom:number,from:number,to:number,sides:number,m:T.Material)=>{
   const o=new T.Mesh(new T.CylinderGeometry(top,bottom,to-from,sides),m)
   o.position.y=(from+to)/2;pencil.add(o)
 }
 part(.27,.02,0,.95,20,lead)
 part(.98,.27,.95,3.9,20,wood)
 part(1,1,3.8,23,6,lacquer)
 part(1.012,1.012,20.4,21.3,6,band)
 part(1.06,1.06,23,25.3,20,metal)
 for(const y of [23.5,24.1,24.7])part(1.12,1.12,y,y+.16,20,metal)
 part(.96,1,25.3,27.4,20,rubber)
 return pencil
}
export function pencils(scene:T.Scene,road:Road){
 const large=[-1,1].map(side=>{const o=build();o.scale.setScalar(.95);o.name='Drawing pencil';scene.add(o);return {o,side}})
 const small=build()
 small.scale.setScalar(.062);small.name='Car pencil';scene.add(small)
 const tip=new T.Vector3(),q=new T.Quaternion(),tilt=new T.Euler()
 const marks=[new T.Vector4(),new T.Vector4()]
 // Trace a house: up one wall, over the roof, down the other, and shade it.
 const path=[[0,0],[0,.62],[.5,1],[1,.62],[1,0],[.12,.12],[.9,.3],[.12,.42],[.9,.58],[0,0]]
 function trace(t:number){
   const f=(t-Math.floor(t))*(path.length-1),i=Math.min(path.length-2,Math.floor(f)),k=f-i,e=k*k*(3-2*k)
   return [path[i][0]+(path[i+1][0]-path[i][0])*e,path[i][1]+(path[i+1][1]-path[i][1])*e]
 }
 /** Returns the two tips, with the reach of each fresh sketch in w. */
 return {marks,update(s:number,time:number,car:T.Object3D,interior:boolean){
   large.forEach(({o,side},i)=>{
     const on=smooth(230,330,s)*(1-smooth(3640,3740,s))
     o.visible=on>.01
     marks[i].w=0
     if(!o.visible)return
     const [across,high]=trace(time*.36+i*.47)
     const r=road(s+58+i*17,side*(11.5+across*9))
     tip.set(r.x,r.y+.3+high*13+(1-on)*60,r.z)
     o.position.copy(tip)
     marks[i].set(tip.x,tip.y,tip.z,on)
     const a=road(s,0),b=road(s+8,0),yaw=Math.atan2(-(b.x-a.x),-(b.z-a.z))
     // Lean outwards and back, as a hand would hold it, and rock with the stroke.
     tilt.set(.42+.07*Math.sin(time*9+i),yaw,-side*(.62+.09*Math.sin(time*7.3+i*2)),'YXZ')
     o.quaternion.setFromEuler(tilt)
   })
   // Draw the car first. Later, come back now and then to touch it up.
   const again=s>1100&&s<3600&&s%560<120
   const lift=s<1000?1-smooth(95,130,s)*(1-smooth(930,985,s)):again?1-smooth(0,16,s%560)*(1-smooth(100,120,s%560)):1
   small.visible=lift<.99&&!interior
   if(small.visible){
     const row=time*1.15,zig=Math.abs((time*2.3)%2-1)*2-1
     const down=.5+.5*Math.cos(row)
     tip.set(zig*.9,-.42+down*.98,-2.46+.95*smooth(.45,1,down)).applyMatrix4(car.matrixWorld)
     tip.y+=lift*4
     small.position.copy(tip)
     tilt.set(-.62+.05*Math.sin(time*17),0,.62-.10*zig,'YXZ')
     small.quaternion.copy(car.getWorldQuaternion(q)).multiply(new T.Quaternion().setFromEuler(tilt))
   }
 }}
}
