import type {Object3D} from 'three'
import type {Drive} from '../jolt-vehicle-integration/drive'
import type {Sound} from '../strada-adoption/playable/audio/audio'
import {condition,rupture,serviceTime} from './damage'
import {TyreSound} from './tyre-sound'
import './service.css'

const corners=['RR','RL','FR','FL']
const names=['Rear right','Rear left','Front right','Front left']
export function instruments(){
 const tyres=new TyreSound()
 let panel:HTMLElement|undefined,wheels:{pivot:Object3D,base:number[]}[]=[]
 let body:Object3D|undefined
 let version=-1,remaining=-1,flat=false
 return (d:Drive,root:Object3D,sound:Sound)=>{
   const state=condition(d)
   if(state.corner<0&&(!panel||panel.hidden))return
   if(!panel){
     panel=document.createElement('div')
     panel.id='service'
     panel.setAttribute('role','region');panel.setAttribute('aria-label','Vehicle condition')
     panel.innerHTML='<div aria-hidden="true"><i></i><i></i><i></i><i></i></div><strong aria-live="polite"></strong><button type="button">Repair</button>'
     document.body.append(panel)
     panel.querySelector('button')!.onclick=e=>{
       state.repair()
       ;(e.currentTarget as HTMLButtonElement).blur()
     }
   }
   if(body!==root.children[0]){
     body=root.children[0]
     version=-1
     wheels=corners.flatMap(id=>{
       const pivot=root.getObjectByName('Axle'+id)??root.getObjectByName('Wheel'+id)
       return pivot?[{pivot,base:pivot.scale.toArray()}]:[]
     })
   }
   if(version!==state.revision){
     version=state.revision
     remaining=-1
     panel.hidden=state.corner<0
     const i=state.corner
     flat=state.casing.some(v=>v>=rupture)
     panel.querySelectorAll('i').forEach((mark,j)=>{
       const puncture=state.casing[j]>=rupture
       mark.className=puncture?'flat':state.body[j]?'hit':''
       const w=wheels[j]
       if(w){
         w.pivot.scale.fromArray(w.base)
         // The GT spins its steering pivot. Keep its rolling profile circular.
         if(puncture){
           w.pivot.scale.y*=.86
           if(w.pivot.name.startsWith('Wheel'))w.pivot.scale.z*=.86
         }
       }
     })
     if(i>=0){
       const issue=corners.filter((_,j)=>state.casing[j]>=rupture).join(' ')
       panel.querySelector('strong')!.textContent=names[i]+' · '+Math.round(100*state.body[i])+'%'+(flat?' / Flat '+issue:'')
     }
   }
   tyres.update(sound,state.pops,flat,d.car.contact?d.car.speed:0)
   const left=Math.ceil(serviceTime-state.quiet)
   if(!panel.hidden&&left!==remaining){
     remaining=left
     panel.querySelector('button')!.textContent='Repair [R] · '+left+'s'
   }
 }
}
