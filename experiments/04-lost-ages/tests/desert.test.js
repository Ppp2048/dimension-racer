import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Raycaster,Vector3} from 'three'
import {route} from '../src/navigation.js'
import {HANDOVER,enterClock,objects,CROSSING,mouthOpen,height,walkerX,END,stages,start,step,vortex,whirlwinds} from '../src/desert.js'

test('a 3 km open crossing and all resets can reach the mouth at different time steps',()=>{
  assert.equal(END,3000)
  for(const hz of [30,60,120])for(const [s] of stages){
    const d=start(s)
    for(let i=0;i<80*hz&&!d.finished;i++)step(d,{throttle:1},1/hz)
    assert.equal(d.finished,true,s+' at '+hz)
    assert.equal(d.hits,0)
    assert.ok(d.s>=HANDOVER&&d.s<HANDOVER+1)
  }
})
test('sliding increases rear slip and does not snap the vehicle to a line',()=>{
  const run=handbrake=>{
    const d=start(610)
    d.speed=d.vs=34
    for(let i=0;i<45;i++)step(d,{steer:1,throttle:true,handbrake},1/60)
    return d
  }
  assert.ok(run(true).slip>run(false).slip)
  assert.ok(Math.abs(run(false).x)>1)
})
test('moving funnel exerts a force',()=>{
  assert.equal(whirlwinds.length,14)
  const v=vortex(2,0),d=start(v.s-7)
  d.x=v.x
  step(d,{},.09)
  assert.ok(d.storm>.5&&d.vx>0)
})
test('the tunnel goes on for as long as the next world is loading',()=>{
  const d=start(END-40);d.vs=d.speed=40;d.hold=true
  for(let i=0;i<1200;i++)step(d,{throttle:1,steer:Math.sin(i*.02)},1/60)
  assert.ok(!d.finished&&d.s>HANDOVER+200&&Math.abs(d.x)<=5.46&&!d.hits)
  d.hold=false;step(d,{throttle:1},1/60);assert.ok(d.finished)
})
test('missing the entrance blocks forward travel and allows reversing',()=>{
  const d=start(END-22)
  d.x=11;d.vs=d.speed=35
  step(d,{throttle:true},.2)
  assert.ok(d.s<=END-19&&!d.finished&&d.hits)
  step(d,{brake:true},.45)
  assert.ok(d.vs<0)
})
for(const file of ['colossi','colossi-worn'])test(`exported ${file} gate clears the driving envelope and includes an inner chamber`,async()=>{
  const b=readFileSync(`public/${file}.glb`)
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  scene.updateMatrixWorld()
  const gate=scene.getObjectByName('Gate')
  const seal=scene.getObjectByName('Seal')
  assert.ok(seal&&gate&&scene.getObjectByName('Sphinx')&&scene.getObjectByName('Pharaoh'))
  for(let x=-6.5;x<=6.5;x+=.5)for(const y of [.6,1.4,2.1]){
    const ray=new Raycaster(new Vector3(x,y,24),new Vector3(0,0,-1),0,32)
    assert.equal(ray.intersectObject(gate,true).length,0)
    seal.position.y=0
    seal.updateMatrixWorld()
    assert.ok(ray.intersectObject(seal,true).length)
    seal.position.y=-13
    seal.updateMatrixWorld()
    assert.equal(ray.intersectObject(seal,true).length,0)
  }
})

test('climbing the last 83 metres opens the seal before the ramp summit',()=>{
  assert.equal(mouthOpen(0,END-145),0)
  assert.ok(mouthOpen(0,END-105)>0)
  assert.equal(mouthOpen(0,END-49),1)
  assert.equal(height(0,END-83),0)
  assert.equal(height(0,END-20),8.5)
  for(let s=END-83;s<END;s++)assert.ok(height(0,s+1)>=height(0,s))
  // The tunnel behind it is level and stays open.
  for(let s=END;s<HANDOVER+80;s++)for(const x of [-6,0,6]){assert.equal(height(x,s),8.5);assert.equal(mouthOpen(x,s),1)}
})

test('walker crosses independently and leaves both flanks drivable',()=>{
  const d=start(690)
  let visible=false,passed=false
  for(let i=0;i<1200;i++){
    step(d,{throttle:true},1/60)
    if(Math.abs(walkerX(d))<2&&d.s<CROSSING&&d.s>CROSSING-70)visible=true
    if(d.s>=CROSSING){passed=true;break}
  }
  assert.ok(visible&&passed&&walkerX(d)>5)
  for(const x of [-14,14]){
    const flank=start(CROSSING-12)
    flank.x=x
    flank.walkTime=3
    flank.speed=flank.vs=26
    step(flank,{throttle:true},.72)
    assert.ok(flank.s>CROSSING)
  }
})

