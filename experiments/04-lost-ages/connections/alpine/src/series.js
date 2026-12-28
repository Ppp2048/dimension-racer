import {nightPaint} from './story/storm-shaders.mjs'
import * as T from 'three'
import {common} from './light.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

import {retire} from '../series/swap.js'
import {vehicleRig} from '../series/renderer.js'
import {lay,straights} from '../series/strips.js'
import {bends,driftZones,hide,hideaways} from '../series/trials.js'
import {LENGTH,curve,roadPoint} from './route.js'
// No boost strips in the storm.
const mark=['#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=.04;']
const story=typeof location!=='undefined'&&new URLSearchParams(location.search).has('story')
let painted=false
const keys=['nocturne', 'fastback', 'carbon', 'zonda', 'aventador', 'amg', 'hybrid', 'daytona']
// Light the hidden boards with this world's own sun, shade, damp and haze.
function coat(u,map,color){
  if(map)map.colorSpace=T.NoColorSpace
  return new T.ShaderMaterial({
    uniforms:{...u,paint:{value:map},tone:{value:new T.Color(color).convertLinearToSRGB()}},side:T.DoubleSide,
    vertexShader:'varying vec3 at,facing;varying vec2 st;void main(){st=uv;vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;facing=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:common+`
      uniform sampler2D paint;uniform vec3 tone;varying vec3 at,facing;varying vec2 st;
      void main(){
        vec3 n=normalize(facing)*(gl_FrontFacing?1.:-1.),v=normalize(cameraPosition-at);
        vec3 c=tone${map?'*texture2D(paint,st).rgb':''};
        float direct=max(0.,dot(n,sun))*surfaceLight(at,n);
        vec3 lit=c*(ambientLight(n,at)*1.12+keyLight*direct);
        float rim=1.-max(0.,dot(n,v));
        lit+=fogTint(reflect(-v,n))*(.035+.22*rim*rim*rim);
        gl_FragColor=vec4(aerial(lit,at),1.);
      }`
  })
}

export async function equip(game,key){
  // This world was built around its own 911. The Porsche keeps that body and cabin,
  // and its model from the other worlds rides along unseen for boost and other players.
  const index=keys.indexOf(key),own=key==='porsche'
  if(index<0&&!own)return
  const {scene:root}=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+key+'.glb')
  const peer=async id=>{
    if(!keys.includes(id)&&id!=='porsche')throw Error('Unknown car')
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
  const materials=new Set(),indoors=new Set()
  let tail,head
  root.traverse(o=>{
    o.layers.set(2)
    if(!o.isMesh||materials.has(o.material))return
    const m=o.material
    materials.add(m)
    for(let q=o;q&&q!==root;q=q.parent)if(q===cabin)indoors.add(m)
    if(m.name==='Tail')tail=m
    if(m.name==='Head')head=m
    m.envMap=env
    if(m.map)m.map.anisotropy=4
    // The story films the car from the roadside. Mark it as the player's, so the shutter keeps it sharp.
    if(story&&!m.transparent&&m.name!=='Pearl'&&m.name!=='Glass')m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace(...mark)}
    if(m.name==='Pearl'||m.name==='Glass'){
      m.onBeforeCompile=shader=>{
        shader.uniforms.skyProbe=story?game.u.calm??={value:game.u.probe.value}:game.u.probe
        shader.fragmentShader='uniform samplerCube skyProbe;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float edge=1.-saturate(dot(normal,normalize(vViewPosition)));
          outgoingLight+=textureLod(skyProbe,ray,1.).rgb*(.065+.46*edge*edge);
          #include <opaque_fragment>`)
        if(story){
          shader.uniforms.night=game.u.night;shader.uniforms.posts=game.u.posts
          for(const k of ['dawn','sun','keyLight','bounce'])shader.uniforms[k]=game.u[k]
          shader.fragmentShader=nightPaint+shader.fragmentShader.replace('#include <opaque_fragment>',`if(dawn>0.){
            // By day the lacquer mirrors the valley it is driving through.
            vec3 at=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,real=textureLod(skyProbe,ray,.4).rgb;
            outgoingLight+=dawn*real*real*(.10+.95*edge*edge*edge)*1.2+dayOn(at,inverseTransformDirection(normal,viewMatrix),diffuseColor.rgb,skyProbe);
          }
          if(night.x>0.){
            vec3 at=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
            outgoingLight+=textureLod(skyProbe,ray,.6).rgb*edge*edge*.45*night.x+nightOn(at,inverseTransformDirection(normal,viewMatrix),diffuseColor.rgb);
          }
          #include <opaque_fragment>`)
        }
        if(story&&!m.transparent)shader.fragmentShader=shader.fragmentShader.replace(...mark)
      }
    }
  })
  // A stock setup change exits the special edition. Never alter the traffic pool.
  const car=game.car
  car.series?.dispose()
  car.series={key,index:own?0:index+3,dispose(){retire(root);env.dispose()}}
  document.body.dataset.vehicle=key
  game.cockpit?.dress?.(key).catch(e=>console.warn(e))
  car.traverse(o=>{
    if(!o.isMesh)return
    o.userData.shown??=o.layers.mask
    o.layers.mask=own?o.userData.shown:0
  })
  car.shell.visible=own
  if(own)root.traverse(o=>{if(o.isMesh)o.visible=false})
  car.add(root)
  if(!painted){
    painted=true
    // Traffic shares this road. Keep the strips in the driver's own lane.
    const spots=straights(320,LENGTH-300,curve,{every:900}).filter(s=>!(story&&s>12900&&s<15100)).map(s=>({s,offset:1.95}))
    const onRoad=(s,l)=>roadPoint(s,l)
    lay(game.scene,onRoad,spots,{width:2.7,layer:2,tint:0x35c8ff})
    driftZones(game.scene,onRoad,bends(600,9000,curve,{run:200}),{half:3.9,layer:2})
    // Keep the boards on the driver's own side, clear of oncoming traffic.
    hide(game.scene,onRoad,hideaways(500,13000,curve,()=>3.5).map(b=>({...b,offset:3.5})),'alpine',{width:1.35,layer:2,coat:(map,color)=>coat(game.u,map,color)})
  }
  let wear=0
  game.seriesPose=s=>{
    if(wear&&!s.bodyWear)rig.damage.repair()
    wear=s.bodyWear
    if(wear)rig.damage.contact(s.contact)
    if(game.car!==car)return
    if(!own)car.shell.visible=false
    for(const part of [chassis,cabin])if(part){
      part.rotation.copy(car.shell.rotation)
      part.position.y=car.shell.position.y
    }
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    rig.update(game.seriesSpeed||0,-car.rims[2].rotation.y/.33,car.params.brake.value>.1,dt,car.rims)
    const light=car.params.lamps.value
    const shade=1.17-.82*Math.min(1,light)
    // By night there is no photographer's studio to mirror, and a cabin is a dark place.
    const night=story?game.u.night?.value.x||0:0,dawn=story?game.u.dawn?.value||0:0
    for(const m of materials)m.envMapIntensity=shade*(1-night*(indoors.has(m)?.90:.30))*(1-dawn*(indoors.has(m)?.93:.55))
    tail.emissiveIntensity=1.3+5*car.params.brake.value
    head.emissiveIntensity=.7+light*2
  }
}

// The top-level Alpine host remains alive while the five nested stages run.
// Replacing it releases the old renderers and prevents unbounded nesting.
addEventListener('message',event=>{
  const id=event.data?.vehicle
  if(event.origin!==new URL(import.meta.env.VITE_WILDS_URL||'http://127.0.0.1:5250',location.href).origin||event.data?.type!=='dimension:circuit'||!keys.includes(id)&&id!=='porsche')return
  const url=new URL(location.href)
  url.searchParams.set('vehicle',id)
  if(typeof event.data.metric==='boolean')url.searchParams.set('metric',event.data.metric?'1':'0')
  location.replace(url)
})
