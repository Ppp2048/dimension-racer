import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {alpineMotor} from '../src/strada-car.js'

const hash=source=>createHash('sha256').update(source).digest('hex')
const triangle={position:new Float32Array([0,0,0,1,0,0,0,1,0]),normal:new Int16Array(9),finish:new Uint8Array(6),index:new Uint32Array([0,1,2])}

test('all linked cars compile from the original Alpine hero shader sources',()=>{
  for(const id of [0,1,2]){
    const paint=[.4,.5,.6],design=[1,2,3,id]
    const car=alpineMotor({id,paint,design,offset:.8,radius:.35,frontRadius:.32,
      front:-1.3,rear:1.3,body:triangle,wheel:triangle})
    assert.equal(hash(car.material.vertexShader),'0e976f9ba9904289224c822927e7106c3458dbb74c555fa2e4371eba522a91cb')
    assert.equal(hash(car.material.fragmentShader),'59713c8675237818e7127e184eec8f4b8b2a2df73d71b9bdba8b3c8559d24272')
    assert.deepEqual(car.params.paintRGB.value.toArray(),paint)
    assert.deepEqual(car.params.coachFinish.value.toArray(),design)
    car.pose(3,.2,0,0,0,1,.7,0,4,null,{vel:45})
    assert.equal(car.params.brake.value,1)
    assert.equal(car.params.lamps.value,.7)
    assert.ok(car.params.wheelMotion.value.x>0)
    assert.deepEqual(car.rims.map(r=>r.rotation.x),[-3,-3,-4,-4])
    assert.ok(car.children.every(mesh=>mesh.material===car.material))
  }
})
