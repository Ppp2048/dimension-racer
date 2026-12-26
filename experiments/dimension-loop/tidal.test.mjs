import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {tidal} from './tidal.mjs'

test('the tidal pass isolates the body, preserves lamps and restores late camera layers',()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),rig=new T.Group()
  const panel=new T.Mesh(),lamp=new T.PointLight()
  rig.add(panel,lamp)
  scene.add(rig)
  camera.position.z=6
  const effect=tidal(scene,rig,camera,false)
  panel.layers.enable(28)
  const layers=panel.layers.mask
  const seen=[]
  const renderer={
    getClearAlpha:()=>1,getClearColor(){},setClearColor(){},setRenderTarget(){},
    render(){
      seen.push([camera.layers.test(panel.layers),camera.layers.test(lamp.layers)])
    }
  }
  effect.update(1,2)
  effect.render(renderer,{width:80,height:45})
  assert.deepEqual(seen,[[false,true],[true,true]])
  assert.equal(panel.layers.mask,layers)
  assert.equal(camera.layers.mask,1)
  camera.position.z=1
  effect.update(1,3)
  assert.equal(effect.uniforms.tide.value.x,0)
  effect.render(renderer,{width:80,height:45})
  assert.equal(seen.length,3)
})
