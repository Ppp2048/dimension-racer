import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {bindRegion,mount,chart} from './world.ts'
import {buildPass} from '../strada-adoption/playable/pass/route.ts'
import {Drive} from '../jolt-vehicle-integration/drive.ts'
import {create} from '../jolt-vehicle-integration/jolt.ts'
import {v} from '../jolt-vehicle-integration/track.ts'
import {roadData} from './work/env/road.js'
import {key,chunkId} from './work/env/chart.js'
import {scatter} from './work/env/scatter.js'
import {readSurvey} from './work/env/bridges.js'
import {readTunnelSurvey} from './work/env/tunnels.js'
import {gunzipSync} from 'node:zlib'
const {road,ribbon}=buildPass()
bindRegion(road)
const active=mount(road,key)
const hash=x=>createHash('sha256').update(x).digest('hex')

test('check ledger and packed maps against source, no vehicles',()=>{
 const entries=JSON.parse(readFileSync('ledger.json'))
 for(const [f,data] of Object.entries(entries)){
   assert.equal(hash(readFileSync('work/'+data.dst)),data.runtime)
   if(f.startsWith('public/surface/'))assert.equal(data.input,data.runtime)
   assert.doesNotMatch(f,/\.car$|\/(traffic|fleet|rival|audio|menu|motor)\./)
 }
 for(const f of ['surface','air','sun-cache','optics','reflection-band','reconstruct','vegetation','nature','soil','road-bands']){
   const x=entries['src/'+f+'.js']
   assert.ok(x.textOnly,f)
 }
})
test('identity, edge boundaries, itinerary isolation and deterministic vegetation',()=>{
 assert.equal(chart(road).key,key)
 assert.equal(new Set(Array.from({length:49},(_,i)=>chunkId(i))).size,49)
 assert.match(chunkId(6),/pass-0\+human\/pass-1/)
 const other=buildPass().road
 bindRegion(other)
 other.lanes[1].road.id='other/choice'
 assert.throws(()=>mount(other,key),/No authored/)
 assert.throws(()=>active({course:other,lane:other.start}),/Uncharted/)
 assert.throws(()=>active({course:road,lane:road.start,next:other.lanes[1]}),/Uncharted/)
 for(const i of [0,5,9,11,24,27,39,47]){
    const a=scatter(i)
    assert.ok(a.length>0&&a.every(Number.isFinite))
    assert.equal(hash(a),hash(scatter(i)))
 }
})
test('civil survey coordinates and bounds',()=>{
 for(const [file,decode] of [['bridges',readSurvey],['tunnels',readTunnelSurvey]]){
    const b=gunzipSync(readFileSync('work/public/models/'+file+'.bin'))
    const {root}=decode(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
    assert.equal(root.children.length,1)
    const points=root.children[0].children
    assert.ok(points.length>0)
    for(const m of points)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
 }
})
test('all visible road packet vertices and triangles match the Phase 4 graph and Jolt',async()=>{
 const physics=await create(road)
 try{
   const d=new Drive(road,physics)
   let distance=0,worst=0,count=0
   for(const lane of road.lanes){
     d.lane=lane;d.options=road.exits(lane.road.to).map(lane=>({lane,turn:0}));d.s=10
     const at=active(d)
     assert.equal(at.station,distance+10)
     assert.equal(at.surface.edge,lane.road.id)
     assert.equal(at.dimension,'human')
     distance+=lane.length
   }
   for(let start=0;start<3900;start+=80){
     const {position,index,normal,uv}=roadData(start).find(x=>x.name==='road').packet
     assert.ok(normal.every(Number.isFinite))
     const n=Math.min(80,3900-start)
     for(let j=0;j<(n+1)*7;j++){
        assert.equal(uv[2*j+1],start+Math.floor(j/7))
        for(let k=0;k<3;k++)assert.ok(Math.abs(position[3*j+k]-ribbon.positions[(start*7+j)*3+k])<.0002)
     }
     for(let i=0;i<n*36;i+=3){
       const p=v()
       for(let j=0;j<3;j++)p.add(v().fromArray(position,index[i+j]*3))
       const hit=physics.ray(p.multiplyScalar(1/3).add(v(0,.45)))
       assert.ok(hit)
       worst=Math.max(worst,Math.abs(hit.length-.45));count++
     }
   }
   console.log({count,worst,key})
   assert.equal(count,46800)
   assert.ok(worst<.003)
 }finally{physics.dispose()}
})
