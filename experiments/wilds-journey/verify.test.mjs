import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {order,world,bindJourney,cursor} from './journey.ts'
import {itinerary} from '../route-graph/graph.ts'
import {buildPass} from '../strada-adoption/playable/pass/route.ts'
import {installRidge,ridgeSurvey} from './ridge.ts'
import {Drive} from '../jolt-vehicle-integration/drive.ts'
import {create} from '../jolt-vehicle-integration/jolt.ts'
import {v} from '../jolt-vehicle-integration/track.ts'
import {roadData} from './work/env/road.js'
import {LightRig} from './work/env/light.js'
import {LightRig as CityLight} from './work/earth/light.js'
import {scatter} from './work/env/scatter.js'
import {key,chunkId} from './work/env/chart.js'
import {readTunnelSurvey} from './work/env/tunnels.js'
import {terrainHeight,creekExtent,creekHead,groundPoint,roadPoint} from './work/env/route.js'
test('weather attenuates direct sun and the city recovers its original light',()=>{
 const rig=new LightRig({}),city=new CityLight({})
 function sample(r,d,weather,style='afternoon'){
   r.weather=weather;r.style=style;r.update(d,10)
   const {sun,keyLight,bounce,mist,damp}=r.u
   assert.ok(Math.abs(sun.value.length()-1)<1e-6)
   return {sun:sun.value.clone(),key:keyLight.value.clone(),sky:bounce.value.clone(),mist:mist.value.clone(),wet:damp.value}
 }
 const dry=sample(rig,1436,3),wet=sample(rig,1436,1)
 assert.equal(dry.wet,0)
 assert.ok(wet.wet>dry.wet)
 assert.deepEqual(dry.sun,wet.sun)
 assert.deepEqual(dry.sun,sample(rig,544,3).sun)
 assert.ok(sample(rig,1436,2).key.length()<dry.key.length()*.25)
 assert.ok(sample(rig,1436,3,'sunset').sun.y<dry.sun.y)
 for(const d of [3090,3228,3414])for(const style of ['afternoon','journey','sunset'])
   for(const weather of [0,1,2,3])assert.deepEqual(sample(rig,d,weather,style),sample(city,d,weather,style))
})
test('distant banks stay inside their own half of the valley',()=>{
 const road=Array.from({length:1951},(_,i)=>roadPoint(i*2))
 for(let d=0;d<=3900;d+=2)for(const sign of [-1,1]){
    const p=groundPoint(d,468*sign),o=road[d/2]
    const r=(p.x-o.x)**2+(p.z-o.z)**2
    for(let i=0;i<road.length;i+=2){
       if(Math.abs(i*2-d)<20)continue
       const q=road[i]
       assert.ok((p.x-q.x)**2+(p.z-q.z)**2>r-1,'Overlapping bank '+d+' '+sign)
    }
 }
})
const original=buildPass(),survey=ridgeSurvey()
const {road,ribbon,rows}=installRidge(buildPass(),survey)
test('the ridge rejoins the existing chart at both ends and uses broad bends',()=>{
 let excursion=0
 for(const [i,r] of rows.entries()){
   const displacement=r.p.distanceTo(original.rows[i].p)
   if(i<=2210||i>=2970)assert.equal(displacement,0)
   else {
      excursion=Math.max(excursion,displacement)
      assert.ok(Math.abs(r.k)<1/145)
      assert.ok(Math.abs(r.p.distanceTo(rows[i-1].p)-1)<.000001)
   }
   assert.ok(roadPoint(i).distanceTo(r.p)<.00001)
 }
 assert.ok(excursion>20)
})
const {graph,path,portals}=bindJourney(road)
const active=cursor(road,key)
test('only two authorized graph seams, no shortcut, original collision outside the ridge',()=>{
 assert.deepEqual([...order,order[0]],['human','celestial-divide','glitched-reality','unfinished-world','lost-ages','living-wilds','human'])
 assert.deepEqual(itinerary(graph,graph.start,path).filter(x=>x.kind==='portal'),portals)
 assert.throws(()=>itinerary(graph,graph.start,path.filter(x=>!x.includes('→'))))
 assert.equal(road.lanes.length,11)
 for(const [i,lane] of road.lanes.entries()){
   const start=graph.nodes.find(n=>n.id===lane.road.from)
   assert.ok(start)
   assert.ok(lane.at(0).distanceTo(start.position)<1e-6)
   assert.ok(lane.at(0).distanceTo(road.hubs[i].p)<1e-6)
   for(const line of lane.lines){
     assert.ok(Math.abs(line.dx-(line.b.x-line.a.x))<1e-8)
     assert.ok(Math.abs(line.dz-(line.b.z-line.a.z))<1e-8)
     assert.ok(Math.abs(line.len-Math.hypot(line.dx,line.dz))<1e-8)
   }
 }
 assert.deepEqual(road.lanes.map(world).filter((x,i,l)=>x!==l[i-1]),['lost-ages','living-wilds','human'])
 for(const k of ['surface','walls']){
   const stride=road[k].length/3900
   assert.deepEqual(road[k].slice(0,2195*stride),original.road[k].slice(0,2195*stride))
   assert.deepEqual(road[k].slice(2985*stride),original.road[k].slice(2985*stride))
 }
 assert.throws(()=>cursor(road,'human'))
 assert.match(chunkId(1),/lost-ages\/mouth\+living-wilds\/pass-0/)
 assert.match(chunkId(38),/pass-8\+human\/pass-9/)
})
test('tunnel decoder, waterline, all scatter packets finite and deterministic',()=>{
 const b=gunzipSync(readFileSync('work/public/models/tunnels.bin'))
 const {root}=readTunnelSurvey(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
 assert.equal(root.children.length,1)
 for(const m of root.children[0].children)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
 for(const s of [152,949,2392]){
   assert.equal(creekExtent(s),1)
   assert.ok(terrainHeight(s,8.61)<creekHead(s))
 }
 for(let i=0;i<49;i++){
   const a=scatter(i)
   assert.ok(a.every(Number.isFinite))
   assert.deepEqual(a,scatter(i))
 }
})
test('GLB mesh library and selected sources',()=>{
 const b=readFileSync('assets/sanctuary.glb')
 assert.equal(b.toString('ascii',0,4),'glTF')
 const gl=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 const expected=['lintel','lion','frieze','temple','wall','column','pylon','drape','palm','ivy','guardian','shrine','arcade','bloom','braid0','braid1','braid2']
 for(const [k,n] of Object.entries({root:1,stump:1,snag:1,fig:3,blade:2,moss:12,fern:4}))
   for(let i=0;i<n;i++)expected.push(k+i)
 assert.deepEqual(gl.nodes.filter(n=>n.mesh!==undefined).map(n=>n.name).sort(),expected.sort())
 for(const m of gl.meshes)for(const p of m.primitives){
   for(const k of ['POSITION','NORMAL','TEXCOORD_0'])assert.ok(gl.accessors[p.attributes[k]],m.name+k)
 }
 for(const [name,{md5}] of Object.entries(JSON.parse(readFileSync('sources.json')))){
   assert.equal(createHash('md5').update(readFileSync('work/scans/'+name)).digest('hex'),md5)
 }
})
test('floodplain export has complete, finite vertex streams',()=>{
 const b=readFileSync('assets/delta.glb')
 assert.equal(b.toString('ascii',0,4),'glTF')
 const end=20+b.readUInt32LE(12)
 const gl=JSON.parse(b.toString('utf8',20,end))
 const names=['carving','citadel','crown','elder0','elder1','elder2','reef','tangle','thicket','voussoir']
 assert.deepEqual(gl.nodes.filter(n=>n.mesh!==undefined).map(n=>n.name).sort(),names)
 for(const m of gl.meshes)for(const p of m.primitives){
   for(const key of ['POSITION','NORMAL','TEXCOORD_0']){
     const a=gl.accessors[p.attributes[key]]
     assert.ok(a?.count>0&&a.componentType===5126,m.name+key)
     const view=gl.bufferViews[a.bufferView],size=key==='TEXCOORD_0'?2:3
     const start=end+8+(view.byteOffset||0)+(a.byteOffset||0)
     for(let i=0;i<a.count;i++)for(let j=0;j<size;j++)
       assert.ok(Number.isFinite(b.readFloatLE(start+(view.byteStride||4*size)*i+j*4)))
   }
 }
})
test('Valdora lane paint is inherited and isolated from the ancient trail',()=>{
 const source=readFileSync('work/earth/surface.js','utf8')
 const actual=readFileSync('work/env/surface.js','utf8')
 const stripe=source.slice(source.indexOf('// Worn thermoplastic'),source.indexOf('float occlusion='))
 assert.ok(stripe.length>120)
 assert.ok(actual.includes(stripe.replace('float lines=','lines=')))
 assert.ok(actual.includes('bool town=d>=3090.&&odometerWild>=3090.;'))
 assert.ok(roadData(3200).some(x=>x.name==='hard'&&x.packet.position.length))
})
test('every road vertex and 46,800 Jolt contacts, including the boundaries',async()=>{
 const physics=await create(road)
 try{
   const d=new Drive(road,physics)
   let offset=0,worst=0,count=0
   for(const lane of road.lanes){
     d.lane=lane;d.options=road.exits(lane.road.to).map(lane=>({lane,turn:0}));d.s=10
     assert.equal(active(d).station,offset+10)
     assert.equal(d.options.length,1)
     assert.ok(lane.at(lane.length).distanceTo(d.next.at(0))<.00001)
     offset+=lane.length
   }
   assert.equal(offset,3900)
   for(let start=0;start<3900;start+=80){
     const data=roadData(start)
     assert.ok(data.every(x=>!x.packet.rails))
     if(start<3090)assert.ok(data.every(x=>!['hard','sign'].includes(x.name)))
     const {position,index}=data.find(x=>x.name==='road').packet
     const n=Math.min(80,3900-start)
     for(let j=0;j<(n+1)*21;j++)assert.ok(Math.abs(position[j]-ribbon.positions[start*21+j])<.0002)
     for(let i=0;i<n*36;i+=3){
       const p=v()
       for(let j=0;j<3;j++)p.add(v().fromArray(position,index[i+j]*3))
       const hit=physics.ray(p.multiplyScalar(1/3).add(v(0,.45)))
       assert.ok(hit)
       worst=Math.max(worst,Math.abs(hit.length-.45));count++
     }
   }
   console.log({worst,count})
   assert.equal(count,46800)
   assert.ok(worst<.003)
 }finally{physics.dispose()}
})
