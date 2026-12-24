import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

import {retire} from '../series/swap.js'
import {vehicleRig} from '../series/renderer.js'
const keys=['nocturne', 'fastback', 'carbon', 'zonda', 'aventador', 'amg', 'hybrid', 'daytona']
export async function equip(game,key){
  const index=keys.indexOf(key)
  if(index<0)return
  const {scene:root}=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+key+'.glb')
  const peer=async id=>{
    if(!keys.includes(id))throw Error('Unknown car')
    const {scene}=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+id+'.glb')
    scene.traverse(o=>{o.layers.set(2);if(o.isMesh)o.material.envMap=env})
    return {root:scene,...vehicleRig(scene,id,'alpine',peer)}
  }
  const rig=vehicleRig(root,key,'alpine',peer)

  let last=performance.now()
  const chassis=root.getObjectByName('Chassis'),cabin=root.getObjectByName('Cockpit')
  const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(game.r)
  const env=pmrem.fromScene(room,.04).texture
  room.dispose()
  pmrem.dispose()
  const materials=new Set()
  let tail,head
  root.traverse(o=>{
    o.layers.set(2)
    if(!o.isMesh||materials.has(o.material))return
    const m=o.material
    materials.add(m)
    if(m.name==='Tail')tail=m
    if(m.name==='Head')head=m
    m.envMap=env
    if(m.map)m.map.anisotropy=4
    if(m.name==='Pearl'||m.name==='Glass'){
      m.onBeforeCompile=shader=>{
        shader.uniforms.skyProbe=game.u.probe
        shader.fragmentShader='uniform samplerCube skyProbe;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float edge=1.-saturate(dot(normal,normalize(vViewPosition)));
          outgoingLight+=textureLod(skyProbe,ray,1.).rgb*(.065+.46*edge*edge);
          #include <opaque_fragment>`)
      }
    }
  })
  // A stock setup change exits the special edition. Never alter the traffic pool.
  const car=game.car
  car.series?.dispose()
  car.series={key,index:index+3,dispose(){retire(root);env.dispose()}}
  document.body.dataset.vehicle=key
  car.traverse(o=>{if(o.isMesh)o.layers.disableAll()})
  car.add(root)
  let wear=0
  game.seriesPose=s=>{
    if(wear&&!s.bodyWear)rig.damage.repair()
    wear=s.bodyWear
    if(wear)rig.damage.contact(s.contact)
    if(game.car!==car)return
    car.shell.visible=false
    for(const part of [chassis,cabin]){
      part.rotation.copy(car.shell.rotation)
      part.position.y=car.shell.position.y
    }
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    rig.update(game.seriesSpeed||0,-car.rims[2].rotation.y/.33,car.params.brake.value>.1,dt,car.rims)
    const light=car.params.lamps.value
    const shade=1.17-.82*Math.min(1,light)
    for(const m of materials)m.envMapIntensity=shade
    tail.emissiveIntensity=1.3+5*car.params.brake.value
    head.emissiveIntensity=.7+light*2
  }
}

// The top-level Alpine host remains alive while the five nested stages run.
// Replacing it releases the old renderers and prevents unbounded nesting.
addEventListener('message',event=>{
  const id=event.data?.vehicle
  if(event.origin!==new URL(import.meta.env.VITE_WILDS_URL||'http://127.0.0.1:5250',location.href).origin||event.data?.type!=='dimension:circuit'||!keys.includes(id))return
  const url=new URL(location.href)
  url.searchParams.set('vehicle',id)
  location.replace(url)
})