test('the guide goes around the western tomb and backs out from a missed mouth',()=>{
  const path=route({x:-262,s:311})
  assert.ok(path.length>2)
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    for(let j=0;j<=100;j++){
      const x=a.x+(b.x-a.x)*j/100,s=a.s+(b.s-a.s)*j/100
      assert.ok(Math.abs(x+160)>84||Math.abs(s-307)>84)
    }
  }
  assert.ok(route({x:20,s:2981})[1].s<2981)
  assert.deepEqual(route({x:0,s:0}),[{x:0,s:0},{x:0,s:END}])
})

test('sampled recovery lines clear monument footprints across the basin',()=>{
  // Independent point samples also catch gaps too narrow for a car.
  const footprints=objects.map(o=>({...o,a:Math.cos(o.rot),b:Math.sin(o.rot)}))
  function blocked(x,s){
    return footprints.some(o=>{
      const dx=x-o.x,ds=s-o.s
      if(Math.abs(ds)>o.halfX+o.halfS+4)return false
      return Math.abs(dx*o.a+ds*o.b)<o.halfX+1.1&&Math.abs(ds*o.a-dx*o.b)<o.halfS+2.31
    })
  }
  for(let x=-270;x<=270;x+=10)for(let s=0;s<=2980;s+=10){
    if(blocked(x,s))continue
    const path=route({x,s})
    assert.deepEqual(path.at(-1),{x:0,s:END})
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j]
      if(a.x===0&&b.x===0)break
      for(let k=1;k<40;k++){
        assert.ok(!blocked(a.x+(b.x-a.x)*k/40,a.s+(b.s-a.s)*k/40),JSON.stringify(path))
      }
    }
  }
})

test('compressed dromedary has the full coat and colour attributes used by the gait shader',async()=>{
  const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js')
  const file=readFileSync(new URL('../public/dromedary.glb',import.meta.url))
  const glb=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
    file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'')
  assert.ok(glb.scene.getObjectByName('Eyes'))
  for(const name of ['Walker','Mane']){
    const g=glb.scene.getObjectByName(name).geometry
    assert.ok(g.attributes.position.count>5000)
    assert.equal(g.attributes.color.count,g.attributes.position.count)
    g.computeBoundingBox()
    assert.ok(g.boundingBox.max.y>1.6&&g.boundingBox.max.y<4)
  }
})

test('clock arrivals retain speed on the first tick and ease into sand drag',()=>{
  for(const hz of [30,60,120])for(const speed of [21,49,65.46,83]){
    const d=start()
    d.vs=d.speed=speed
    step(d,{throttle:true},1/hz)
    assert.ok(Math.abs(d.speed-speed)<1.1)
    assert.ok(d.s>0)
    for(let i=1;i<3*hz;i++)step(d,{throttle:true},1/hz)
    assert.ok(d.speed<=65.2)
    const held=d.speed
    for(let i=0;i<hz;i++)step(d,{},1/hz)
    assert.ok(d.speed<held-2)
  }
})

test('a sliding clock exit keeps its lateral velocity, wheel angle and revs',()=>{
  const d=start()
  enterClock(d,{offset:1.4,heading:.06,steer:-.3,slip:.58,along:52,lateral:5,speed:52.24,rpm:5350,gear:5})
  assert.deepEqual([d.x,d.h,d.steer,d.slip,d.vs,d.vx,d.rpm,d.gear],[1.4,.06,-.3,.58,52,5,5350,5])
  step(d,{steer:-.3},1/60)
  assert.ok(d.x>1.46&&d.s>.84&&d.vx>4.5)
  assert.ok(Math.abs(d.rpm-5350)<5&&d.h<.06)
  for(let i=0;i<60;i++)step(d,{brake:true},1/60)
  assert.equal(d.clock,undefined)
  assert.ok(d.speed<40)
})

test('worn statues stay inside the footprints that the car collides with',async()=>{
  const b=readFileSync('public/colossi-worn.glb')
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  for(const [name,x,z] of [['Pharaoh',5.25,4.47],['PharaohB',5.25,4.47],['Sphinx',5.1,15.5],['SphinxB',5.1,15.5]])for(const suffix of ['','_far']){
    const g=scene.getObjectByName(name+suffix).geometry
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    assert.ok(Math.max(-min.x,max.x)<=x&&Math.max(-min.z,max.z)<=z,name+suffix)
    // Eroded, but not so far that the car would stop against empty air.
    assert.ok(max.x-min.x>1.88*x&&max.z-min.z>1.88*z,name+suffix)
  }
  const gate=scene.getObjectByName('Gate_far'),ray=new Raycaster(new Vector3(0,1.4,24),new Vector3(0,0,-1),0,32)
  for(let x=-6.5;x<=6.5;x+=.5){ray.ray.origin.x=x;assert.equal(ray.intersectObject(gate).length,0)}
})
