import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {random,smooth,type Pass} from '../strada-adoption/playable/pass/route.ts'
import {stock,desk,eclipse,sunlight} from './stock'
import {inkSky} from './ink-sky'
import {ink} from './drawing'
import {theatre,type Kit} from './theatre'
import {elevation,launches} from './ramps'
import {gate} from './journey'
import {linked} from '../dimension-loop/link'
import {vault,paperSurvey} from '../dimension-loop/vault.mjs'

type Site={s:number,near:number,matrix:T.Matrix4,color:T.Color,tile:number}
type Batch={mesh:T.InstancedMesh,sites:Site[],lod:number}
export async function city(scene:T.Scene,pass:Pass,multiDraw:boolean){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const [file,street,{paper,kraft},festival]=await Promise.all([
   loader.loadAsync(new URL('./folio.glb',import.meta.url).href),
   loader.loadAsync(new URL('./crescent.glb',import.meta.url).href),stock(),
   linked?loader.loadAsync(new URL('../dimension-loop/Festival-v1.glb',import.meta.url).href):null
 ])
 const kit:Kit={}
 for(const library of festival?[file,street,festival]:[file,street])library.scene.traverse(o=>{
   if(o instanceof T.Mesh){
     if(!o.geometry.attributes.color||!o.geometry.attributes.uv)throw Error('Missing stock data on '+o.name)
     kit[o.name]=o.geometry;o.material.dispose()
   }
 })
 kit.Block=new T.BoxGeometry()
 kit.Block.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(72).fill(1),3))
 // Darken the bases against the page and keep enough contrast on raised paper.
 scene.environmentIntensity=.42
 for(const id of ['Belfry','Abbey','Gable','Press','Clockgate','Lancet','Conservatory','Manor','Peak','Layers','Terrace']){
   const {position,color}=kit[id].attributes
   for(let i=0;i<position.count;i++){
     const k=.52+.48*smooth(-.2,2.45,position.getY(i))
     color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k)
   }
 }
 // Preserve the paper colour response in the distant tier.
 // Each stock still shares its own colour map.
 function distanceStock(source:T.MeshStandardMaterial,scale:number){
   const m=new T.MeshLambertMaterial({map:source.map,vertexColors:true,side:T.DoubleSide})
   m.customProgramCacheKey=()=>'far'+scale
   m.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
       vec3 fibre=texture2D(map,vMapUv).rgb;
       float grey=dot(fibre,vec3(.27,.57,.16));
       diffuseColor.rgb*=mix(fibre,vec3(grey),.74)*${scale.toFixed(2)};`)
   }
   return m
 }
 const farPaper=distanceStock(paper,.92),farKraft=distanceStock(kraft,2.01)
 const sheet=new T.PlaneGeometry()
 const bursts=inkSky(scene,pass)
 const pen=ink(),floor=desk(scene,pass,paper),light=sunlight(scene,linked),hole=eclipse(scene)
 const limitedMotion=new URLSearchParams(location.search).get('limited')==='1'
 const tunnel=linked?await vault(scene,gate,paperSurvey(pass.rows)):null
 const actors=await theatre(scene,pass,kit,paper)
 const random01=random(2048),dummy=new T.Object3D()
 const sites=new Map<string,Site[]>(),moving:{s:number,obj:T.Mesh,rotor:boolean}[]=[]
 const fog=scene.fog=new T.Fog(0xf8f7f1,32,252)
 scene.background=fog.color
 function place(s:number,x:number,y:number,w:number,h:number,b:number,angle:number){
   const r=pass.rows[s]
   dummy.position.set(r.p.x+Math.cos(r.a)*x,r.p.y+y+(Math.abs(x)<6?r.b*x:-elevation(s)),r.p.z+Math.sin(r.a)*x)
   dummy.rotation.set(Math.abs(x)<8?r.g:0,angle-r.a,0,'YXZ')
   dummy.scale.set(w,h,b)
   dummy.updateMatrix()
 }
 function put(id:string,s:number,x:number,y:number,w:number,h=w,b=w,angle=0,tile=-1,tint?:string){
   place(s,x,y,w,h,b,angle)
   const paperPhase=s<1930
   const group=id+(paperPhase?'_paper':'_kraft')
   if(!sites.has(group))sites.set(group,[])
   const color=new T.Color(tint??'#fffdf9')
   if(!tint&&tile<0){
     color.lerp(new T.Color('#d3a373'),smooth(1150,2250,s)*(.21+random01()*.78))
     if(s>2150&&random01()<.22)color.lerp(new T.Color('#ad6042'),.64)
     color.multiplyScalar(.72+random01()*.36)
   }
   // Consume the original colour draws so distant blocks keep the same seed.
   if(festival&&s>=1710&&s<=2145&&(id==='Peak'||id==='Layers'))return
   // Widen the skyline around the linked exit without changing the seeded lots
   // or the road. Retain the folded paper silhouettes beyond the outer court.
   if(tunnel&&s>3640&&Math.abs(x)>6&&/^(Belfry|Abbey|Gable|Press|Stylus|Manor|Layers|Peak)$/.test(id)){
     const t=smooth(3640,3688,s)
     const slide=Math.sign(x)*t*(7+23*smooth(3690,3730,s))
     dummy.position.x+=Math.cos(pass.rows[s].a)*slide
     dummy.position.z+=Math.sin(pass.rows[s].a)*slide
     dummy.scale.y*=1-.35*t
     dummy.updateMatrix()
   }
   // Measure detail radially. The second and third rows sit well behind
   // the street frontage and leave the close tier sooner.
   const radius=Math.abs(x)>20?65:85
   const near=Math.min(84,Math.sqrt(Math.max(0,radius*radius-x*x)))
   sites.get(group)!.push({s,near,matrix:dummy.matrix.clone(),color,tile})
 }
 function motor(s:number,x:number,y:number,rotor:boolean){
   const o=new T.Mesh(kit[rotor?'Rotor':'Gable'],s<1710?paper:kraft)
   place(s,x,y,1,1,1,0)
   o.position.copy(dummy.position);o.rotation.copy(dummy.rotation)
   o.castShadow=o.receiveShadow=true;scene.add(o);moving.push({obj:o,s,rotor})
 }
 // The same belfry silhouette is stroked, cut, hinged and finally built up in layers.
 for(let i=0;i<51;i++){
   const s=467+i*16,sign=i%2?1:-1
   const x=sign*(14+random01()*13)
   if([491,632,826,968].some(mark=>s>mark-54&&s<mark+50))continue
   if(i%5===0)put('Ink',s,x,6,12,12,1,-sign*.38,4)
   else if(i%3===0)put('Ink',s,x,11,12,25,1,-sign*.33,0)
   else put('Ink',s,x,6,11,15,1,-sign*.62,1+i%3)
   if(i%2===0)put('Ink',s,sign*(32+random01()*18),11,56,38,1,-sign*.61,12+i%4)
   if(i%4===0)put('Ink',s,random01()*31-14,15+random01()*9,12,9,1,0,i%8?6:7)
 }
 for(const s of [603,848,1062,1228])put('Ink',s,s%2?5:-6,14,14,14,1,0,5)
 for(let i=0;i<33;i++){
   const s=806+i*9
   put('Ink',s,(i%2?-1:1)*(8+random01()*14),random01()*9,7+i%7,5+i%11,1,0,8+i%4,i%3?'#fffdf8':'#fff6de')
 }
 // Upright loose pencil strokes in space between the ink flats.
 const line:number[]=[]
 for(let s=514;s<1150;s+=43){
   const sg=s%2?1:-1,r=pass.rows[s]
   if([491,632,826,968].some(mark=>Math.abs(s-mark)<42))continue
   for(const z of [0,-4]){
     const pts=[[6,0],[6,7],[9,11],[12,7],[12,0],[12,7],[6,7]]
     for(let j=1;j<pts.length;j++)for(const [x,h] of pts.slice(j-1,j+1))
       line.push(r.p.x+sg*x*Math.cos(r.a),r.p.y+h,r.p.z+sg*x*Math.sin(r.a)+z)
   }
 }
 const strokes=new T.BufferGeometry()
 strokes.setAttribute('position',new T.Float32BufferAttribute(line,3))
 const strokesMesh=new T.LineSegments(strokes,new T.LineBasicMaterial({color:0x51473c}))
 scene.add(strokesMesh)
 for(const side of [-1,1]){
   for(let s=1080;s<3890;s+=23){
     const size=1+random01()*1.97
     put('Peak',s,side*(59+random01()*43),-3,3+random01()*2,2+size,2+size,random01())
     put('Layers',s,side*(26+random01()*17),-1,size,size,.85,-side*(.32+random01()*.8))
   }
   for(let s=1087;s<3780;s+=Math.floor(8+random01()*7)){
     const roll=random01(),a=smooth(1120,2400,s),fill=smooth(1220,1480,s)
     if((s<1700&&roll>.63)||(s>=1700&&s<2080&&roll>.84))continue
     if(s>1272&&s<2090||s>2090&&[2350,2552,2890,3260,3614].some(k=>Math.abs(s-k)<29))continue
     const kind=roll<.17?'Belfry':roll<.34?'Abbey':roll<.65?'Gable':'Press'
     const w=.83+random01()*.33
     put(kind,s,side*(12.4+random01()*3),-.56,w,w*(.83+random01()*.81*a),.029+fill*.9,-side*(.36+random01()*.88))
   }
   for(let s=1290;s<1599;s+=9){
     const w=.93+random01()*.17
     if((s+side*9)%72===3)continue
     // Use the existing 9 m lots and double lots at the gaps. Keep the
     // random stream of the other districts intact.
     const original=random01()<.33?'Manor':'Terrace'
     const setback=10.76+random01()*1.8,h=.91+random01()*.22
     const lot=((s+side*9)%72-3)/9
     if(lot===7&&s<1592)put('Conservatory',s+4,side*12.41,-.19,1,h,1,-side*1.51)
     else if(lot===2||lot===5)put('Lancet',s,side*(setback-.16),-.19,1,h,1,-side*1.46)
     else put(original,s,side*setback,-.19,w,h,1,-side*1.47)
   }
   for(let s=1280;s<3820;s+=8)put('Block',s,side*7.94,-.4,4.09,.68,8.09,0,-1,s<1900?'#efe6cf':'#b8895d')
   for(const {at,cap} of launches)for(let j=-87;j<=87;j+=3){
      const height=elevation(at+j)
      if(height<.06)continue
      put('Block',at+j,side*5.52,-height/2-.19,.32,height+.25,3.07,0,-1,'#65422c')
      put('Block',at+j,side*5.73,-height/2-.18,.12,height+.32,.23,0,-1,'#ebbe87')
      if((j+72)%(cap===4?18:12)===0){
        put('Pencil',at+j,side*6.41,height,.14,.14,.14)
        put('Pinwheel',at+j-1,side*6.41,height+1.66,.59,.59,.59,side*.16)
      }
   }
   for(let s=1320;s<3818;s+=13){
     const a=smooth(1650,2300,s)
     if(random01()>a+.26||s>1680&&s<2080)continue
     put(random01()<.28?'Belfry':'Press',s,side*(22+random01()*5),-.19,1.4,1+random01()*2.75,1.6,-side*.75)
     if(s>2020)put(random01()<.5?'Abbey':'Belfry',s,side*(43+random01()*12),-.26,2,1.4+random01()*2.04,2.1,-side*.46)
   }
   for(let s=1040;s<3880;s+=4){
     const h=smooth(1050,1320,s)*.23
     if(!tunnel||s<3720)put('Flute',s,side*5.79,-.16,1,.51+h*2.5,1,-side*Math.PI/2,-1,s%8?'#e8cda3':'#fffbee')
   }
   for(let s=1120;s<3810;s+=83){
     if(s<1280||s>2110)
       put('Stylus',s,side*(7+random01()*3),-.18,.67,.51+random01()*.86,.67,side>0?0:Math.PI)
   }
   for(let s=2920;s<3780;s+=38){
     put('Manor',s,side*17,-.23,1.38,1.45+random01(),1.38,-side*1.4)
   }
 }
 if(festival){
   // Independent placings for both banks. No trunks on the road or on the ramp.
   const grove=random(1965)
   for(const sign of [-1,1]){
     for(let s=1710;s<=2136;s+=9+Math.floor(grove()*9)){
       const h=.73+.62*grove(),x=sign*(14+grove()*6)
       put(grove()<.35?'Maple':'Ginkgo',s,x,-.14,h,h*(.8+grove()*.64),h,6*grove(),-1,'#fff9ed')
       if(grove()>.55)put('Macaque',s+4,sign*(9.5+grove()*1.7),-.035,.77,.77,.77,-sign*.42,-1,'#fff8df')
       const scale=1.2+grove()*1.77
       put(grove()<.76?'Ginkgo':'Maple',s+7,sign*(32+grove()*18),-1,scale,scale,scale,6*grove(),-1,'#dfdbcf')
     }
   }
 }
 // Open squares at the printing works.
 for(const [i,s] of [2350,2552,2890,3260,3614].entries()){
   for(const side of [-1,1]){
     put('Belfry',s,side*13,-.22,1.5,1.12+.17*i,1.5,-side*.38)
     for(const z of [-16,16]){
        put('Press',s+z,side*16,-.24,1.65,.92+.09*i,1.5,-side*1.12)
        put('Foldline',s+z,side*16,.52,1,1,1,1.57)
     }
     put('Truss',s,side*14,-.33,1.42,1,1,1.57)
     motor(s-5,side*13,7.4,true)
   }
   if(i%2)put('Truss',s,0,-.18,1.87,1.75,1.4)
   // The open printing squares gain paired campaniles, taller toward the
   // archive. Use the original instancing and warm paper stock.
   if(tunnel)for(const side of [-1,1]){
     const h=1.7+i*.21
     put('Abbey',s+6,side*30,-.33,1.77,h,1.52,-side*1.36,-1,'#edc596')
     put('Belfry',s+17,side*39,-.75,1.85,h+.48,1.82,-side*.38,-1,'#d6a775')
     for(const j of [-1,1])put('Lancet',s+j*24,side*21,-.2,1.21,h*.67,1.33,-side*1.45,-1,'#f8d6a9')
   }
 }
 for(const s of [1301,1389,1516,1599,2070,2205,2260,2311,2404,2496,2857,3174,3620,3731]){
   if(!tunnel||s<3700)put('Foldline',s,0,0,1,1,1)
   for(const side of [-1,1])put('Stylus',s,side*9.12,-.1,.52,1.22,.52,side>0?0:Math.PI)
 }
 for(const s of [1209,2166,2474,3172,3311,3664])put('Truss',s,0,-.27,1.18,1,1)
 for(const s of [1170,2140,2441,2955,3692])motor(s,s%3?-10.4:10.4,-.18,false)
 for(const s of [1606,1686,1830,2290,2448,2891,3221,3708]){
   const x=s%3?9.5:-9.5
   put('Block',s,x,5,.57,11,.67)
   motor(s-1,x,11.4,true)
 }
 if(!tunnel)put('Clockgate',gate,0,-.22,1,1,1,0,-1,'#ecb675')
 // Keep the full silhouette in the far tier. Cull only small cut details.
 const batches:Batch[]=[]
 const distant:{geo:T.BufferGeometry,items:Site[],material:T.Material}[]=[]
 for(const [key,items] of sites){
   const id=key.split('_')[0],drawing=id==='Ink'
   // Interleave both sidewalks in road order for early depth rejection.
   items.sort((a,b)=>a.s-b.s)
   const base=drawing?sheet.clone():kit[id]
   if(!base)throw Error('Missing module '+id)
   const attr=base.getAttribute('position')
   const detailed=(attr.count>1100||id==='Flute')&&id!=='Clockgate'
   for(const lod of detailed?[1,2]:[0]){
     const geo=lod===2?base.clone():base
     let casterCount=0
     if(lod>0){
       // Share one index buffer between colour and depth. Draw all triangles
       // nearby but only their larger surfaces in the shadow map.
       const a=new T.Vector3(),b=a.clone(),c=a.clone(),index=base.index!
       const shell:number[]=[],trim:number[]=[]
       for(let i=0;i<index.count;i+=3){
         const p=index.getX(i),q=index.getX(i+1),r=index.getX(i+2)
         a.fromBufferAttribute(attr,p);b.fromBufferAttribute(attr,q);c.fromBufferAttribute(attr,r)
         const area=b.sub(a).cross(c.sub(a)).lengthSq()
         if(area>.053)shell.push(p,q,r)
         else if(lod===1)trim.push(p,q,r)
       }
       casterCount=shell.length
       geo.setIndex(shell.concat(trim))
     }
     if(drawing)geo.setAttribute('tile',new T.InstancedBufferAttribute(new Float32Array(items.length*2),2))
     const isPaper=key.endsWith('paper')
     const material=lod===2?(isPaper?farPaper:farKraft):(isPaper?paper:kraft)
     if(multiDraw&&lod===2){
       if(geo.index!.count)distant.push({geo,items,material})
       continue
     }
     const mesh=new T.InstancedMesh(geo,drawing?pen:material,items.length)
     // Let the close detailed facades fill depth before the far blocks.
     if(!drawing)mesh.renderOrder=lod===2?1:id==='Flute'?-3:id==='Block'?-2:-1
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
     mesh.castShadow=!drawing&&(linked||lod!==2)
     mesh.receiveShadow=!drawing&&(linked||lod!==2)
     if(lod===1&&casterCount){
       mesh.onBeforeShadow=()=>geo.setDrawRange(0,casterCount)
       mesh.onAfterShadow=()=>geo.setDrawRange(0,Infinity)
     }
     mesh.name=key+'_'+lod;scene.add(mesh);batches.push({mesh,sites:items,lod})
   }
 }
 // Multi-draw is optional. Keep the instanced fallback when the driver lacks it.
 const distanceGroups:{mesh:T.BatchedMesh,stations:Site[]}[]=[]
 for(const material of [farPaper,farKraft]){
   const source=distant.filter(g=>g.material===material)
   if(!source.length)continue
   const mesh=new T.BatchedMesh(
     source.reduce((n,g)=>n+g.items.length,0),
     source.reduce((n,g)=>n+g.geo.attributes.position.count,0),
     source.reduce((n,g)=>n+g.geo.index!.count,0),material)
   const stations:Site[]=[]
   for(const {geo,items} of source){
     const part=mesh.addGeometry(geo)
     for(const item of items){
       const id=mesh.addInstance(part)
       mesh.setMatrixAt(id,item.matrix);mesh.setColorAt(id,item.color)
       stations[id]=item
     }
     geo.dispose()
   }
   mesh.name='Distant '+material.customProgramCacheKey()
   mesh.sortObjects=false;mesh.renderOrder=1
   mesh.castShadow=mesh.receiveShadow=linked
   mesh.frustumCulled=false // BatchedMesh culls individual instances internally.
   distanceGroups.push({mesh,stations});scene.add(mesh)
 }
 let cell=-1,reverse=false
 const neutral=new T.Color('#faf9f5'),dust=new T.Color('#e2bc8a'),night=new T.Color('#201e23')
 function update(d:number,time:number,p:T.Vector3,arrival=false,glance=false,_reduced=limitedMotion){
   const now=Math.floor(d/6)
   if(now!==cell||reverse!==glance){
     reverse=glance
     cell=now
     const stop=(linked?240:208)+smooth(1350,3200,d)*90
     for(const {mesh,stations} of distanceGroups){
       let any=false
       for(let j=0;j<stations.length;j++){
         const dist=stations[j].s-now*6
         const show=(glance||dist>=-25)&&Math.abs(dist)>stations[j].near&&Math.abs(dist)<=stop
         mesh.setVisibleAt(j,show)
         any||=show
       }
       mesh.visible=any
     }
     for(const {mesh,sites,lod} of batches){
       let n=0
       for(const site of sites){
         const dist=site.s-now*6
         // Preserve the shadow volume. Restore the full window for any glance.
         if(!glance&&dist< -25)continue
         const range=Math.abs(dist)
         if(dist>stop)break
         if(range>stop||lod===1&&range>site.near||lod===2&&range<=site.near)continue
         mesh.setMatrixAt(n,site.matrix);mesh.setColorAt(n,site.color)
         if(site.tile>=0)mesh.geometry.attributes.tile.setXY(n,site.tile%4,3-Math.floor(site.tile/4))
         n++
       }
       mesh.visible=!!n;mesh.count=n
       if(n){
         // Only the populated prefix changes as the six-metre cell advances.
         for(const a of [mesh.instanceMatrix,mesh.instanceColor!]){
           a.clearUpdateRanges()
           a.addUpdateRange(0,n*a.itemSize)
           a.needsUpdate=true
         }
         if(mesh.geometry.attributes.tile)mesh.geometry.attributes.tile.needsUpdate=true
         mesh.computeBoundingSphere()
       }
     }
   }
   for(const {s,obj,rotor} of moving){
     obj.visible=Math.abs(s-d)<230
     if(rotor)obj.rotation.z=time*.65+s
     else obj.rotation.x=-1.51*(1-smooth(s-100,s-38,d))
   }
   const tint=smooth(1350,3200,d)
   fog.color.copy(neutral).lerp(dust,tint).lerp(night,1-smooth(arrival?0:82,arrival?65:99,d))
   fog.near=15+tint*38;fog.far=(arrival?168:60)+smooth(75,126,d)*(arrival?30:138)+tint*88
   floor.window(d,glance,linked?gate:undefined)
   floor.mesh.visible=d>74||arrival
   bursts(d,time)
   strokesMesh.visible=d>287&&d<1370
   light(pass.rows[Math.min(3900,Math.round(d+(linked?96:20)))].p,d)
   hole(arrival?100:d,time)
   tunnel?.(d)
   return actors.update(d,time,p)
 }
 return {update,step:actors.step,observations:actors.observations,parts:Object.keys(kit),dispose(){
   actors.dispose()
   const geometries=new Set<T.BufferGeometry>(Object.values(kit)),materials=new Set<T.Material>([pen,paper,kraft])
   scene.traverse(o=>{
     if(o instanceof T.InstancedMesh||o instanceof T.BatchedMesh)o.dispose()
     if(o instanceof T.Mesh||o instanceof T.LineSegments){
       geometries.add(o.geometry)
       for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)
     }
     if(o instanceof T.DirectionalLight)o.shadow.dispose()
   })
   for(const m of materials){for(const t of Object.values(m))if(t instanceof T.Texture)t.dispose();m.dispose()}
   for(const g of geometries)g.dispose()
   scene.environment?.dispose();scene.clear()
 }}
}
