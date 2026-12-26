import {test} from 'node:test'
import assert from 'node:assert/strict'
import {visit} from './tour-stats.mjs'
import {database} from './local.mjs'
import {valid,record,summary,sitesInsights} from './store.mjs'

const fresh=(browser=crypto.randomUUID())=>{
  const saves=[]
  const tour=visit(browser,crypto.randomUUID(),p=>saves.push(structuredClone(p)))
  function drive(world,car=0){tour.drive(world,{car,section:3,frames:30,slow:2,worst:155})}
  tour.flush()
  return {tour,saves,drive}
}
test('test sounds do not count as drives, and stale snapshots cannot undo swaps or duplicate a lap',async t=>{
  const db=database(':memory:')
  t.after(()=>db.close())
  const {tour,saves,drive}=fresh()
  tour.action('test')
  tour.flush()
  await record(db,saves.at(-1))
  const initial=await summary(db,0)
  assert.equal(initial.totals.players,0)
  assert.equal(initial.totals.tests,1)
  drive(0)
  tour.action('swap')
  drive(0,5)
  for(const i of [1,2,3,4,5]){tour.arrive(i,i===5?null:180);drive(i,5)}
  tour.arrive(0,79.91)
  tour.arrive(0,null)
  for(const row of [...saves,...saves.reverse()])assert.ok(await record(db,row))
  const {totals,cars,worlds,sections}=await summary(db,0)
  assert.equal(totals.drives,1)
  assert.equal(totals.laps,1)
  assert.equal(totals.finishers,1)
  assert.equal(totals.swaps,1)
  assert.equal(worlds.length,6)
  assert.deepEqual(cars.map(x=>x.drives),[1,1])
  assert.equal(sections.filter(x=>x.segment===-1).length,4)
  assert.equal(sections[0].hitches,4)
})
test('missed worlds, skipped tracks and restarting break a lap',()=>{
  const {tour,saves,drive}=fresh()
  drive(0)
  for(const i of [2,3,4,5,0,1]){tour.arrive(i,400);drive(i)}
  tour.restart()
  drive(1)
  for(const i of [2,3,4,5,0]){tour.arrive(i,400);drive(i)}
  tour.flush()
  assert.equal(saves.at(-1).laps,0)
})
test('visits, repeated plays, cross-day returns, time windows and old record cleanup',async t=>{
  const db=database(':memory:')
  t.after(()=>db.close())
  const browser=crypto.randomUUID(),now=Date.now()
  for(const offset of [-36,-1,0,0]){
    const {saves,drive}=fresh(browser)
    drive(4,8)
    for(const row of saves)await record(db,row,now+offset*86400000)
  }
  await record(db,fresh().saves[0])
  const {totals}=await summary(db,0)
  assert.equal(totals.drives,3)
  assert.equal(totals.visitors,2)
  assert.equal(totals.players,1)
  assert.equal(totals.views,4)
  assert.equal(totals.repeat,1)
  assert.equal(totals.returners,1)
  const today=(await summary(db,now)).totals
  assert.equal(today.returners,0)
  assert.equal(today.repeat,1)
})
test('reject arbitrary fields, invalid IDs and corrupt samples',()=>{
  const {drive,saves}=fresh()
  drive(1)
  for(const bad of [{extra:3},{id:'abc'},{cars:[10]},{worlds:[1,1]},{laps:1},{sections:[[1,5,1,2,421]]}]){
    assert.equal(valid({...saves.at(-1),...bad}),false)
  }
})
test('Sites route fails closed, accepts same-origin writes and serves only owner aggregates',async t=>{
  const db=database(':memory:')
  t.after(()=>db.close())
  const env={CREATOR_ID:'test-owner',DB:{prepare:sql=>({bind:(...v)=>({
    run:()=>db.run(sql,v),all:()=>({results:db.all(sql,v)})
  })})}}
  const base='https://tour.example'
  const get=(who,config=env)=>sitesInsights(new Request(base+'/creator',{headers:{'oai-authenticated-user-id':who}}),config)
  for(const id of ['','visitor'])assert.equal((await get(id)).status,403)
  assert.equal((await get('test-owner',{})).status,403)
  const body=fresh().saves[0]
  const post=(origin,payload)=>sitesInsights(new Request(base+'/tour-stats',{method:'POST',
    headers:{'content-type':'application/json',origin},body:JSON.stringify(payload)}),env)
  assert.equal((await post('https://other.example',body)).status,403)
  assert.equal((await post(base,{...body,email:'reject'})).status,400)
  assert.equal((await post(base,body)).status,204)
  const res=await get('test-owner'),html=await res.text()
  assert.equal(res.status,200)
  assert.match(res.headers.get('cache-control'),/no-store/)
  assert.ok(!html.includes(body.browser)&&!html.includes(body.id)&&html.includes('Tour overview'))
})
