import * as T from 'three'
import type {GLTF} from 'three/addons/loaders/GLTFLoader.js'
import type {Drive} from '../jolt-vehicle-integration/drive'
import type {Pass} from '../strada-adoption/playable/pass/route'
import {Library,release} from './library'
import {structure,signBoards} from './finishes'
import {cursor,sites,trees,windows} from './layout'
import {building,cut,distant,engineer,foot,horizon,mineral,pavement} from './scenery'
export {bindRegion} from './layout'
let inspect=()=>({} as object)
export const stats=()=>inspect()

function each(root:T.Object3D,fn:(m:T.Mesh)=>void){
  root.traverse(o=>{if(o instanceof T.Mesh)fn(o)})
}
const common=['Passo','Pietra','Falesia','Argine','Stradali','Sottobosco','Ivy','Lago','Segnali']
export function landscape(scene:T.Scene,pass:Pass,grain:T.Texture,renderer:T.WebGLRenderer){
  const lib=new Library(renderer),loaded=new Map<string,GLTF>()
  const chunks=new Map<number,{root:T.Group,lod:number}>()
  const decor=new T.Group()
  scene.add(decor)
  const sun=new T.DirectionalLight(0xffedcb,2.83),skyFill=new T.HemisphereLight(0xfffaff,0xaba394,1.52)
  Object.assign(sun.shadow.camera,{left:-51,right:51,top:51,bottom:-51,near:1,far:280})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024);sun.castShadow=true
  sun.shadow.normalBias=.071;sun.shadow.bias=-.00017
  decor.add(sun,skyFill,sun.target)
  scene.fog=new T.FogExp2(0xc3dae3,.0018)
  let sky:T.Mesh,far:T.Mesh[],stone:T.Texture,bark:T.Texture,clock=0
  let mixer:T.AnimationMixer|undefined
  let builds=0,released=0,failed='',station=0,retired=false
  const pending=new Map<string,Promise<void>>(),textures:T.Texture[]=[]
  const specials:Record<string,[number,number]>={Villages:[0,930],Viaducts:[0,1230],Tunnels:[690,1900],Osservatorio:[1250,2430]}
  const region=new T.Group()
  decor.add(region)
  function deactivate(id:string){
    const g=loaded.get(id)
    if(!g)return
    if(id==='Osservatorio'){mixer?.stopAllAction();mixer=undefined}
    g.scene.removeFromParent()
    loaded.delete(id);lib.drop(id)
  }
  function acquire(id:string){
    if(loaded.has(id))return
    if(!pending.has(id)){
      const detail=id==='Tunnels'||id==='Viaducts'?lib.texture(id+'.ktx2'):undefined
      const task=Promise.all([lib.get(id),detail]).then(([g,atlas])=>{
        if(retired){atlas?.dispose();return}
        loaded.set(id,g)
        const root=g.scene
        if(id==='Segnali')signBoards(root)
        if(atlas)root.userData.atlas=atlas
        each(root,m=>{
          m.userData.shared=true
          m.receiveShadow=true
          if(id==='Villages'){
            Object.assign(m.material,{defines:{USE_UV1:1}})
            building(m.material as T.MeshStandardMaterial)
          }
          if(atlas){
            structure(m.material as T.MeshStandardMaterial,atlas,id==='Tunnels')
            engineer(m,pass,id==='Tunnels')
          }
        })
        if(id==='Viaducts'||id==='Tunnels')region.add(root)
        if(id==='Lago'){
          root.position.set(990,0,-3340);root.rotation.y=Math.PI;root.scale.set(.55,.72,.9);region.add(root)
        }
        if(id==='Osservatorio'){
          const s=sites(pass,18).find(s=>s.kit===id)!
          root.position.copy(foot(pass,s.s,s.x));root.position.y=pass.rows[s.s].p.y+1.5
          root.rotation.y=s.yaw-pass.rows[s.s].a
          mixer=new T.AnimationMixer(root)
          for(const clip of g.animations)mixer.clipAction(clip).play()
          region.add(root)
        }
      }).catch(e=>{failed=String(e);throw e}).finally(()=>pending.delete(id))
      pending.set(id,task)
    }
    return pending.get(id)
  }

  function place(i:number,lod:number){
    const group=new T.Group()
    group.name='Valdora '+i
    cut(pass,i*100,group,stone)
    const batches=new Map<T.Mesh,T.Matrix4[]>()
    for(const site of sites(pass,i)){
      const {kit,id,s,x,scale,yaw,rise}=site
      if(kit==='Osservatorio')continue
      if(lod>0&&['Sottobosco','Argine','Pietra','Stradali','Ivy'].includes(kit))continue
      if(lod===2&&kit==='Falesia'&&s%24)continue
      const root=loaded.get(kit)?.scene
      if(!root)throw Error('Missing module '+kit)
      let obj:T.Object3D|undefined
      if(id==='*')obj=root
      else if(kit==='Passo'&&(lod>0||Math.abs(x)>18||s%8>=4))obj=far[trees.indexOf(id)]
      else obj=root.getObjectByName(kit==='Villages'&&lod===2?id+'far':id)??root.getObjectByName(id)
      if(!obj)throw Error('Missing mesh '+kit+'/'+id)
      const p=foot(pass,s,x);p.y+=rise
      const matrix=new T.Matrix4().makeRotationY(yaw-pass.rows[Math.floor(s)].a)
      matrix.scale(new T.Vector3(scale,scale,scale)).setPosition(p)
      each(obj,m=>{
        if(!batches.has(m))batches.set(m,[])
        batches.get(m)!.push(matrix)
      })
    }
    for(const [orig,poses] of batches){
      const mesh=new T.InstancedMesh(orig.geometry,orig.material,poses.length)
      mesh.userData.shared=true
      mesh.castShadow=lod===0;mesh.receiveShadow=lod===0
      poses.forEach((m,i)=>{
        mesh.setMatrixAt(i,m)
        if(orig.morphTargetInfluences)mesh.setMorphAt(i,orig)
      })
      group.add(mesh)
    }
    chunks.set(i,{root:group,lod});decor.add(group);builds++
  }
  function unload(i:number){
    const g=chunks.get(i)
    if(!g)return
    release(g.root);chunks.delete(i);released++
  }
  function stream(s:number){
    const wanted=windows(s)
    for(const i of chunks.keys())if(!wanted.includes(i))unload(i)
    for(const [id,[a,b]] of Object.entries(specials)){
      if(s>=a&&s<=b)acquire(id)
      else if(s<a-50||s>b+50)deactivate(id)
    }
    for(const i of wanted){
      const d=Math.abs(i*100+50-s)
      const lod=d<82?0:d<212?1:2
      if(chunks.get(i)?.lod===lod)continue
      if(i<5&&!loaded.has('Villages'))continue
      unload(i);place(i,lod)
    }
  }

  async function init(){
    for(const id of [...common,'Villages','Viaducts'])acquire(id)
    const maps=['aretes.webp','treeline.webp','chip.ktx2','schist.ktx2','bark.ktx2']
    const [range,line,chip,schist,wood]=await Promise.all(maps.map(f=>lib.texture(f)))
    textures.push(range,line,chip,schist,wood)
    await Promise.all(pending.values())
    if(failed)throw Error(failed)
    stone=schist;bark=wood
    sky=horizon(scene,range,grain);decor.add(sky)
    const floor=new T.Scene()
    pavement(floor,pass,chip);decor.add(...floor.children.slice())
    far=distant(line)
    for(const k of ['Falesia','Pietra','Ivy'])each(loaded.get(k)!.scene,m=>mineral(m.material as T.Material,stone))
    each(loaded.get('Passo')!.scene,m=>{
      const mat=m.material as T.MeshStandardMaterial
      if(mat.name==='Crown'){
        mat.alphaTest=.31;mat.roughness=.84;mat.color.setRGB(.8,.96,.78)
      }else{mat.bumpMap=bark;mat.bumpScale=.064}
    })
    stream(13)
  }

  inspect=()=>({station,builds,released,chunks:[...chunks.keys()],kits:[...loaded.keys()],failed,
    pending:pending.size,peak:lib.queue.peak,retired,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures})
  return {
    ready:init(),
    update(cam:T.Camera,p:T.Vector3,d:Drive,seconds:number){
      station=cursor(d)
      stream(station)
      sky.position.copy(cam.position)
      sun.position.copy(p).add(new T.Vector3(68,91,-43));sun.target.position.copy(p)
      const bore=station>1210&&station<1380
      skyFill.intensity=bore?.86:1.52;sun.intensity=bore?.27:2.83
      clock+=seconds
      if(mixer)mixer.setTime(clock)
    },
    dispose(){
      if(retired)return
      retired=true
      for(const i of chunks.keys())unload(i)
      mixer?.stopAllAction();mixer=undefined
      region.clear();lib.dispose();loaded.clear()
      release(decor)
      far?.forEach(m=>release(m))
      textures.forEach(t=>t.dispose())
      sun.shadow.dispose()
    }
  }
}
