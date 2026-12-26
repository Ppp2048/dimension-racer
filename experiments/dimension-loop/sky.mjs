import * as T from 'three'
import {stardust} from './sun-vault.mjs'
import {loadTextures} from '../02-celestial-divide/src/world.js'
import {frame} from '../02-celestial-divide/src/route.js'
import {geology,surface} from '../02-celestial-divide/src/geology.js'
import {loadCitadel} from '../02-celestial-divide/src/citadel.js'
import {escarpments} from '../02-celestial-divide/src/escarpments.js'
import {skyVolumes} from '../02-celestial-divide/src/firmament.js'
import {breathe} from './prepare-view.mjs'
import {duskProbe,polish} from './marble.mjs'
import {palace} from './palace.mjs'
import {arrival} from './bifrost.mjs'
import {atmosphere} from '../02-celestial-divide/src/sky.js'
import {buildLandmarks,loadFigure} from '../02-celestial-divide/src/landmarks.js'
import {layRoad} from '../02-celestial-divide/src/road.js'
import {conduit} from './conduit.mjs'

// The astronomical field has no parallax or weather changes in the Tour.
// Integrate the clouds once during warm-up. Filter the result across cube
// edges and retain the dome's late depth test behind the moving architecture.
function firmament(group,r){
  if(!r.extensions.has('EXT_color_buffer_float'))return skyVolumes(group,true)
  const stage=new T.Scene()
  skyVolumes(stage,true)(0,0)
  const dome=stage.children[0],source=dome.material
  const cube=new T.WebGLCubeRenderTarget(640,{
    format:T.RGBFormat,type:T.UnsignedInt101111Type,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  new T.CubeCamera(.1,10,cube).update(r,stage)
  dome.material=new T.ShaderMaterial({
    vertexShader:source.vertexShader,side:T.BackSide,depthWrite:false,
    uniforms:{skyField:{value:cube.texture}},
    fragmentShader:`varying vec3 ray;
      uniform samplerCube skyField;
      void main(){
        gl_FragColor=textureCube(skyField,normalize(ray));
        #include <colorspace_fragment>
      }`
  })
  source.uniforms.field.value.dispose()
  source.dispose()
  group.add(dome)
  return ()=>{}
}

export async function landscape(scene,r,camera,limited,car){
  r.toneMappingExposure=.91
  const sun=new T.DirectionalLight(0xffdbac,3.75),fill=new T.DirectionalLight(0xadcdff,.49)
  const lightDir=new T.Vector3(33,22,-41).normalize()
  sun.position.copy(lightDir).multiplyScalar(120)
  fill.position.set(5,3,6)
  // Camera-independent sun direction, cached across short stretches. The
  // moving car uses the contact shade and never leaves a stale silhouette.
  r.shadowMap.enabled=true
  r.shadowMap.type=T.PCFShadowMap
  r.shadowMap.autoUpdate=false
  sun.castShadow=true
  const resolution=2048,half=144
  sun.shadow.mapSize.set(resolution,resolution)
  sun.shadow.normalBias=.042
  sun.shadow.bias=-.00019
  sun.shadow.radius=1.03
  Object.assign(sun.shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:1,far:580})
  sun.shadow.camera.updateProjectionMatrix()
  const right=new T.Vector3().crossVectors(sun.up,lightDir).normalize()
  const up=new T.Vector3().crossVectors(lightDir,right)
  let anchor=-Infinity
  function shadows(s){
    const cell=Math.floor(s/16)*16
    if(cell===anchor)return
    anchor=cell
    const p=frame(Math.min(3000,cell+100))
    // Snap to the stationary sun's texel grid so the rail shadows don't
    // crawl sideways each time a new stretch of road enters the map.
    sun.target.position.set(p.x,p.y,p.z)
    for(const [axis,span] of [[right,2*half],[up,2*half]]){
      const v=axis.dot(sun.target.position),unit=span/resolution
      sun.target.position.addScaledVector(axis,Math.round(v/unit)*unit-v)
    }
    sun.position.copy(sun.target.position).addScaledVector(lightDir,290)
    r.shadowMap.needsUpdate=true
  }
  shadows(0)
  const divide=new T.Group()
  scene.add(sun,sun.target,fill,new T.HemisphereLight(0xbacbff,0x8877ab,.65),divide)
  scene.fog=new T.FogExp2(0x8881b4,.0023)
  const kit=palace(divide,limited)
  const figure=loadFigure(),scans=geology(),textures=await loadTextures(true)
  const [landmarks,cities,cliffs,marble]=await Promise.all([
    buildLandmarks(divide,textures,figure,kit.then(p=>p.kit)),loadCitadel(divide,textures,figure),
    escarpments(divide,scans),surface('marble_01')
  ])
  await breathe()
  const observatory=await kit
  observatory.advance(0,0)
  await breathe()
  const weather=firmament(divide,r),ash=stardust(divide,limited)
  landmarks(0,0);cities(0,0);cliffs(0)
  scene.environment=duskProbe()
  scene.environmentIntensity=.46
  await breathe()
  // Improve receding grout lines without extra material variants.
  textures.road.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
  const road=layRoad(divide,textures,scene,marble,true)
  atmosphere(scene)
  const [gate,dawn]=await Promise.all([conduit(scene,frame,limited),arrival(scene,limited)])
  const finish=polish(r,scene,camera)
  const draw=(s,a,time)=>{
    // Give distant coplanar trim more depth precision. Interior views
    // retain the original near plane so the dashboard is never sliced.
    const near=camera.position.distanceToSquared(car.position)>12?.47:.06
    if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
    const p={...frame(Math.min(s,3000)),s}
    observatory.advance(s,time)
    weather(time,0);landmarks(s,time);cities(s,time);cliffs(s);ash(s,time)
    gate(s)
    road(r,camera,p,false)
    shadows(s)
    dawn(s)
    // Ease reflections and direct sunlight back in as the sleeve opens.
    const daylight=T.MathUtils.smootherstep(s,13,96)
    sun.intensity=1.45+2.3*daylight
    scene.environmentIntensity=.32+.14*daylight
    finish()
  }
  draw.target=finish.target
  return draw
}
