import type * as T from 'three'
import type {Drive} from '../jolt-vehicle-integration/drive'
import type {Pass} from '../strada-adoption/playable/pass/route'
import type {Cameras} from '../strada-adoption/playable/pass/camera'
import {bindRegion as earth,mount} from '../visual-fidelity/world'
import {key} from './work/earth/chart.js'
import {key as route} from './work/env/chart.js'
import {bindJourney,cursor,label,world} from './journey'
import {createView} from './work/earth.mjs'
import {createView as jungle} from './work/jungle.mjs'
export const wild=new URLSearchParams(location.search).has('wilds')
export const bindRegion=wild?bindJourney:earth
let read=():object=>({})
export const stats=()=>read()
export function advance(d:Drive){
 if(wild&&d.course.dimension!==world(d.lane)){
   if(world(d.lane)==='human'&&d.course.dimension==='living-wilds'){
     const q=new URLSearchParams(location.search)
     const vehicle=document.body.dataset.vehicle||q.get('vehicle')
     if(vehicle&&['carbon','fastback','nocturne','zonda','amg','daytona','hybrid','aventador'].includes(vehicle)){
       const destination=new URL(import.meta.env.VITE_ALPINE_URL||'http://127.0.0.1:5198/',location.href)
       destination.searchParams.set('vehicle',vehicle)
       if(q.get('room'))destination.searchParams.set('room',q.get('room')!)
       if(window.top===window)location.replace(destination)
       else window.top?.postMessage({type:'dimension:circuit',vehicle},destination.origin)
     }
   }
   Object.assign(d.course,{dimension:world(d.lane)})
   document.getElementById('route')!.textContent=label[world(d.lane)]
 }
}
export function landscape(scene:T.Scene,pass:Pass,r:T.WebGLRenderer,camera:T.PerspectiveCamera,cameras:Cameras,car:T.Object3D,shade:T.Mesh,lamps:()=>boolean){
 const active=wild?cursor(pass.road,route):mount(pass.road,key)
 const view=(wild?jungle:createView)(scene,r,camera,cameras,car,shade,lamps)
 read=view.inspect
 return {...view,dispose(){
   view.dispose()
   const last=view.inspect()
   read=()=>last
 },update(d:Drive,seconds:number,snap:boolean,draw:boolean){
   view.frame(active(d),d.car,seconds,snap,draw)
 }}
}
