import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {create} from '../../../jolt-vehicle-integration/jolt.ts'
import {Drive} from '../../../jolt-vehicle-integration/drive.ts'
import {course,v,nearest} from '../../../jolt-vehicle-integration/track.ts'
import {dt} from '../../../jolt-vehicle-integration/vehicle.ts'
import {buildPass,roadAt,smoothGraph,sample} from './route.ts'
import {dimensions} from '../../../route-graph/graph.ts'
import {Sport,kmh,speedIn,distanceIn,pedals} from './power.ts'
import {Cameras,Glance} from './camera.ts'
import {mismatch} from './compare.ts'

const pass=buildPass(),speedway=buildPass(true)
const report={seed:2048,dt,runway:[],pass:[],graph:[]}
const hash=p=>createHash('sha256').update(p.ribbon.positions).update(Uint32Array.from(p.ribbon.indices)).digest('hex')
after(()=>{if(process.env.PASS_REPORT)writeFileSync(process.env.PASS_REPORT,JSON.stringify(report,null,2)+'\n',{flag:'wx'})})
test('SI ratios and exact instrument constants',()=>{
  for(const [i,k] of [100,160,200,300].entries()){
    assert.ok(Math.abs(kmh(-k/3.6)-k)<1e-9)
    assert.ok(Math.abs(speedIn(k/3.6,true)-[62.1371,99.4194,124.2742,186.4113][i])<.00005)
  }
  assert.equal(distanceIn(1000,false),1000)
  assert.ok(Math.abs(distanceIn(1000,true)-3280.84)<.01)
})
test('comparison rejects different duration, start, conditions, setup, track and input',()=>{
  const run={initial:[0,0,0],dt,version:2,setup:'sport',section:'pass',dimension:'living-wilds',seed:2048,
    surface:'dry',weather:'clear',audio:'original',inputs:[{gas:1}],rows:[[1]],summary:{ticks:1}}
  assert.deepEqual(mismatch(run,structuredClone(run)),[])
  for(const patch of [{initial:[1,0,0]},{section:'flat'},{dt:1/60},{setup:'lab'},{surface:'wet'},{weather:'rain'},
    {audio:'off'},{inputs:[{gas:.2}]},{summary:{ticks:11189}},{rows:[[1],[2]]}])assert.ok(mismatch(run,{...run,...patch}).length)
})

