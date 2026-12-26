import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {buildRidge,ridgeView} from './sun-ridge.mjs'
import {roadPoint,heading} from './work/env/route.js'
import {throat} from './ridge-site.js'

const file=readFileSync('assets/andes.glb')
const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'')
const library=new Map()
scene.traverse(o=>{if(o.isMesh)library.set(o.name,o.geometry)})
const stone=new T.MeshBasicMaterial({side:T.DoubleSide})
const parts=[]
buildRidge((name,d,l,h,size=1,yaw=0,tone,tilt=0,along=0)=>{
  if(['thicket','ivy','tangle','palm'].includes(name))return
  assert.ok(library.has(name),name)
  const m=new T.Mesh(library.get(name),stone)
  const a=heading(d)
  m.position.copy(roadPoint(d,l,h)).addScaledVector(new T.Vector3(Math.sin(a),0,-Math.cos(a)),along)
  m.rotation.set(0,-a+yaw,tilt,'YXZ')
  if(Array.isArray(size))m.scale.fromArray(size)
  else m.scale.setScalar(size)
  m.name=name+' @ '+d+', '+l
  m.updateMatrixWorld()
  parts.push(m)
})
test('all Blender modules have finite face finishes, normals and a placement',()=>{
  assert.equal(library.size,12)
  for(const [name,g] of library){
    assert.ok(parts.some(m=>m.geometry===g),name)
    for(const k of ['uv','position','normal'])assert.ok(g.attributes[k].array.every(Number.isFinite))
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++){
      const tag=uv.getX(i)
      assert.ok(Number.isInteger(tag)&&tag>=0&&tag<=7&&uv.getY(i)>0)
    }
  }
})
test('actual ridge instances clear the road and enclose the passage',()=>{
  const ray=new T.Raycaster()
  const up=new T.Vector3(0,1,0)
  const hits=new Set()
  for(let d=2150;d<3020;d+=.5){
    function cast(from,to){
      ray.set(from,to.clone().sub(from).normalize())
      ray.far=from.distanceTo(to)
      for(const {object} of ray.intersectObjects(parts,false))hits.add(object.name)
    }
    for(const y of [.05,.6,1.7,3.2,5.5])cast(roadPoint(d,-4.68,y),roadPoint(d,4.68,y))
    for(const l of [-4.68,-2,0,2,4.68])cast(roadPoint(d,l),roadPoint(d,l,5.55))
    if(d>=throat[0]+.5&&d<throat[1]){
      ray.set(roadPoint(d),up)
      ray.far=11
      const roof=ray.intersectObjects(parts,false)[0]
      assert.ok(roof&&roof.distance>7.2,'roof at '+d)
    }
  }
  assert.deepEqual([...hits],[])
})
test('vista framing keeps the car in sight and yields to the driving cameras',()=>{
  const cam=new T.PerspectiveCamera(55,16/9,.22,700)
  const origin=new T.Vector3()
  for(const index of [0,1,2,3,4]){
    for(const rear of [false,true]){
      const cameras={index,look:{angle:0,rear}}
      let last
      for(let d=2368;d<=2922;d++){
        cam.position.set(0,1.4,5.6)
        cam.rotation.set(-.147,0,0)
        cam.fov=55
        cam.updateProjectionMatrix()
        cam.updateMatrixWorld()
        const before=cam.matrixWorld.clone()
        ridgeView(cam,cameras,d,origin)
        if(index>=2||rear||d<2370||d>2920){
          assert.ok(cam.matrixWorld.equals(before))
          assert.equal(cam.fov,55)
        }else{
          assert.ok(Math.abs(origin.clone().project(cam).y)<.8)
          if(last)assert.ok(cam.quaternion.angleTo(last)<.016,'cut at '+d)
          last=cam.quaternion.clone()
        }
      }
    }
  }
})
