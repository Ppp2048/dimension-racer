// One reusable pit bay, baked with the other static Tour sets.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function garageKit(){
 const kit=new T.Group(), batches=new Map()
 function block(slot,x,y,z,w,h,d,r=0){
   if(!batches.has(slot))batches.set(slot,[])
   batches.get(slot).push(new T.BoxGeometry(w,h,d).rotateZ(r).translate(x,y,z))
 }
 block('Slate',0,1.7,0,25,11.4,25) // viewed from inside
 block('Deck',0,-.101,0,26,.2,26)
 for(const side of [-1,1]){
   for(let i=-5;i<=5;i++){
     const x=2.15*i
     block('Panel',x,2.25,side*9,2.13,4.5,.25)
     block('Rib',x,5.5,side*9,2.13,1.98,.25)
     block('Rib',side*10,3.25,x,.22,6.5,2.12)
     for(let j=-4;j<=4;j++)block('Rib',x+j*.22,2.4,side*8.84,.028,4.7,.06)
     block('LED',side*9.85,3.65,x,.06,.14,1.98)
     block('Panel',x,6.65,0,2.13,.12,19)
   }
   for(let i=-3;i<=3;i++){
     const z=i*2.68
     block('Rib',0,6.39,z,20,.25,.2)
     block('Panel',side*8.26,3.25,z,.56,6.5,.45)
     block('LED',side*8.26,1.91,z,.6,2.9,.16)
     block('Rib',side*6.5,5.42,z,4.7,.36,.3,side*.4)
     block('LED',side*6.5,5.24,z,4.2,.09,.31,side*.4)
     block('LED',0,6.25,z,8,.08,.26)
   }
   block('Rib',0,.48,side*8.64,20,.96,.36)
   block('Ruby',0,.98,side*8.39,20,.028,.08)
   block('Ruby',side*8,.49,0,.08,.07,18)
   block('LED',0,3.26,side*8.5,18,.075,.1)
   block('Panel',0,1.68,side*8.1,6.14,3.36,.4)
   for(let i=0;i<18;i++)block('Rib',0,.1+i*.176,side*7.86,5.96,.164,.09)
   for(const j of [-1,1]){
     block('Ruby',j*3.11,1.57,side*7.85,.078,3.14,.1)
     block('Ruby',j*2.13,.004,side*2.5,.045,.006,1.34)
     block('Ruby',j*1.8,.003,side*3.15,.65,.006,.05)
     for(let k=0;k<8;k++)block('Rib',j*(4.1+.36*k),.002,side*3.15,.21,.004,.72)
   }
 }
 // Service carts, socket rails and two racks of spare slicks.
 function wheel(x,y,z){
   const add=(slot,g)=>batches.get(slot).push(g.rotateY(Math.PI*.5).translate(x,y,z))
   add('Rubber',new T.TorusGeometry(.33,.114,9,32))
   for(const j of [-1,1]){
     add('Alloy',new T.TorusGeometry(.23,.021,6,24).translate(0,0,j*.084))
     add('Line',new T.TorusGeometry(.335,.009,4,28).translate(0,0,j*.116))
     for(let i=0;i<6;i++)add('Alloy',new T.BoxGeometry(.04,.22,.025)
       .translate(0,.11,j*.062).rotateZ(i*Math.PI/3))
   }
 }
 for(const id of ['Rubber','Alloy','Line','Vermilion'])batches.set(id,[])
 for(const side of [-1,1]){
   const x=side*7.39
   for(let i=-2;i<=2;i++){
     const z=i*2.68+1.34
     if(i===0||i===-2){
       for(const h of [.18,1.16,2.14])block('Alloy',x,h,z,.59,.072,2.17)
       for(const j of [-1,1]){
         block('Vermilion',x,1.08,z+1.05*j,.45,2.16,.063)
         for(let k=0;k<2;k++)wheel(x,.66+.98*k,z+j*.49)
       }
     }else{
       block('Vermilion',x,.59,z,.89,1.12,2.16)
       block('Rubber',x,1.18,z,.93,.09,2.2)
       block('Panel',x,1.84,z,.11,1.24,2.16)
       for(let j=-3;j<=3;j++){
         block('Rubber',x-side*.45,.59+j*.14,z,.018,.023,2.05)
         block('Alloy',x-side*.47,.64+j*.14,z,.036,.025,1.21)
         block('Alloy',x-side*.1,1.98,z+j*.18,.057,.55-j*.058,.047)
       }
       block('LED',x-side*.14,2.47,z,.27,.039,2.11)
     }
   }
   // Backlit pit number and diagonal red racing stripes on the shutters.
   const z=7.76*side
   for(const j of [-1,1])block('Line',(.43+j*.39)*side,1.88,z,.21,1.24,.042)
   for(const j of [-1,1])block('Line',.43*side,1.88+j*.53,z,.81,.18,.044)
   block('Line',-.4*side,1.88,z,.22,1.24,.042)
   block('Line',-.24*side,2.34,z,.27,.18,.042)
   for(const j of [-1,1])for(let i=0;i<4;i++)
     block('Vermilion',j*(1.41+.33*i),1.88,z,.19,1.29,.04,-side*.31)
 }
 // Engineered inspection gantry. The lighting rig and the pit equipment
 // are static geometry in the Meshopt kit, including the braided drops.
 batches.set('Softbox',[])
 for(const side of [-1,1]){
   const x=side*1.84
   block('Rubber',x,4.94,0,.94,.26,7.78)
   block('Softbox',x,4.79,0,.72,.04,7.51)
   for(const j of [-1,1]){
     block('Alloy',x+j*.45,4.9,0,.023,.12,7.74)
     block('Rubber',x,5.8,j*3,.075,1.7,.075)
     block('Ruby',x+j*.41,4.79,0,.023,.033,7.54)
     block('Rib',0,4.99,j*3.34,5,.24,.53)
     block('LED',0,4.85,j*3.34,2.74,.035,.23)
   }
   for(let k=-3;k<=3;k++){
     const z=2.68*k
     // Suspended aluminium trunking and recessed chevrons.
     block('Rubber',side*5.74,4.58,z,1.62,.3,2.67)
     block('Alloy',side*4.95,4.5,z,.042,.138,2.65)
     block('Ruby',side*4.92,4.48,z,.021,.044,2.62)
     block('Rubber',side*7.6,2.98,z,1.54,.84,2.65)
     block('Slate',side*6.75,3.03,z,.24,.86,2.62)
     block('LED',side*6.76,2.54,z,.28,.067,2.5)
     if(k===0||k===-2*side){
       // Toolboard, sockets and a brake service bench. Everything is
       // batched into the existing pit materials before Meshopt packing.
       const face=side*6.36
       const disc=(m,r,depth,y,dz,offset=0,n=24)=>{
         batches.get(m).push(new T.CylinderGeometry(r,r,depth,n).rotateZ(Math.PI/2)
           .translate(face-side*offset,y,z+dz))
       }
       const ring=(m,r,t,y,dz,offset=0)=>{
         batches.get(m).push(new T.TorusGeometry(r,t,6,28).rotateY(Math.PI/2)
           .translate(face-side*offset,y,z+dz))
       }
       block('Rubber',side*6.53,1.87,z,.23,1.2,2.28)
       for(let i=-5;i<=5;i++)block('Rib',side*6.404,1.87+i*.093,z,.024,.064,2.19)
       block('LED',side*6.36,2.41,z,.12,.032,2.16)
       for(let j=0;j<6;j++){
         const dz=-.95+j*.135,len=.29+.059*j
         ring('Alloy',.036+j*.002,.013,2.24,dz)
         block('Alloy',face,2.24-len/2,dz,.025,len-.05,.037)
         ring('Alloy',.043,.017,2.24-len,dz)
         disc('Vermilion',.021,.056,2.24,dz)
         disc('Alloy',.042,.16,1.43,dz,.036,8)
         disc('Rubber',.024,.01,1.43,dz,.12,6)
       }
       if(k===0){
         // Vented rotor, centre lock and red caliper.
         disc('Alloy',.388,.07,1.88,.52)
         for(const r of [.18,.26,.36])ring('Rib',r,.008,1.88,.52,.038)
         disc('Rib',.191,.114,1.88,.52)
         disc('Alloy',.088,.17,1.88,.52,0,6)
         for(let j=0;j<18;j++){
           const a=j*Math.PI/9
           disc('Rubber',.017,.012,1.88+.32*Math.sin(a),.52+.32*Math.cos(a),.039,6)
         }
         block('Vermilion',face-side*.067,1.88,z+.18,.13,.39,.15)
         block('Line',face-side*.134,1.88,z+.18,.008,.19,.03)
       }else{
         // Coiled air hose and a pneumatic wheel gun.
         for(let j=0;j<4;j++)ring('Vermilion',.25+j*.033,.017,1.89,.57,.032)
         disc('Alloy',.125,.24,2,.52,.14)
         disc('Rubber',.081,.13,2,.52,.296)
         block('Rubber',face-side*.131,1.8,z+.52,.124,.32,.09)
         block('Vermilion',face-side*.131,1.61,z+.52,.18,.08,.14)
       }
       for(const dz of [-.97,.97]){
         block('Alloy',side*6.61,.13,z+dz,.22,.24,.15)
         disc('Rubber',.095,.081,.102,dz,-.18)
       }
       block('Panel',side*6.89,.66,z,.61,1.32,2.36)
       block('Rubber',side*6.81,1.28,z,.91,.065,2.38)
       for(let i=0;i<4;i++){
         block('Rubber',side*6.56,.24+i*.26,z,.056,.222,2.26)
         block('Alloy',side*6.52,.31+i*.26,z,.046,.025,1.83)
       }
     }
   }
   for(const j of [-1,1]){
     const z=j*2.86
     block('Rib',side*5.05,4.84,z,5.68,.22,.51)
     for(const dz of [-.16,.16]){
       const path=[]
       for(let i=0;i<=64;i++){
         const a=i*Math.PI/32
         path.push(new T.Vector3(side*(5.93+dz+.32*Math.sin(a)),3.275+1.435*Math.cos(a),z+.046*Math.cos(a*2)))
       }
       batches.get('Rubber').push(new T.TubeGeometry(new T.CatmullRomCurve3(path),48,.043,6))
     }
     block('Vermilion',side*5.93,1.78,z,.48,.21,.18)
     block('Alloy',side*5.93,1.6,z,.135,.24,.11)
     // Tall soft returns keep black paint readable from the reverse view.
     block('Rubber',side*5.24,1.53,j*7.32,1.68,3.23,.42)
     for(let n=-2;n<=2;n++)block('LED',side*5.24+n*.235,1.64,j*7.08,.07,2.73,.033)
   }
 }
 for(const [name,parts] of batches){
   const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({name}))
   mesh.name=name
   kit.add(mesh)
 }
 return kit
}
