import * as T from 'three'
import {random,point,type Pass} from '../strada-adoption/playable/pass/route'

// One linear, mipmapped height field. Individual grains disappear below pixel scale.
export function abrasive(){
 const dice=random(2048),n=512,bits=new Uint8Array(n*n*4)
 for(let i=0;i<bits.length;i+=4){
   const grain=36+219*dice()**1.9
   bits.set([grain,grain,grain,255],i)
 }
 const map=new T.DataTexture(bits,n,n)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(.35,.35);map.needsUpdate=true
 return map
}

// Raised trails laid on the curved sheet. Shiny bead at the leading edge and
// separate dull bristle streaks. Vertices are never part of Jolt's collision mesh.
export function impasto(scene:T.Scene,pass:Pass){
 const dice=random(712)
 const materials=[0x27221f,0x625344,0xede6cc,0x9b693d].map((color,i)=>
   new T.MeshStandardMaterial({color,roughness:[.24,.38,.33,.48][i],side:T.DoubleSide}))
 const brushes=materials.map(()=>({vertices:[] as number[],indices:[] as number[]}))
 for(let n=0;n<15;n++){
   const start=784+n*19,side=n%2?1:-1,reach=2.4+dice()*4
   const id=n<9?n%2:n%4
   for(let bristle=0;bristle<16;bristle++){
     const {vertices:v,indices}=brushes[bristle===14?2:id]
     const slide=bristle===0?0:dice()*2.23-1
     const end=bristle?15+Math.floor(dice()*14):22
     for(let j=0;j<=end;j++){
       const k=v.length/3,fade=Math.sin(j/end*Math.PI)
       for(let l=-1;l<=1;l++){
         const x=side*(6.1-reach*Math.sin(j*.126)+slide+fade*l*(bristle?.018:.86+dice()*.16))
         const p=point(pass.rows[start+j],x,(bristle?.019:.008)+fade*(l===0?.031:.009))
         v.push(p.x,p.y,p.z)
       }
       if(j)indices.push(k-3,k-2,k,k-2,k+1,k,k-2,k-1,k+1,k-1,k+2,k+1)
     }
   }
   const {vertices:v,indices}=brushes[id]
   for(let drop=0;drop<57;drop++){
     const center=point(pass.rows[start+Math.floor(dice()*23)],side*(dice()*5.26),.009)
     const r=.028+.197*dice()**4,k=v.length/3
     v.push(center.x,center.y+.018,center.z)
     for(let j=0;j<=8;j++){
       v.push(center.x+r*Math.cos(j*.7854),center.y,center.z+1.5*r*Math.sin(j*.7854))
       if(j)indices.push(k,k+j,k+j+1)
     }
   }
 }
 brushes.forEach(({vertices,indices},i)=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setIndex(indices);g.computeVertexNormals()
   const mesh=new T.Mesh(g,materials[i])
   materials[i].onBeforeCompile=s=>{
     s.vertexShader='varying vec2 stroke;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstroke=position.xz;')
     s.fragmentShader='varying vec2 stroke;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float streak=sin(stroke.x*120.+6.*sin(.79*stroke.y));
       float split=abs(sin(dot(stroke,vec2(9.,3.))+sin(21.*stroke.x)+.28*streak));
       float sharp=1.-smoothstep(.003,.025,fwidth(stroke.x));
       if(sharp>.45&&split<.054&&streak>.15) discard;
       diffuseColor.rgb*=1.+sharp*(streak*.19+.34*(1.-smoothstep(.05,.14,split)));`)
   }
   mesh.receiveShadow=true;scene.add(mesh)
 })
}
