import type * as T from 'three'
import type {Drive} from '../jolt-vehicle-integration/drive'
import type {Pass} from '../strada-adoption/playable/pass/route'
import type {Cameras} from '../strada-adoption/playable/pass/camera'
import {bindRegion as earth,mount} from '../visual-fidelity/world'
import {vista} from '../dimension-loop/monuments'
import {linked,reachedForest,refreshRoad} from '../dimension-loop/link'
import {passageView} from '../dimension-loop/gallery.mjs'
import {chapter,scenic,station,joined} from '../dimension-loop/roads'
import {createBackdrop} from '../dimension-loop/scenery.mjs'
import {bifrost} from '../dimension-loop/bifrost.mjs'
import {key} from './work/earth/chart.js'
import {key as route} from './work/env/chart.js'
import {bindJourney,cursor,label,world} from './journey'
import {createView} from './work/earth.mjs'
import {createView as jungle} from './work/jungle.mjs'
export const wild=joined||new URLSearchParams(location.search).has('wilds')
export const bindRegion=wild?bindJourney:earth
let read=():object=>({})
export const stats=()=>read()
export function advance(d:Drive){
 if(wild&&d.course.dimension!==world(d.lane)){
   if(joined&&world(d.lane)==='living-wilds'){
     reachedForest()
     const hints=document.getElementById('hints')
     if(hints)hints.textContent=hints.textContent?.replace('R   Recover   ','R   Recover & repair   ')??''
   }
   Object.assign(d.course,{dimension:world(d.lane)})
   document.getElementById('route')!.textContent=label[world(d.lane)]
 }
}
export function landscape(scene:T.Scene,pass:Pass,r:T.WebGLRenderer,camera:T.PerspectiveCamera,cameras:Cameras,car:T.Object3D,shade:T.Mesh,lamps:()=>boolean){
 const limited=new URLSearchParams(location.search).get('limited')==='1'
 const active=scenic?(d:Drive)=>({station:station(d),edge:d.lane.road.id}):wild?cursor(pass.road,route):mount(pass.road,key)
 const joinedView=joined?passageView(scene,r,camera,cameras,car,shade,lamps,jungle):undefined
 const view=joinedView??(scenic?createBackdrop(scene,r,camera,car,shade):(wild?jungle:createView)(scene,r,camera,cameras,car,shade,lamps))
 let strands:((station:number)=>void)|undefined
 const crossing=!wild&&!scenic&&new URLSearchParams(location.search).has('loop')?bifrost(scene,pass.rows).then(fn=>{strands=fn}):undefined
 read=view.inspect
 return {...view,warmBore:joinedView?.warmBore,ready:Promise.all([view.ready,crossing]),dispose(){
   view.dispose()
   const last=view.inspect()
   read=()=>last
 },update(d:Drive,seconds:number,snap:boolean,draw:boolean){
   const at=active(d)
   if(linked)vista(camera,cameras,d.car.pose.p,chapter,at.station,limited)
   if(linked&&((strands&&at.station>pass.rows.length-211)||(chapter==='celestial'&&at.station>2870)))refreshRoad()
   strands?.(at.station)
   view.frame(at,d.car,seconds,snap,draw)
 }}
}
