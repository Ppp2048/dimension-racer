import {test} from 'node:test'
import assert from 'node:assert/strict'
import {counters} from '../tour-stats.mjs'
import {database} from './local.mjs'
import {record,report} from './store.mjs'
import {countsRoute} from './worker.mjs'

test('one open and drive per page, even for multiple worlds and failed requests',async()=>{
  const sent=[]
  const counts=counters(async(url,opt)=>{
    sent.push([url,opt.headers,opt.body])
    throw Error('offline')
  })
  counts.open();counts.open();counts.play();counts.play()
  assert.deepEqual(sent,['open','play'].map(kind=>['/tour-stats',{'X-Tour-Count':kind},undefined]))
})
test('one aggregate row per UTC day, no visitor records',async()=>{
  const db=database(':memory:')
  try{
    const now=Date.UTC(2026,11,2)
    await record(db,'open',now-1)
    await record(db,'open',now)
    await record(db,'play',now)
    await assert.rejects(record(db,'drive'))
    assert.equal(JSON.stringify(db.all('SELECT * FROM tour_counts ORDER BY day',[])),JSON.stringify([
      {day:'2026-12-01',opens:1,plays:0},{day:'2026-12-02',opens:1,plays:1}]))
    assert.match(await report(db,now),/id="opens">2</)
  }finally{db.close()}
})
test('Sites counters are write only and report and downloads require the creator',async()=>{
  const db=database(':memory:')
  const env={TOUR_CREATOR_EMAIL:'owner@example.invalid',DB:{
    prepare:sql=>({bind:(...args)=>({run:()=>db.run(sql,args),all:()=>({results:db.all(sql,args)})})})
  }}
  const origin='https://game.invalid'
  const request=(path,headers={},method='GET',body)=>countsRoute(new Request(origin+path,{headers,method,body}),env)
  const post=(kind,source=origin,body)=>request('/tour-stats',{origin:source,'x-tour-count':kind},'POST',body)
  try{
    assert.equal((await request('/tour-stats')).status,405)
    assert.equal((await post('open','https://evil.invalid')).status,403)
    assert.equal((await post('open',origin,'anything')).status,400)
    assert.equal((await post('identity')).status,400)
    for(const kind of ['open','open','play'])assert.equal((await post(kind)).status,204)
    for(const path of ['/creator','/creator/download']){
      const headers={'oai-authenticated-user-email':'owner@example.invalid'}
      assert.equal((await request(path,headers)).status,302)
      headers['oai-authenticated-user-id']='site-id'
      assert.equal((await request(path,{...headers,'oai-authenticated-user-email':'another@example.invalid'})).status,403)
      const res=await request(path,headers)
      assert.equal(res.status,200)
      assert.match(res.headers.get('cache-control'),/no-store/)
      assert.equal(res.headers.has('content-disposition'),path.endsWith('/download'))
      const html=await res.text()
      assert.match(html,/id="opens">2</)
      assert.match(html,/id="plays">1</)
      assert.doesNotMatch(html,/owner@|site-id/)
    }
    delete env.TOUR_CREATOR_EMAIL
    assert.equal((await request('/creator',{'oai-authenticated-user-id':'known'})).status,403)
  }finally{db.close()}
})
