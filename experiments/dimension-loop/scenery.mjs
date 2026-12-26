import * as T from 'three'
import {prime} from './prepare-view.mjs'
import {chapter,datum} from './roads.ts'

// Adapters can animate scenery. They never write chassis, input or camera pose.
export function createBackdrop(scene,r,camera,car,shade){
  const params=new URLSearchParams(location.search)
  const native=params.has('native'),limited=params.get('limited')==='1'
  const canvas=r.domElement
  scene.add(car,shade)
  r.toneMapping=T.ACESFilmicToneMapping
  r.userData={tour:true}
  camera.far=1950
  // Respond to sustained pressure, never to one late frame, a pause or a hidden preload.
  let scale=1,last=0,elapsed=0,frames=0,fast=0
  const resize=()=>{
    r.setPixelRatio(native?1:Math.min(1,scale*Math.sqrt(921600/(innerWidth*innerHeight))))
    r.setSize(innerWidth,innerHeight,false)
    camera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  const load={celestial:()=>import('./sky.mjs'),glitched:()=>import('./rift.mjs'),ages:()=>import('./sand.mjs')}[chapter]
  let time=0,draw,s=0
  const ready=load().then(m=>m.landscape(scene,r,camera,limited,car,shade)).then(async fn=>{
    draw=fn
    await prime(r,scene,camera,fn.target)
  })
  function budget(){
    const now=performance.now(),ms=now-last
    last=now
    if(ms>200||document.hidden){elapsed=frames=fast=0;return}
    elapsed+=ms
    frames++
    if(elapsed<1500)return
    const average=elapsed/frames
    elapsed=frames=0
    fast=average<18?fast+1:0
    // Avoid resizing between adjacent frames at the edge of a 60 Hz
    // cadence. Keep the marble at a consistent sampling density.
    const sky=chapter==='celestial'
    const overloaded=average>(sky?30:25)
    const next=overloaded?Math.max(.75,scale-.125):fast>=3?Math.min(1,scale+.125):scale
    if(next!==scale){scale=next;fast=0;resize()}
  }
  function frame(at,a,dt,snap,present){
    time+=dt;s=at.station
    if(!present)return
    if(!native&&(chapter==='celestial'||chapter==='glitched'))budget()
    // Leave all authored meshes, light probes and world-space shaders at their source coordinates.
    camera.position.y-=datum;car.position.y-=datum;shade.position.y-=datum
    try{draw(s,a,time,dt)}finally{
      camera.position.y+=datum;car.position.y+=datum;shade.position.y+=datum
    }
  }
  return {frame,ready,resize,inspect:()=>({station:s,size:[canvas.width,canvas.height]}),
    dispose(){r.shadowMap.enabled=false;scene.clear()}}
}