// Based on tests/glance.test.js. Exercise the same time constants, cuts and convergence.
test('lateral movement, release and rear cut at 21–144 Hz',()=>{
  for(const hz of [21,30,60,90,120,144]){
    const gl=new Glance()
    for(let i=0;i<hz;i++)gl.update({look:-1},1/hz)
    assert.equal(gl.angle,-1.235)
    gl.update({back:true},1/hz);assert.ok(gl.cut&&gl.angle===-Math.PI)
    gl.update({},1/hz);assert.ok(gl.cut&&!gl.enabled)
    for(let i=0;i<hz;i++)gl.update({look:1},1/hz)
    assert.equal(gl.angle,1.235)
    gl.update({},1/hz);assert.ok(gl.angle>0&&gl.angle<1.235)
    for(let i=0;i<hz;i++)gl.update({},1/hz)
    assert.equal(gl.angle,0)
  }
})
test('deterministic edge sockets, grade, curvature, visual normals and Jolt road samples',async()=>{
  const {road,rows,ribbon}=pass
  assert.equal(hash(pass),hash(buildPass()))
  let maxGrade=0,maxGradeStep=0,maxKStep=0,maxNormal=0,maxBank=0,maxError=0,maxFace=0,checks=0
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    maxGrade=Math.max(maxGrade,Math.abs(b.g));maxBank=Math.max(maxBank,Math.abs(b.b))
    maxGradeStep=Math.max(maxGradeStep,Math.abs(b.g-a.g))
    maxKStep=Math.max(maxKStep,Math.abs(b.k-a.k))
    for(let j=0;j<7;j++){
      const p=(i*7+j)*3
      maxNormal=Math.max(maxNormal,v().fromArray(ribbon.normals,p-21).angleTo(v().fromArray(ribbon.normals,p)))
    }
  }
  for(let i=1;i<road.lanes.length;i++){
    const l=road.lanes[i-1],r=road.lanes[i]
    assert.deepEqual(sample(l,l.length),sample(r,0))
    assert.equal(l.road.to,r.road.from)
  }
  // Intersect the actual rendered triangles at their centroids, including every edge joint.
  const world=await create(road)
  try{
    for(let i=0;i<ribbon.indices.length;i+=3){
      const p=[0,1,2].map(j=>v().fromArray(ribbon.positions,ribbon.indices[i+j]*3))
      const center=p[0].clone().add(p[1]).add(p[2]).multiplyScalar(1/3)
      const hit=world.ray(center.add(v(0,.45)))
      assert.ok(hit,'missing asphalt '+i)
      const normal=p[1].sub(p[0]).cross(p[2].sub(p[0])).normalize()
      maxError=Math.max(maxError,Math.abs(hit.length-.45))
      maxFace=Math.max(maxFace,hit.normal.angleTo(normal));checks++
    }
  }finally{world.dispose()}
  report.road={sha256:hash(pass),length:rows.length-1,checks,maxError,maxFace,maxGrade,maxBank,maxGradeStep,maxKStep,maxNormal}
  console.log(report.road)
  assert.ok(maxError<.003&&maxFace<.01)
  assert.ok(maxGrade>.03&&maxBank>.03&&maxGradeStep<.002&&maxKStep<.003&&maxNormal<.02)
})
const full={gas:1,turn:0,slide:false}
async function rig(track,variant){
  const d=new Drive(track,await create(track)),a=new Sport(d.car.engine)
  a.variant=variant;a.guided=true;a.yaw=d.car.yaw;d.car=a;d.assist=false
  return d
}
for(const variant of [false,true]){
  const mode=variant?'B':'A'
  test(mode+' acceleration, gears, high-speed stop on the level',async()=>{
    const d=await rig(speedway.road,variant),a=d.car
    const m={mode,peak:0,redline:0,shifts:[],splits:{},minContact:4,maxOffset:0,maxYaw:0}
    let begin
    try{
      for(let tick=1;tick<=12000;tick++){
        if(d.distance>5300&&!begin)begin=d.distance
        d.step(pedals(d,begin?{...full,gas:-1}:full,false))
        const k=kmh(a.speed)
        m.peak=Math.max(m.peak,k)
        m.redline=Math.max(m.redline,a.box.rpm)
        m.maxOffset=Math.max(m.maxOffset,Math.abs(a.pose.p.x))
        m.maxYaw=Math.max(m.maxYaw,Math.abs(a.pose.spin.y))
        m.minContact=Math.min(m.minContact,a.contact)
        if(m.shifts.at(-1)?.gear!==a.box.gear)m.shifts.push({gear:a.box.gear,kmh:k,tick})
        for(const target of [100,160,200,300])if(k>=target)m.splits[target]??=tick*dt
        if(begin&&a.speed<=.3){m.brakeM=d.distance-begin;break}
      }
      report.runway.push(m);console.log(mode,m.peak,m.splits,m.brakeM,m.minContact)
      assert.ok(m.peak>320&&m.peak<340&&m.splits[100]<3&&m.splits[200]<10)
      assert.ok(m.shifts.some(s=>s.gear>=7)&&m.redline<=7200&&m.brakeM<450&&m.maxOffset<.5)
      assert.ok(!d.lastCrash&&!d.recoveries&&m.minContact===4)
    }finally{a.engine.dispose()}
  })
  test(mode+' guided pass, contact, edge transfers and camera clearance',async()=>{
    const d=await rig(pass.road,variant),a=d.car,cam=new PerspectiveCamera(50,16/9,.1,4000),c=new Cameras()
    const m={mode,peak:0,minContact:4,peakOffset:0,travelStep:0,verticalDelta:0,segments:[],cameraSamples:0,minEye:100}
    try{
      for(let t=0;t<18000;t++){
        const prev=d.lane,travel=a.wheels.slice(),vy=a.pose.velocity.y
        d.step(pedals(d,full,true))
        const r=roadAt(d)
        assert.equal(r.edge,d.lane.road.id)
        if(prev!==d.lane)assert.equal(prev.road.to,d.lane.road.from)
        if(m.segments.length===d.junctions)m.segments.push([r.edge,t,kmh(a.speed)])
        m.peak=Math.max(m.peak,kmh(a.speed));m.minContact=Math.min(m.minContact,a.contact)
        m.peakOffset=Math.max(m.peakOffset,nearest(d.lane,a.pose.p).d)
        if(t>120){
          m.travelStep=Math.max(m.travelStep,...a.wheels.map((x,i)=>Math.abs(x-travel[i])))
          m.verticalDelta=Math.max(m.verticalDelta,Math.abs(vy-a.pose.velocity.y))
        }
        if(t%24===0)for(let i=0;i<5;i++)for(const key of ['','KeyQ','KeyE','KeyB']){
          c.index=i;c.clear();c.held.add(key)
          c.look.update({look:key==='KeyQ'?-1:key==='KeyE'?1:0,back:key==='KeyB'},1,false,true)
          c.position(cam,d,dt,true)
          const diff=cam.position.clone().sub(r.p)
          const x=diff.dot(v(Math.cos(r.a),0,Math.sin(r.a)))
          const h=diff.y-r.g*diff.dot(r.forward)-r.b*x
          m.minEye=Math.min(m.minEye,h);m.cameraSamples++
          assert.ok(h>.35&&(Math.abs(x)<4.45||h>1.1))
          if(r.zone==='tunnel')assert.ok(h<7.7*Math.sqrt(1-(x/5.8)**2)-.35)
        }
        if(d.lane.last&&d.remaining<20)break
      }
      Object.assign(m,{ticks:d.tick,metres:d.distance,recoveries:d.recoveries,lastCrash:d.lastCrash})
      report.pass.push(m);console.log(mode,m.ticks,m.minContact,m.peakOffset,m.peak,m.travelStep)
      assert.ok(m.metres>3850&&d.junctions===9&&m.minContact===4&&!d.recoveries&&!d.lastCrash&&m.travelStep<.015)
    }finally{a.engine.dispose()}
  })
}

