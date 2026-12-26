import * as T from 'three'
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export class Queue {
  active=0
  peak=0
  waiting:(()=>void)[]=[]
  async job<R>(fn:()=>Promise<R>){
    if(this.active>=2)await new Promise<void>(ok=>this.waiting.push(ok))
    else this.active++
    this.peak=Math.max(this.peak,this.active)
    try{return await fn()}finally{
      const next=this.waiting.shift()
      if(next)next()
      else this.active--
    }
  }
}

export function release(root:T.Object3D,shared=false){
  const seen=new Set<T.Texture>()
  root.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    if(o instanceof T.InstancedMesh)o.dispose()
    if(!shared&&o.userData.shared)return
    o.geometry.dispose()
    for(const mat of ([] as T.Material[]).concat(o.material)){
      for(const tex of Object.values(mat))if(tex instanceof T.Texture&&!seen.has(tex)){
        seen.add(tex);tex.dispose()
        if(tex.image instanceof ImageBitmap)tex.image.close()
      }
      mat.dispose()
    }
  })
  root.removeFromParent()
}

export class Library {
  queue=new Queue()
  kits=new Map<string,Promise<GLTF>>()
  ktx:KTX2Loader
  loader:GLTFLoader
  disposed=false
  constructor(renderer:T.WebGLRenderer){
    this.ktx=new KTX2Loader().setWorkerLimit(2).setTranscoderPath('/basis/').detectSupport(renderer)
    this.loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(this.ktx)
  }
  get(id:string){
    if(!this.kits.has(id)){
      const promise=this.queue.job(async()=>{
        const g=await this.loader.loadAsync('/kits/'+id+'.glb')
        if(['Ivy','Stradali','Lago'].includes(id)){
          const list:T.BufferGeometry[]=[]
          let mat:T.Material|undefined
          g.scene.updateMatrixWorld()
          g.scene.traverse(o=>{
            if(o instanceof T.Mesh){
              const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
              for(const k of Object.keys(geo.attributes))if(!['position','normal','color'].includes(k))geo.deleteAttribute(k)
              list.push(geo.applyMatrix4(o.matrixWorld));mat=o.material
              o.geometry.dispose()
            }
          })
          const m=new T.Mesh(mergeGeometries(list),mat)
          list.forEach(geo=>geo.dispose())
          m.name=id
          g.scene.clear().add(m)
        }
        return g
      })
      this.kits.set(id,promise)
    }
    return this.kits.get(id)!
  }
  texture(file:string){
    return this.queue.job(async()=>{
      const tex=file.endsWith('ktx2')?await this.ktx.loadAsync('/kits/'+file):await new T.TextureLoader().loadAsync('/kits/'+file)
      if(!file.endsWith('ktx2'))tex.colorSpace=T.SRGBColorSpace
      tex.wrapS=tex.wrapT=T.RepeatWrapping
      tex.anisotropy=4
      return tex
    })
  }
  drop(name:string){
    const item=this.kits.get(name)
    this.kits.delete(name)
    item?.then(g=>{g.scene.userData.atlas?.dispose();release(g.scene,true)})
  }
  dispose(){
    this.disposed=true
    const pending=[...this.kits.values()]
    for(const k of this.kits.keys())this.drop(k)
    Promise.allSettled(pending).then(()=>this.ktx.dispose())
  }
}
