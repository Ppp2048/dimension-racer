import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {entryPose} from '../src/entry.js'

test('the first chase frame preserves the camera relative to a banked car, then yields to the live camera',()=>{
  const car=new T.Group()
  car.position.set(11,-4,97)
  car.rotation.set(.021,1.33,.15,'YXZ')
  const relative=new T.Quaternion().setFromEuler(new T.Euler(-.13,.04,-.03))
  const lens={eye:[.21,2.1,5.57],rotation:relative.toArray(),fov:53}
  const entry=entryPose(lens,0)
  const camera=new T.PerspectiveCamera()
  function update(t){
    camera.position.set(4,1,2)
    camera.quaternion.identity()
    camera.fov=60
    entry.age=t
    entry.match(camera,car)
  }
  update(0)
  const local=car.worldToLocal(camera.position.clone())
  assert.ok(local.distanceTo(new T.Vector3(...lens.eye))<1e-8)
  assert.ok(camera.quaternion.angleTo(car.quaternion.clone().multiply(relative))<1e-6)
  assert.equal(camera.fov,53)
  update(1.5)
  assert.ok(camera.fov>53&&camera.fov<60)
  update(4)
  assert.deepEqual(camera.position.toArray(),[4,1,2])
  assert.equal(camera.fov,60)
})

test('a forward camera stays clear of the bodywork',()=>{
  const pose=entryPose({eye:[0,1,0],rotation:[0,0,0,1],forward:true,fov:65},2)
  const camera=new T.PerspectiveCamera()
  camera.position.set(0,1,-1.88)
  pose.match(camera,new T.Group())
  assert.equal(camera.position.z,-1.88)
  assert.equal(camera.fov,65)
})
