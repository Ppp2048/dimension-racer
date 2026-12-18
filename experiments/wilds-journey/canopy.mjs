import * as T from 'three'
import {CHUNK} from './work/env/route.js'
import {STRIDE} from './work/env/scatter.js'

// A single stable silhouette per tree, including the actual distant species.
// Independent of the visible tree LOD, car position, wind, lens and pass count.
// Coordinates in the fourth row are the growth atlas tile and route metadata.
export function canopyCasters(nature,u){
 const mat=new T.ShaderMaterial({
   uniforms:{treeline:u.treeline,sun:u.sun},side:T.DoubleSide,colorWrite:false,
   vertexShader:`
     uniform vec3 sun;
     varying vec2 atlas;
     void main(){
       vec3 base=instanceMatrix[3].xyz;
       float tile=instanceMatrix[1].w;
       vec2 right=normalize(vec2(sun.z,-sun.x));
       vec2 grid=vec2(mod(tile,4.),4.-floor(tile*.25));
       atlas=(grid+uv*.987+.0065)*vec2(.25,.2);
       vec3 p=base;
       p.xz+=right*.87*position.x*instanceMatrix[0].x;
       p.y+=position.y*instanceMatrix[1].y-.84*instanceMatrix[2].z;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     uniform sampler2D treeline;
     varying vec2 atlas;
     void main(){
       // Dappled openings in the crown. UVs stay attached to each branch.
       float foliage=texture2D(treeline,atlas,-.3).a;
       float gap=sin(217.*atlas.x+93.*atlas.y)*cos(145.*atlas.y-102.*atlas.x);
       if(foliage<.54+.27*gap)discard;
       gl_FragColor=vec4(1.);
     }`
 })
 const mesh=new T.InstancedMesh(nature.sets[17].geometry,mat,6144)
 mesh.name='Permanent crown silhouettes'
 mesh.frustumCulled=false
 mesh.layers.set(11)
 mesh.count=0
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 let firstCell=NaN
 function sync(d){
   const cell=Math.floor(d/CHUNK)
   if(cell===firstCell)return
   firstCell=cell
   const m=mesh.instanceMatrix
   let n=0
   for(let i=cell-2;i<=cell+4;i++){
     const records=nature.silhouettes(nature.landscape.get('grove',i))
     for(let j=0;j<records.length;j+=STRIDE){
       if(n>=m.count)throw Error('Canopy shadow capacity')
       for(let k=0;k<16;k++)m.array[n*16+k]=records[j+k]
       n++
     }
   }
   mesh.count=n
   m.clearUpdateRanges()
   if(n)m.addUpdateRange(0,n*16)
   m.needsUpdate=true
 }
 return {mesh,sync}
}
