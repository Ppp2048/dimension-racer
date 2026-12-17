import type * as T from 'three'
import type {Drive} from '../jolt-vehicle-integration/drive'
import type {Pass} from '../strada-adoption/playable/pass/route'
import type {Cameras} from '../strada-adoption/playable/pass/camera'
import {key} from './work/env/chart.js'
import {mount} from './world'
import {createView} from './view.mjs'
export {bindRegion} from './world'
let read=():object=>({})
export const stats=()=>read()
export function landscape(scene:T.Scene,pass:Pass,renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,cameras:Cameras,car:T.Object3D,shade:T.Mesh,lights:()=>boolean){
  const active=mount(pass.road,key)
  const view=createView(scene,renderer,camera,cameras,car,shade,lights)
  read=view.inspect
  return {...view,dispose(){
    view.dispose()
    // Retain only the counters while in the menu, never the retired worker or survey buffers.
    read=snapshot(view.inspect())
  },update(d:Drive,seconds:number,snap:boolean,draw:boolean){
    view.frame(active(d),d.car,seconds,snap,draw)
  }}
}
function snapshot<T>(value:T){return ()=>value}
