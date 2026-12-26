import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { asset } from './assets.js'

export async function surface(id){
  const [map,normalMap,roughnessMap]=await Promise.all(['color','normal','arm'].map(async slot=>{
    const tex=await new T.TextureLoader().loadAsync(asset('land-'+id+'-'+slot+'.webp'))
    tex.flipY=false
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    if(slot==='color')tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=6
    return tex
  }))
  return new T.MeshStandardMaterial({map,normalMap,roughnessMap,aoMap:roughnessMap,side:T.DoubleSide})
}

export async function geology(){
  const [{scene:kit},moss,cliff,ridge,cap]=await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(asset('landforms.glb')),
    ...['rock_moss_set_01','rock_face_02','mountainside','aerial_rocks_02'].map(surface)
  ])
  return {kit,moss,cliff,ridge,cap}
}
