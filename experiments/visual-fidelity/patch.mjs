// Explicit adaptation points for the pinned MIT files. Fail on unexpected source changes.
export function edit(text,from,to){
 const changed=text.replace(from,to)
 if(changed===text)throw Error('Missing hook '+from)
 return changed
}
export function adapt(id,s){
 const sub=(a,b)=>{s=edit(s,a,b)}
 if(id==='route'){
   sub('LENGTH=24000','LENGTH=3900')
   sub(/export const sections=[\s\S]*?export const ranges=/,`export const sections=[{name:'Valdora',start:0}]
export const finishName='Riva Alta'
export const bridges=[[520,760]],tunnels=[[1210,1380]]
export const towns=[[176,428],[3060,3260]]
export const creeks=[[815,1130]]
export const forests=[[90,166],[780,1190],[1390,1770],[1920,2630],[2720,2980],[3330,3620]]
export const ranges=`)
   sub(/const elevation=[\s\S]*?\nbuildPath\(\)/,`import {rows} from './chart.js'
for(let i=0;i<size;i++){
 const d=i-pad,at=clamp(d,0,LENGTH),extra=d-at
 const [x,y,z,a,g,k,b]=rows[at]
 X[i]=x+extra*Math.sin(a);Z[i]=z-extra*Math.cos(a);Y[i]=y
 A[i]=a;K[i]=k;S[i]=g;B[i]=b
}`)
 }
 if(['route','creek','road','scatter'].includes(id))s=s.replaceAll('3686','778').replaceAll('3688','780').replaceAll('5296','1166')
 if(id==='light')sub('smooth(12500,23500,d)','smooth(250,3650,d)')
 if(id==='climate')sub('if(mode===0){','if(mode===0){\n    d*=6')
 if(id==='falls-site')sub('FALL=4114','FALL=949')
 if(id==='scatter'){
   sub(/const plaza=.+/,'const plaza=(d,l)=>l<0&&d>1755&&d<1880&&l> -48')
   sub('index*359+7878','index*359+7878+2048')
 }
 if(id==='road'){
   sub('start,end,2,(d,l)=>roadPoint','start,end,1,(d,l)=>roadPoint')
   sub('d<=end;d+=2','d<=end;d++')
 }
 if(id==='bridges'){
   s="import {fitBridge} from './fit.mjs'\n"+s
   sub('uniform sampler2D crossings, chip;', 'uniform sampler2D crossings, chip, districtPlate;')
   sub('if(kind<20.)enamel=pow(enamel,vec3(1.43));','if(kind<20.)enamel=texture2D(districtPlate,uv0).rgb;')
   sub('const mesh=new T.Mesh(geo,material)','fitBridge(geo,center)\n    const mesh=new T.Mesh(geo,material)')
   sub('row.arcAt(max.z+center.z)','row.arcAt(geo.boundingBox.max.z+center.z)')
   sub('row.arcAt(min.z+center.z)','row.arcAt(geo.boundingBox.min.z+center.z)')
 }
 if(id==='tunnels'){
   sub('t=raw[j+1]/1024','t=raw[j+1]/1024*170/176')
   sub('uniform sampler2D gallerie, chip;', 'uniform sampler2D gallerie, chip, districtPlate;')
   sub('if(kind<=21.)paint=pow(paint,vec3(1.328));','if(kind<=21.)paint=texture2D(districtPlate,uv0).rgb;')
 }
 if(id==='sign-layout')sub('i=>15+i','i=>10+i')
 if(id==='sign-sites')sub('i<=6;i++)townBoard','i<=1;i++)townBoard')
 if(id==='crinale'){
   sub('sidePoint,LENGTH,clamp','sidePoint,LENGTH,clamp,terrainHeight')
   sub('elev[k]/32','terrainHeight(d,x)')
   sub(/  const res=await binary\('\.\/models\/crinale.bin'\)[\s\S]*?\n}/,'  return new Crinale(u,new Int16Array(total))\n}')
 }
 if(id==='osservatorio'){
   s="import {roadPoint,heading} from './route.js'\n"+s
   sub('root.position.set(site.east,site.elevation,-site.north)','roadPoint(1848,-25,1.3,root.position)')
   sub('root.rotation.y=site.azimuth','root.rotation.y=-heading(1848)')
   sub('d>=17720&&d<18720','d>=1100&&d<2400')
 }
 if(id==='villages'){
   sub('2245,3359','292,3180')
   sub('d:3361','d:3161')
   sub('tile=mod(info.a,64.);','tile=mod(info.a,64.); if((tile>=24.&&tile<=41.)||tile==44.||tile==45.||tile==56.)tile=4.;')
 }
 if(id==='warmup'){
   sub(/import \{impactPrograms\}.+\n/,'')
   sub(/  if\(g.crashes\)\{[\s\S]*?\n  \}/,'')
 }
 if(id==='landscape'){
   s="import {chunkId} from './chart.js'\n"+s
   sub('kind,index,data}}','kind,index,data,owner}}')
   sub('if(this.contains(kind,index)','if(owner===chunkId(index)&&this.contains(kind,index)')
   sub('postMessage(job)','postMessage({...job,owner:chunkId(job.index)})')
   sub('if(!map.has(index)){','if(!map.has(index)){\n      this.misses=(this.misses||0)+1')
 }
 if(id==='scatter-worker'){
   sub('data:{kind,index}','data:{kind,index,owner}')
   sub(/postMessage\(\{kind,index,data\}/g,'postMessage({kind,index,data,owner}')
 }
 return s
}
