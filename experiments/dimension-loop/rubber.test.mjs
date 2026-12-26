import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {rubber} from './rubber.ts'

function rig(){
 const scene=new T.Scene()
 const tracks=rubber(scene,80)
 const car={
   speed:20,yaw:0,wheels:[.74,.74,.74,.74],contact:4,
   pose:{velocity:new T.Vector3(0,0,20),q:new T.Quaternion(),spin:new T.Vector3(),p:new T.Vector3(0,80.74,0)},
   engine:{ray:p=>({length:.74,normal:new T.Vector3(0,1,0)})}
 }
 const d={tick:0,car,recoveries:0}
 function run(n,road=true){
   for(let i=0;i<n;i++){
     d.tick++
     car.pose.p.addScaledVector(car.pose.velocity,1/120)
     tracks.step(d,road)
   }
 }
 return {run,car,d,tracks,mesh:scene.children[0]}
}

test('straight, mild slip, no contact, low speed and excluded surfaces leave no marks',()=>{
 const {run,car,tracks}=rig()
 run(30)
 car.pose.velocity.x=1.8
 run(30)
 car.pose.velocity.x=7
 car.contact=0
 run(30)
 car.contact=4
 run(30,false)
 car.speed=2
 run(30)
 assert.deepEqual(tracks.inspect(),{segments:0,visible:false})
})
test('two ground patches follow the survey offset and break at recovery and lift-off',()=>{
 const {run,car,d,mesh,tracks}=rig()
 car.pose.velocity.x=6
 run(4)
 assert.equal(tracks.inspect().segments,2)
 const pos=mesh.geometry.attributes.position
 assert.ok(Math.abs((pos.getX(4)-pos.getX(0))-1.6)<.001)
 assert.ok(Math.abs(pos.getY(0)+mesh.position.y-.017)<.001)
 d.recoveries++
 run(2)
 assert.equal(tracks.inspect().segments,2)
 car.wheels[0]=.82
 run(2)
 assert.equal(tracks.inspect().segments,3)
 car.contact=0
 run(24*120+1)
 assert.equal(mesh.visible,false)
})
test('a sustained drift reuses a single fixed-size draw',()=>{
 const {run,car,mesh,tracks}=rig()
 car.pose.velocity.x=6
 const positions=mesh.geometry.attributes.position
 run(2600)
 assert.ok(tracks.inspect().segments>1024)
 assert.equal(positions,mesh.geometry.attributes.position)
 assert.equal(mesh.geometry.drawRange.count,6144)
})
