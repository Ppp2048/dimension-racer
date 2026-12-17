import {dressStone,mineralScan} from './stonework.js'
import {buildWards} from './wards.js'
import {citadels} from './asgard.js'
import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {asset} from './assets.js'
import {frame} from './route.js'

export async function loadCitadel(scene,textures,figure){
  const [{scene:kit},{scene:blocks},statue,scan]=await Promise.all([
    ...['citadel.glb','wards.glb'].map(file=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(asset(file))),
    figure,mineralScan()
  ])
  const atlas={Ashlar:'citadel-masonry',Electrum:'citadel-brass',Frieze:'citadel-chased',Basalt:'temple-cliff',Turf:'citadel-lichen'}
  const materials=new Set()
  kit.traverse(obj=>{if(obj.isMesh)materials.add(obj.material)})
  await Promise.all([...materials].map(async mat=>{
    const name=mat.name.slice(8),prefix=atlas[name]
    if(!prefix){mat.emissive.setRGB(.43,.086,.78);return}
    const read=async normal=>{
      const tex=await new T.TextureLoader().loadAsync(asset(prefix+(normal?'-n':'')+'.webp'))
      tex.flipY=false
      tex.wrapS=tex.wrapT=T.RepeatWrapping
      tex.anisotropy=4
      if(!normal)tex.colorSpace=T.SRGBColorSpace
      return tex
    }
    mat.map=await read(false)
    if(name!=='Turf')mat.normalMap=await read(true)
  }))
  const shared=new Map([...materials].map(m=>[m.name,m]))
  const fire=new T.MeshStandardMaterial({color:0xffc88a,emissive:new T.Color(4.8,1.68,.31)})
  const dressed=new Map()
  function finish(mesh,zone){
    const name=mesh.material.name
    if(!/Ashlar|Frieze|Electrum/.test(name))return
    mesh.updateMatrix()
    const key=name+zone+mesh.matrix.elements.join()
    if(!dressed.has(key)){
      mesh.material=shared.get(name).clone()
      dressStone(mesh.material,scan,zone,mesh.matrix.clone())
      dressed.set(key,mesh.material)
    }
    mesh.material=dressed.get(key)
  }
  kit.traverse(o=>{if(o.isMesh)finish(o,'citadel')})
  blocks.traverse(o=>{
    if(!o.isMesh)return
    if(o.material.name.endsWith('Aether')){o.material=fire;return}
    const key=o.parent.name
    finish(o,key.includes('Skywalk')?'bridge':key.includes('Altar')?'altar':'falls')
  })
  const wards=buildWards(scene,kit,blocks,statue,scan)
  const sites=citadels.map(([s,x,y,size,kind])=>{
    const lod=new T.LOD()
    for(const far of [false,true]){
      const unit=new T.Group()
      for(const label of ['Keel','Podium',...(kind===2?['Breach']:['Lancet','Causeway']),...(kind===0?['Meridian']:[])]){
        const part=kit.getObjectByName(label+(far?'Far':'')).clone()
        unit.add(part)
        if(label==='Causeway'){
          const opposite=part.clone()
          opposite.rotation.y=Math.PI
          unit.add(opposite)
        }
      }
      lod.addLevel(unit,far?179*size:0,.08)
    }
    const p=frame(s,x)
    lod.position.set(p.x,p.y+y,p.z)
    lod.rotation.y=-p.h-Math.sign(x)*.31
    lod.scale.setScalar(size)
    scene.add(lod)
    return {s,lod}
  })
  return (s,t)=>{
    wards(s,t)
    sites.forEach(o=>o.lod.visible=o.s-s<535&&o.s-s>-130)
  }
}