test('dimension changes use the new active lane and selected exit, rejecting stale edges',()=>{
  const cursor={}
  for(const dimension of dimensions){
    const c=course(2048,dimension)
    cursor.course=c
    if(cursor.lane)assert.throws(()=>roadAt(cursor),/Foreign edge/)
    cursor.lane=c.start
    cursor.s=c.start.length-1
    for(const next of c.exits(c.start.road.to)){
      cursor.next=next
      const r=roadAt(cursor,3)
      assert.equal(r.dimension,dimension)
      assert.equal(r.edge,next.road.id)
      assert.deepEqual(r.p,next.at(2))
    }
  }
})
test('old vs resampled graph, branches and crossing identical node sequences',async()=>{
  for(const improved of [false,true])for(const shortcut of [false,true]){
    const track=improved?smoothGraph():course(2048,'living-wilds')
    const d=new Drive(track,await create(track))
    const path=[]
    let sq=0,load=0,delta=0
    try{
      for(let i=0;i<7200;i++){
        const prev=d.car.pose.velocity.y
        if(d.junctions===path.length){
          path.push(d.lane.road.from.split('/')[1])
          const next=!d.junctions&&shortcut?'X':d.lane.road.to.endsWith('/X')?'7':''
          d.choose(d.options.findIndex(o=>next?o.lane.road.to.endsWith('/'+next):!o.lane.road.to.endsWith('/X')))
        }
        d.step(full)
        const r=roadAt(d)
        assert.equal(r.edge,d.lane.road.id)
        const diff=d.car.pose.velocity.y-prev
        sq+=diff*diff;delta=Math.max(delta,Math.abs(diff))
        if(d.car.contact<4)load++
      }
      report.graph.push({improved,shortcut,path,lessThanFour:load,rmsVerticalDelta:Math.sqrt(sq/7200),delta})
      assert.deepEqual(path.slice(0,9),['2','1',shortcut?'X':'8','7','6','5','4','3','2'])
      if(improved){
        const old=report.graph.find(r=>!r.improved&&r.shortcut===shortcut)
        assert.equal(load,0)
        assert.ok(Math.sqrt(sq/7200)<old.rmsVerticalDelta*.5)
      }
      assert.ok(!d.recoveries&&!d.lastCrash)
    }finally{d.car.engine.dispose()}
  }
})
