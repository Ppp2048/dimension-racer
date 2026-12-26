import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {frame} from '../02-celestial-divide/src/route.js'

// These bays follow the actual curvature. Their feet hang beyond both rails.
// Authored in Blender as four indexed meshes, packed by the Tour build.
export async function sunVault(group,slots,limited){
  const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(new URL('./SunVault-v1.glb',import.meta.url).href)
  const glass=new T.MeshStandardMaterial({color:0x79eeff,roughness:.19,metalness:.28,
    emissive:new T.Color(.25,1.54,3.24)})
  const mats={Ivory:slots.Porcelain,Gilding:slots.Electrum,Indigo:slots.Lapis,Aether:glass}
  const bays=[141,169,407,662,690,1034,1258,1289,1597,1894,1922,2150,2483,2511,2786]
  const rows=bays.map(s=>{
    const p=frame(s)
    const matrix=new T.Matrix4().makeRotationY(-p.h).setPosition(p.x,p.y,p.z)
    return {s,matrix}
  })
  const batches=scene.children.map(part=>{
    const material=mats[part.material.name]
    if(!material)throw Error('Unknown vault finish '+part.material.name)
    const batch=new T.InstancedMesh(part.geometry,material,rows.length)
    batch.name=part.name
    batch.receiveShadow=batch.castShadow=material!==glass
    group.add(batch)
    return batch
  })
  let last=-Infinity
  return (s,t)=>{
    if(!limited)glass.emissiveIntensity=.95+.12*Math.sin(t*1.34)
    const cell=Math.floor(s/12)*12
    if(last===cell)return
    last=cell
    for(const mesh of batches){
      mesh.count=0
      for(const row of rows)if(row.s>cell-54&&row.s<cell+452)
        mesh.setMatrixAt(mesh.count++,row.matrix)
      mesh.instanceMatrix.needsUpdate=true
      mesh.computeBoundingSphere()
    }
  }
}

// One static seeded vertex stream, anchored in the sky around the road.
// Range fading and a moving draw range avoid recycling motes across the lens.
export function stardust(group,limited){
  const geometry=new T.BufferGeometry(),count=12600
  let seed=2048
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const position=new Float32Array(count*3)
  for(let i=0;i<count;i++){
    const side=(random()<.5?1:-1)*(2.9+24*random()**2)
    const p=frame(i*.25-50,side)
    position.set([p.x,p.y+.6+random()**1.6*19,p.z],3*i)
  }
  geometry.setAttribute('position',new T.BufferAttribute(position,3))
  const clock={value:0}
  const motes=new T.Points(geometry,new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock;
      varying vec3 radiance;
      void main(){
        float k=position.x*8.38+position.z;
        vec3 p=position+vec3(sin(k+clock*.38),sin(k*.12+clock*.55)*.72,.24*cos(k+clock));
        vec4 v=modelViewMatrix*vec4(p,1.);
        float z=-v.z;
        float shine=.5+.5*sin(clock*1.81+k);
        float vis=smoothstep(2.,9.,z)*(1.-smoothstep(30.,84.,z));
        radiance=mix(vec3(.41,.85,1.6),vec3(2.,1.32,.46),step(.0,sin(k)))*(.14+.8*shine*shine)*vis;
        gl_PointSize=clamp(185./max(1.,z),2.,14.);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec3 radiance;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float d=dot(p,p);
        gl_FragColor=vec4(radiance*(.23*exp(-19.*d)+1.4*exp(-165.*d)),1.);
      }`
  }))
  motes.frustumCulled=false
  group.add(motes)
  return (s,t)=>{
    geometry.setDrawRange(Math.max(0,Math.floor((s+20)*4)),560)
    clock.value=limited?0:t
  }
}
