import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'

// Stand in for a world loading behind another one. A real message port would
// keep this process running after the last test.
globalThis.MessageChannel=class{
  constructor(){this.port1={};this.port2={postMessage:data=>setImmediate(()=>this.port1.onmessage({data}))}}
}
const listeners=[]
Object.assign(globalThis,{
  location:{search:'?journey=http://here&arrival=test'},parent:{},window:globalThis,
  addEventListener:(type,f)=>type==='message'&&listeners.push(f),
  requestAnimationFrame:f=>setTimeout(()=>f(performance.now()),1),cancelAnimationFrame:clearTimeout
})
const {patient,rehearse,calmly,finish}=await import('./patient.js')

function stage(count){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,500),frames=[]
  const box=new T.BoxGeometry()
  for(let i=0;i<count;i++){
    const m=new T.Mesh(box,new T.MeshBasicMaterial())
    m.position.set(i%5-2,0,-10-i);scene.add(m)
  }
  const r={getRenderTarget:()=>null,getContext:()=>null,render(s,c){
    const seen=[]
    s.traverseVisible(o=>{if(o.isMesh&&o.layers.test(c.layers))seen.push(o)})
    frames.push(seen)
  }}
  return {scene,camera,r,frames}
}

test('a rehearsal draws everything once, a few objects at a time',async()=>{
  assert.equal(patient,true)
  const {scene,camera,r,frames}=stage(23),render=r.render
  await rehearse(r,()=>r.render(scene,camera))
  assert.equal(new Set(frames.flat()).size,23)
  assert.equal(frames.flat().length,23)
  assert.ok(Math.max(...frames.map(f=>f.length))<=2)
  assert.equal(r.render,render)
  assert.ok(scene.children.every(o=>o.layers.mask===1))
})

test('an object first seen later is still prepared',async()=>{
  const {scene,camera,r,frames}=stage(1)
  scene.children[0].position.z=50
  await rehearse(r,()=>r.render(scene,camera))
  scene.children[0].position.z=-10
  const before=frames.length
  await rehearse(r,()=>r.render(scene,camera))
  assert.equal(frames.slice(before).flat().length,1)
})

test('building in pieces gives the same result',async()=>{
  function* steps(){let n=0;for(let i=0;i<50;i++){n+=i;yield}return n}
  assert.equal(finish(steps()),1225)
  assert.equal(await calmly(steps()),1225)
})

test('reaching the gate finishes at once, for the right parent only',async()=>{
  const {scene,camera,r,frames}=stage(30)
  for(const f of listeners)f({source:{},origin:'http://here',data:{type:'dimension:hurry'}})
  let steps=0
  await rehearse(r,()=>{
    r.render(scene,camera)
    if(++steps===3)for(const f of listeners)f({source:parent,origin:'http://here',data:{type:'dimension:hurry'}})
  })
  assert.equal(steps,3)
  assert.ok(frames.flat().length<30)
  assert.ok(scene.children.every(o=>o.layers.mask===1))
})
