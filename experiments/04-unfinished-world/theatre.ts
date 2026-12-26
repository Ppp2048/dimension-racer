import * as T from 'three'
import {smooth,type Pass} from '../strada-adoption/playable/pass/route.ts'
import {dt} from '../jolt-vehicle-integration/vehicle.ts'
import {counter} from './counter'

export type Kit=Record<string,T.BufferGeometry>
export async function theatre(scene:T.Scene,pass:Pass,kit:Kit,paper:T.Material){
 function piece(id:string,parent:T.Object3D){
   const m=new T.Mesh(kit[id],paper)
   m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 function anchor(s:number,x:number,y=0,angle=0){
   const row=pass.rows[s],obj=new T.Group()
   obj.position.set(row.p.x+x*Math.cos(row.a),row.p.y+y,row.p.z+x*Math.sin(row.a))
   obj.rotation.y=angle-row.a;scene.add(obj)
   return obj
 }
 const props=anchor(1734,-11.7,0,1.03),countertop=await counter(props,paper)
 const tools=[{at:289,hit:245,side:-1},{at:321,hit:278,side:1}].map(event=>{
   const root=anchor(event.at,event.side*7.8,-.19)
   const instrument=piece(event.side<0?'Pencil':'Nib',root)
   const scraps=new T.InstancedMesh(new T.TetrahedronGeometry(.14),new T.MeshLambertMaterial(),58)
   for(let i=0;i<58;i++)scraps.setColorAt(i,new T.Color(i%3?0x534336:0xf8e6c6))
   scraps.frustumCulled=false;root.add(scraps)
   return {...event,root,instrument,scraps,tick:-1}
 })
 const dummy=new T.Object3D()
 function step(station:number,tick:number){
   for(const tool of tools)if(tool.tick<0&&station>=tool.hit)tool.tick=tick
   countertop.step(station)
 }
 function impact(station:number,time:number){
   for(const t of tools){
     t.root.visible=station>t.hit-97&&station<t.at+157
     if(!t.root.visible)continue
     const f=t.tick>=0?1:Math.max(0,Math.min(1,(station-t.hit+97)/97))
     const age=t.tick<0?-1:time-t.tick*dt
     const wobble=age<0?0:Math.sin(age*32)*Math.exp(-9*age)
     // Tips remain outside both verges, shafts lean outwards.
     t.instrument.position.set(t.side*11*(1-f),14*(1-f*f)+3*Math.sin(f*Math.PI)-.31-.16*wobble,-47*(1-f))
     t.instrument.rotation.set(-.96+f*1.27+.09*wobble,f*6.28,-t.side*(1.14-f*.85+.14*wobble),'ZXY')
     t.scraps.visible=age>=0&&age<1.25
     if(!t.scraps.visible)continue
     for(let i=0;i<58;i++){
       const r=age*(2+i%7)
       dummy.position.set(Math.sin(i*33)*r,Math.max(0,(4+i%8)*age-9*age*age),Math.cos(i*33)*r)
       dummy.rotation.set(i+age*7,i*.33,age*11)
       dummy.scale.setScalar((.45+i%5*.3)*(1-smooth(.48,1.25,age)));dummy.scale.y*=.23
       dummy.updateMatrix();t.scraps.setMatrixAt(i,dummy.matrix)
     }
     t.scraps.instanceMatrix.needsUpdate=true
   }
 }
 const slate=new T.MeshBasicMaterial({color:0x312b25})
 const drawing=[491,632,826,968].map((s,i)=>{
   const sign=i%2?-1:1,root=anchor(s,sign*9.8,1,-sign*.42)
   root.scale.y=1.42
   const tip=piece(i%2?'Nib':'Pencil',root)
   tip.scale.setScalar(.46)
   const path=i%2?[[-4,2],[0,7],[4,2],[-4,2],[2,0],[4,2],[1.3,1.1],[0,7],[0,2],[-1.3,1.1],[-4,2]]:
    [[-3,0],[-3,5],[0,8],[3,5],[-3,5],[3,0],[3,5],[-3,0],[3,0],[1,0],[1,3],[-1,3],[-1,0]]
   const points:T.Vector3[]=[]
   for(let j=1;j<path.length;j++){
     const [x,y]=path[j-1],[u,v]=path[j]
     const n=Math.ceil(Math.hypot(u-x,v-y)*8)
     for(let k=0;k<n;k++)points.push(new T.Vector3(x+(u-x)*k/n+.025*Math.sin(k*11),y+(v-y)*k/n,0))
   }
   points.push(new T.Vector3(...path[path.length-1]))
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length-1,.061,4,false)
   // Sample the same equal arc-length rings as TubeGeometry.
   const track=g.parameters.path.getSpacedPoints(points.length-1)
   g.setDrawRange(0,0)
   const mark=new T.Mesh(g,slate);root.add(mark)
   return {s,tip,root,track,g,sign}
 })
 const toys=Array.from({length:13},(_,i)=>{
    const s=1614+i*17,side=i%2?1:-1,id=i%3===0?'Plane':i%3===1?'Pinwheel':'Boat'
    const root=anchor(s,side*(id==='Plane'?0:8.24))
    const toy=piece(id,root)
    if(id==='Pinwheel'){
      const stick=piece('Pencil',root)
      stick.scale.setScalar(.38);stick.position.z=-.32
      toy.position.y=5.03;toy.scale.setScalar(1.65)
    }
    return {s,root,toy,id}
 })
 const dragon=new T.Group()
 scene.add(dragon)
 const head=piece('Dragon',dragon)
 const festival=!!kit.Crown
 head.position.z=2.2;head.scale.setScalar(festival?1.31:1.23)
 if(festival){
   piece('Crown',head)
   const lacquer=paper.clone() as T.MeshStandardMaterial
   lacquer.color.setHex(0xeb4423)
   head.material=lacquer
 }
 const feet=[-1,1].flatMap(side=>[0,1].map(i=>{
   const upper=piece('Fold',dragon),claw=piece('Fold',upper)
   upper.position.set(side*.82,-.32,-i*2.9)
   upper.scale.set(.29,.29,.63)
   claw.position.set(0,0,1.27);claw.rotation.x=-1.43;claw.scale.set(.82,.83,.71)
   return {upper,side,i}
 }))
 const body=Array.from({length:festival?24:15},()=>new T.Object3D())
 const folds=new T.InstancedMesh(kit.Fold,paper,body.length)
 folds.frustumCulled=false;folds.castShadow=folds.receiveShadow=true
 dragon.add(folds)
 const scales=festival?new T.InstancedMesh(kit.Scutes,paper,body.length):null
 if(scales){
   folds.setColorAt(0,new T.Color(0xff482a))
   for(let i=1;i<body.length;i++)folds.setColorAt(i,new T.Color(i%3?0xcc2419:0xff951d))
   scales.frustumCulled=false;scales.receiveShadow=true;dragon.add(scales)
 }
 const wings=[-1,1].map(side=>{
   const shoulder=new T.Group()
   shoulder.scale.x=side*(festival?.66:1);dragon.add(shoulder)
   const arm=piece('Fan',shoulder),sail=piece('Sail',arm)
   sail.position.set(3,0,.7)
   return {arm,sail}
 })
 if(festival){
   const gilt=paper.clone() as T.MeshStandardMaterial
   gilt.color.setHex(0xffba49)
   for(const {arm,sail} of wings){arm.material=head.material;sail.material=gilt}
   for(const {upper} of feet)upper.material=gilt
 }
 const up=new T.Vector3(0,1,0)
 function update(s:number,time:number,car:T.Vector3){
   impact(s,time)
   props.visible=Math.abs(s-1734)<195
   for(const d of drawing){
     d.root.visible=s>d.s-115&&s<d.s+103
     if(!d.root.visible)continue
     const t=smooth(d.s-89,d.s-10,s),n=Math.floor(t*(d.track.length-1))
     d.g.setDrawRange(0,n*24)
     d.tip.position.copy(d.track[n]);d.tip.position.y+=smooth(d.s-10,d.s,s)
     d.tip.rotation.set(-.23,.4,-d.sign*(.47+.14*Math.sin(time*12)))
   }
   for(const {s:spot,root,toy,id} of toys){
     root.visible=Math.abs(s-spot)<174
     if(!root.visible)continue
     const a=time*1.3+spot
     if(id==='Pinwheel')toy.rotation.z=a*2.7
     if(id==='Boat'){
       toy.position.set(0,.38+.17*Math.sin(a*2),2*Math.sin(a))
       toy.rotation.set(.08*Math.cos(a),.56*Math.sin(a),.12*Math.sin(a*2))
     }
     if(id==='Plane'){
       toy.position.set(11*Math.cos(a),7.55+1.27*Math.sin(2*a),6*Math.sin(a))
       toy.rotation.set(.15*Math.cos(a*2),Math.atan2(-11*Math.sin(a),6*Math.cos(a)),.45,'YXZ')
     }
   }
   dragon.visible=s>1760&&s<2190
   if(!dragon.visible)return null
   const f=festival?smooth(1800,2100,s):smooth(1850,2080,s),beat=time*4.7,arc=Math.sin(f*Math.PI)
   const x=(festival?85:56)*(f-.5),ahead=1965-s+22*(.5-f)
   const row=pass.rows[1965]
   const altitude=festival?7.4+5.2*arc:4.84+3.24*arc
   dragon.position.set(x,altitude+.33*Math.sin(beat),22*(f-.5)).applyAxisAngle(up,-row.a).add(row.p)
   dragon.rotation.set(-.13+.26*f,-row.a+1.18,-.045*Math.cos(beat*.5),'YXZ')
   dragon.scale.setScalar(festival?2.14:1.52)
   head.rotation.set(.21+.09*Math.sin(beat),-.46+.16*Math.cos(beat*.51),0)
   if(festival)head.rotation.y-=.21*(1-f)
   for(const {upper,side,i} of feet)upper.rotation.set(1.77+.21*Math.sin(beat+i),side*.34,side*.12)
   for(const {arm,sail} of wings){
      arm.rotation.z=.41+.33*Math.sin(beat)
      sail.rotation.z=-.19+.33*Math.sin(beat-.86)
      sail.rotation.y=.14+.17*Math.cos(beat)
   }
   for(let i=0;i<body.length;i++){
     const link=body[i],phase=beat*(festival?.54:.8)-i*(festival?.41:.64),k=i/(body.length-1)
     link.position.set(k*1.78*Math.sin(phase),.4*Math.cos(phase)+k,1.8-i*1.17)
     link.rotation.set(.22*Math.sin(phase),.62*k*Math.cos(phase),.12*Math.sin(phase))
     link.scale.set(1.19-k,.91-.74*k,1)
     if(scales){
       link.position.x=2.1*k*Math.sin(phase)
       link.position.y=.65*Math.cos(phase)+k*(1.7+1.2*Math.cos(phase))
       link.rotation.y=.73*k*Math.cos(phase)
       link.scale.z=1.19
     }
     link.updateMatrix();folds.setMatrixAt(i,link.matrix)
     scales?.setMatrixAt(i,link.matrix)
   }
   folds.instanceMatrix.needsUpdate=true
   if(scales)scales.instanceMatrix.needsUpdate=true
   return {x,ahead,above:dragon.position.y-car.y,wing:wings[0].sail.rotation.z,tail:body[14].position.x,
     blend:smooth(1875,1932,s)*(1-smooth(1971,2022,s))}
 }
 function observations(){
   return {tools:tools.map(t=>({hit:t.tick,burst:t.scraps.visible,y:t.instrument.position.y})),
    strokes:drawing.map(d=>d.g.drawRange.count),ball:countertop.ball.position.toArray(),spin:countertop.ball.quaternion.toArray()}
 }
 return {step,update,observations,dispose:countertop.dispose}
}
