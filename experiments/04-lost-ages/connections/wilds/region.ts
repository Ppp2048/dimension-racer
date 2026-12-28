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
import {lay,straights} from './series/strips.js'
import {bends,driftZones,hide,hideaways} from './series/trials.js'
import {fireflies} from './series/flocks.js'
import {STORY,tale} from './story/on.js'
export const wild=new URLSearchParams(location.search).has('wilds')
export const bindRegion=wild?bindJourney:earth
let read=():object=>({})
export const stats=()=>read()
export function advance(d:Drive){
 if(wild&&d.course.dimension!==world(d.lane)){
   if(world(d.lane)==='human'&&d.course.dimension==='living-wilds'&&!STORY){
     const q=new URLSearchParams(location.search)
     const vehicle=document.body.dataset.vehicle||q.get('vehicle')
     if(vehicle&&['carbon','fastback','nocturne','zonda','amg','daytona','hybrid','aventador','porsche'].includes(vehicle)){
       const destination=new URL(import.meta.env.VITE_ALPINE_URL||'http://127.0.0.1:5198/',location.href)
       destination.searchParams.set('vehicle',vehicle)
       const metric=!/mph/i.test(document.getElementById('unit')?.textContent||'')
       destination.searchParams.set('metric',metric?'1':'0')
       if(q.get('room'))destination.searchParams.set('room',q.get('room')!)
       if(window.top===window)location.replace(destination)
       else window.top?.postMessage({type:'dimension:circuit',vehicle,metric},'*') // Any world may have started the drive.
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
 if(wild){
   const rows=pass.rows
   const onRoad=(s:number,x:number)=>{
     const i=Math.max(0,Math.min(rows.length-2,Math.floor(s))),a=rows[i],b=rows[i+1],t=s-i
     return {x:a.p.x+(b.p.x-a.p.x)*t+Math.cos(a.a)*x,y:a.p.y+(b.p.y-a.p.y)*t+x*a.b,z:a.p.z+(b.p.z-a.p.z)*t+Math.sin(a.a)*x}
   }
   if(!STORY)lay(scene,onRoad,straights(170,Math.min(3000,rows.length-140),(s:number)=>rows[Math.round(s)].k,{height:(s:number)=>onRoad(s,0).y}),{tint:0xd09038,plate:.42,metal:0xd2b673,lamp:0xb4aa8c})
   const bend=(s:number)=>rows[Math.round(s)].k,end=Math.min(3000,rows.length-140)
   if(!STORY)driftZones(scene,onRoad,bends(300,end,bend),{half:3.9})
   if(!STORY)hide(scene,onRoad,hideaways(200,end,bend,()=>3.35),'wilds')
   fireflies(scene,onRoad,120,Math.min(3000,rows.length-60))
 }
 return {...view,dispose(){
   view.dispose()
   const last=view.inspect()
   read=()=>last
 },update(d:Drive,seconds:number,snap:boolean,draw:boolean){
   if(tale.api?.view(camera))car.visible=true
   view.frame(active(d),d.car,seconds,snap,draw)
 }}
}
