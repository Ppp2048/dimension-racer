import * as T from 'three'
import {desertView} from '../04-lost-ages/src/kingdom.js'
import {vault} from './vault.mjs'
import {height,CROSSING} from '../04-lost-ages/src/desert.js'

export async function landscape(scene,r,camera,limited,originX=0){
  r.toneMappingExposure=.84
  r.shadowMap.enabled=true
  r.shadowMap.type=T.PCFShadowMap
  r.shadowMap.autoUpdate=false
  scene.userData.tour=true
  let film
  const draw=await desertView(r,scene,camera,true,limited,material=>{film=new T.Mesh(undefined,material)})
  // The last pass uses the canvas and has no scene lights.
  try{await r.compileAsync(film,camera)}finally{film.geometry.dispose()}
  const tunnel=await vault(scene,13,(s,x)=>({x,y:height(x,s),z:-s}),true)
  let crossing
  function render(s,a,time,dt){
    tunnel(s)
    if(s>CROSSING-210)crossing??=time
    const forward=new T.Vector3(0,0,1).applyQuaternion(a.pose.q)
    draw({s,x:a.pose.p.x-originX,h:Math.atan2(forward.x,-forward.z),time,speed:a.speed,
      slip:Math.min(1,a.slip/8)*T.MathUtils.smoothstep(s,109,119),storm:0,walkTime:time-(crossing??time)},dt)
  }
  // Exercise the actual animal colour and depth passes before the first
  // moving frame. Do not start the crossing clock or advance the vehicle.
  render.primeCrossing=()=>{
    const s=CROSSING-40
    camera.position.set(0,height(0,s)+4,-s)
    camera.lookAt(-11,height(-11,CROSSING)+3,-CROSSING)
    draw({s,x:0,h:0,time:0,speed:0,slip:0,storm:0,walkTime:0},0)
  }
  return render
}
