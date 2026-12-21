// Linked Alpine hero vehicle. See STRADA-LICENSE.txt and tools/sync-strada.mjs.
import * as T from 'three'
import {Motor,lineup} from './strada/motor.js'
import {common} from './strada/common.js'
import {loadLampGlass} from './strada/lamp-glass.js'
import {asset} from './assets.js'
import {contactShadow} from './car.js'

function geometry({position,normal,finish,index}){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(position,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  g.setAttribute('finish',new T.BufferAttribute(finish,2))
  g.setIndex(new T.BufferAttribute(index,1))
  g.computeBoundingSphere()
  return g
}

async function surfaceMap(name){
  const t=await new T.TextureLoader().loadAsync(asset('strada/'+name+'.png'))
  t.wrapS=t.wrapT=T.RepeatWrapping
  return t
}

const U=value=>({value})
const vector=()=>U(new T.Vector3())

export function alpineMotor(packet,beads,fields){
  const label=lineup[packet.id]?.name
  if(!label)throw Error('Unknown Alpine car')
  const data={...packet,label,body:geometry(packet.body),wheel:geometry(packet.wheel)}
  const depth=U(null),projection=U(new T.Matrix4())
  const u={
    beads:U(beads),fields:U(fields),probe:U(null),
    sun:vector(),keyLight:vector(),bounce:vector(),mist:vector(),eyePos:vector(),
    playerPos:vector(),playerDir:vector(),tunnelHue:vector(),
    shadeVP:projection,shadeLastVP:projection,shadeDepth:depth,shadeLast:depth,
    shadePixel:U(1/2048),shadeHistory:U(0),passId:U(0),
    clock:U(0),odometer:U(0),under:U(0),sight:U(650),damp:U(1),rain:U(0),
    forest:U(0),rangeShift:U(0),dusk:U(0),rainCloud:U(0)
  }
  const root=new Motor(data,u,common,0)
  root.name=label
  root.params.paintRGB.value.fromArray(packet.paint)
  root.params.coachFinish.value.fromArray(packet.design)
  root.traverse(mesh=>{if(mesh.isMesh)mesh.castShadow=true})
  return root
}

export async function stradaCar(packet){
  const [beads,fields]=await Promise.all(['beads','fields'].map(surfaceMap))
  const root=alpineMotor(packet,beads,fields)
  const u=root.params
  const glass=await loadLampGlass(u)
  root.shell.add(glass.root)
  contactShadow(root,root.rims)
  let rear=0,front=0,elapsed=0,station=0
  const motion={vel:0,brake:0,time:0}
  function update(speed,steer,braking,dt,storm,phase,surface,spill){
    if(phase){
      rear=-phase[0]
      front=-phase[2]
      elapsed=0
      if(surface){
        u.coatState.value.fromArray(surface.coat)
        u.sillState.value.fromArray(surface.sill)
        u.tunnelHue.value.fromArray(surface.tunnelHue)
        u.damp.value=surface.damp
        station=surface.odometer
      }
    }
    elapsed+=dt
    rear+=speed*dt/packet.radius
    front+=speed*dt/packet.frontRadius
    motion.time=elapsed
    motion.vel=speed
    motion.brake=Number(braking)
    u.under.value=(surface?.under??0)*spill
    const lamps=Math.max((surface?.lamps??0)*spill,storm)
    root.pose(rear,steer*.33,0,0,0,motion.brake,lamps,0,front,null,motion)
    root.updateAero?.(motion)
    u.sillState.value.z+=((speed/115)-u.sillState.value.z)*(1-Math.exp(-5.58*dt))
  }

  // Keep Three's colour shadow map for scenery and expose the very same
  // pass's depth attachment to Alpine's hardware comparison samplers.
  function bindSun(shadow){
    const {x,y}=shadow.mapSize
    const depth=new T.DepthTexture(x,y)
    depth.compareFunction=T.LessEqualCompare
    depth.magFilter=depth.minFilter=T.LinearFilter
    shadow.map?.dispose()
    shadow.map=new T.WebGLRenderTarget(x,y,{depthTexture:depth,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    shadow.camera.updateProjectionMatrix()
    u.shadeDepth.value=depth
    u.shadePixel.value=1/x
    // Three positions the light camera after the draw loop starts.
    for(const mesh of root.children)if(mesh.material===root.material){
      mesh.onBeforeRender=(_renderer,_scene,camera)=>{
        u.eyePos.value.copy(camera.position)
        u.shadeVP.value.multiplyMatrices(shadow.camera.projectionMatrix,shadow.camera.matrixWorldInverse)
      }
    }
  }
  function illuminate(camera,sun,fill,fog,time,s,storm,flash){
    root.updateMatrixWorld()
    u.clock.value=time%2048
    u.odometer.value=station+s
    u.playerPos.value.copy(root.position)
    u.playerDir.value.set(0,0,-1).applyQuaternion(root.quaternion)
    u.eyePos.value.copy(camera.position)
    u.sun.value.subVectors(sun.position,sun.target.position).normalize()
    u.keyLight.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(sun.intensity/Math.PI)
    u.mist.value.set(fog.color.r,fog.color.g,fog.color.b)
    u.bounce.value.set(.34,.38,.49).multiplyScalar(1-.8*storm)
      .addScaledVector(skyFill,fill.intensity+flash)
    u.rainCloud.value=storm
    glass.update(root,{})
  }
  const skyFill=new T.Vector3(.15,.20,.26)
  return {root,probe:u.probe,bindSun,illuminate,update}
}
