import {marbleStatue,mineralScan} from './stonework.js'
import {cloudbank} from './cloudbank.js'
import {temples} from './asgard.js'
import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { asset } from './assets.js'
import { frame } from './route.js'
import {loadTemple} from './temple.js'
import { thresholds } from './threshold.js'

export async function loadFigure() {
  const [{scene:figure},light,vein]=await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(asset('figure.glb')),
    fetch(asset('figure-light.bin')).then(r=>r.arrayBuffer()),
    mineralScan()
  ])
  figure.traverse(o=>{
    if(!o.isMesh)return
    if(light.byteLength!==o.geometry.attributes.position.count*2)throw Error('Rebake figure_light.py')
    o.geometry.setAttribute('exposureBake',new T.BufferAttribute(new Uint8Array(light),2,true))
    marbleStatue(o.material,vein,false)
  })
  return figure
}

async function sentinels(scene,model) {
  const figure=await model
  const groups=[]
  figure.traverse(o=>{
    if(o.isMesh)o.castShadow=o.receiveShadow=true
  })
  for(const s of [45,295,744,935,1494,2244,2675,2994]){
    const group=new T.Group()
    for(const side of [-1,1]){
      const p=frame(s,side*6.44)
      const obj=figure.clone()
      obj.scale.setScalar(1.41)
      obj.position.set(p.x,p.y+1.28+.952*1.41,p.z)
      obj.rotation.y=-p.h-side*.91
      group.add(obj)
    }
    scene.add(group)
    groups.push({s,group})
  }
  return s=>groups.forEach(o=>o.group.visible=o.s>s-35&&o.s<s+180)
}

async function sanctuaries(scene,baked) {
  const temple=await (baked??loadTemple())
  // Centre, cross-track distance, altitude, scale, portico yaw, district.
  // Viaduct extensions point away from the driveable road.
  const sites=temples.map(([s,x,y,scale,yaw,kind])=>{
    const p=frame(s,x), group=new T.Group()
    if(kind===0)group.add(temple.clone())
    else {
      const district=temple.getObjectByName(kind===1?'Sanctuary':'Satellite').clone()
      if(kind===2)district.position.x=-120
      group.add(district)
    }
    group.position.set(p.x,p.y+y,p.z)
    group.rotation.y=yaw-p.h
    group.scale.setScalar(scale)
    scene.add(group)
    return {s,group}
  })
  return s=>sites.forEach(o=>o.group.visible=o.s-s<575&&o.s-s>-205)
}

export async function buildLandmarks(scene,tex,figure,baked) {
  const [statues,gates,temples]=await Promise.all([sentinels(scene,figure),thresholds(scene,tex,!!baked),sanctuaries(scene,baked)])
  const fog=cloudbank(scene)
  return (s,t)=>{
    statues(s)
    temples(s)
    fog(t)
    return gates(s,t)
  }
}
