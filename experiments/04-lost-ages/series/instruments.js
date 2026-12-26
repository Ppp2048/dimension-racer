import {CanvasTexture,CircleGeometry,Mesh,MeshBasicMaterial,SRGBColorSpace,LinearFilter} from 'three'
import {profile} from './dynamics.js'

// Use the GLB's tangent-space leather grain and perforation maps.
function upholstery(pod){
  pod.traverse(o=>{
    const m=o.material
    if(!o.isMesh||!m.normalMap)return
    if(m.name==='Seat centre')m.roughness=.74
    if(m.name==='Carbon leather')m.roughness=.55
  })
}
const accents={carbon:'#eab657',amg:'#58ddff',daytona:'#ffce38',zonda:'#ff6a37',nocturne:'#ff4d45',hybrid:'#69e2bd',aventador:'#ff971e'}
function face(width,height){
 const c=document.createElement('canvas')
 c.width=width;c.height=height
 const tex=new CanvasTexture(c)
 tex.colorSpace=SRGBColorSpace
 tex.generateMipmaps=false;tex.minFilter=LinearFilter
 return {ctx:c.getContext('2d'),tex}
}
function classic(pod,side){
 const {ctx:c,tex}=face(256,256)
 const dial=new Mesh(new CircleGeometry(.061,48),new MeshBasicMaterial({map:tex,toneMapped:false}))
 dial.name=side<0?'Tachometer RPM':'Speed MPH'
 dial.position.set(-.369+side*.075,.695,-.357)
 pod.add(dial)
 c.translate(128,128)
 const angle=t=>-3.77+4.4*t
 return (speed,rpm)=>{
   c.fillStyle='#101518';c.fillRect(-128,-128,256,256)
   c.textAlign='center';c.textBaseline='middle'
   const max=side<0?8:14
   for(let i=0;i<=max*5;i++){
     c.save();c.rotate(angle(i/(max*5)))
     c.fillStyle=i>=30&&side<0?'#d65f36':'#d0dfce'
     c.fillRect(i%5?105:96,-1, i%5?7:16,2)
     if(i%5===0){
       c.translate(77,0);c.rotate(-angle(i/(max*5)))
       c.font='bold 17px sans-serif';c.fillText(i/5*(side<0?1:10),0,0)
     }
     c.restore()
   }
   c.fillStyle='#bdd2bf';c.font='12px sans-serif';c.fillText(side<0?'RPM × 1000':'MPH',0,42)
   c.save();c.rotate(angle(Math.min(1,side<0?rpm/8000:speed*.621371/140)))
   c.fillStyle='#ff592e';c.fillRect(-20,-2,120,4);c.restore()
   c.fillStyle='#bbbcb5';c.beginPath();c.arc(0,0,9,0,7);c.fill()
   tex.needsUpdate=true
 }
}
function digital(pod,id){
 let m
 pod.traverse(o=>{if(o.material?.name==='Driver information')m=o.material})
 if(!m)return
 const {ctx:c,tex}=face(512,230)
 tex.flipY=false
 m.map?.dispose()
 m.map=m.emissiveMap=tex
 m.emissive.set(0xffffff);m.emissiveIntensity=.87
 m.color.setScalar(.06);m.needsUpdate=true
 const red=profile(id).redline,color=accents[id]
 const race=id==='amg'||id==='zonda'
 return (speed,rpm,gear)=>{
   c.fillStyle='#071015';c.fillRect(0,0,512,230)
   c.textAlign='center'
   const text=(s,x,y,size,fill='#eef6ff')=>{
     c.fillStyle=fill;c.font='bold '+size+'px sans-serif';c.fillText(s,x,y)
   }
   for(let i=0;i<32;i++){
     c.fillStyle=i/32<rpm/red?i>27?'#ff3324':color:'#24343f'
     c.fillRect(17+i*15,12,12,24)
   }
   if(race){
     text(gear,248,171,145,color);text(speed,78,139,52);text(rpm,418,138,49)
     text('KM/H',78,179,22);text('RPM',420,179,22)
   }else{
     const a=Math.PI*.8
     c.lineWidth=9
     for(const [fraction,fill] of [[1,'#24343f'],[Math.min(1,rpm/red),color]]){
       c.strokeStyle=fill;c.beginPath();c.arc(256,145,91,a,a+Math.PI*1.4*fraction);c.stroke()
     }
     text(speed,256,162,73);text('KM/H',256,196,21)
     text(gear,81,156,73,color);text('GEAR',81,191,19)
     text(rpm,429,145,46);text('RPM',429,180,20,color)
   }
   tex.needsUpdate=true
 }
}
export function instruments(root,id){
 const pod=root.getObjectByName('Cockpit')
 if(!pod||typeof document==='undefined'||!(id in accents||id==='fastback'))return
 upholstery(pod)
 const faces=id==='fastback'?[-1,1].map(k=>classic(pod,k)):[digital(pod,id)]
 let last='',time=0
 return (mps,rpm,gear,dt=.1)=>{
   time+=dt
   if(time<.083)return
   time=0
   const values=[Math.round(Math.abs(mps)*3.6),Math.round((rpm||0)/25)*25,gear===-1?'R':gear||'N']
   if(last===values.join())return
   last=values.join()
   for(const draw of faces)draw?.(...values)
   pod.userData.instruments=values
 }
}
