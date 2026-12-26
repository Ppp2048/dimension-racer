// The public site only introduces a phone to a game. node --test site/worker.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {fromPhone} from '../series/direct.js'
const load=()=>import('data:text/javascript,'+encodeURIComponent(readFileSync(new URL('worker.js',import.meta.url),'utf8')+'\n//'+Math.random()))
const base=()=>{
  const db=new DatabaseSync(':memory:'),row=(q,a=[])=>({bind:(...b)=>row(q,b),run:async()=>{db.prepare(q).run(...a)},first:async()=>db.prepare(q).get(...a)??null})
  return {DB:{prepare:q=>row(q)},ASSETS:{fetch:async r=>new Response(new URL(r.url).pathname)}}
}
const id=()=>crypto.randomUUID(),CODE='ABCDEFGH23'
const ask=(w,env,body,headers={})=>w.fetch(new Request('https://game.test/phone-link',{method:'POST',body:JSON.stringify(body),headers}),env)
test('a phone and a game are introduced once a code is open',async()=>{
  const {default:w}=await load(),env=base(),a=id()
  assert.equal((await ask(w,env,{code:CODE,side:'pad',id:a,offer:'v=0 offer'})).status,404)
  assert.deepEqual(await (await ask(w,env,{code:CODE,side:'game'})).json(),{offer:null,id:null})
  assert.equal((await ask(w,env,{code:CODE,side:'pad',id:a,offer:'v=0 offer'})).status,200)
  assert.deepEqual(await (await ask(w,env,{code:CODE,side:'game'})).json(),{offer:'v=0 offer',id:a})
  await ask(w,env,{code:CODE,side:'game',id:a,answer:'v=0 answer'})
  assert.deepEqual(await (await ask(w,env,{code:CODE,side:'pad',id:a})).json(),{answer:'v=0 answer'})
  // A second phone never receives the first one's answer.
  assert.deepEqual(await (await ask(w,env,{code:CODE,side:'pad',id:id()})).json(),{answer:null})
})
test('other websites and broken requests are refused',async()=>{
  const {default:w}=await load(),env=base()
  assert.equal((await ask(w,env,{code:CODE,side:'game'},{origin:'https://other.test'})).status,403)
  assert.equal((await ask(w,env,{code:CODE,side:'game'},{origin:'https://game.test'})).status,200)
  for(const body of [{code:'short',side:'game'},{code:CODE,side:'x'},{code:CODE,side:'pad'},{code:CODE,side:'pad',id:'x'},{code:CODE,side:'pad',id:id(),offer:'<script>'}])assert.equal((await ask(w,env,body)).status,400)
  assert.equal((await ask(w,env,{code:CODE,side:'pad',id:id(),offer:'v=0'+'x'.repeat(17000)})).status,413)
  assert.equal((await w.fetch(new Request('https://game.test/index.html',{method:'POST'}),env)).status,405)
  assert.equal(await (await w.fetch(new Request('https://game.test/car.glb'),env)).text(),'/car.glb')
})
test('the game accepts only driving messages from a phone',()=>{
  assert.deepEqual(fromPhone({s:9,g:1,b:-4,h:1,x:2}),{s:1,g:1,b:0,h:1,r:0})
  assert.deepEqual(fromPhone({k:'pause'}),{k:'pause'})
  for(const bad of [null,{k:'eval'},{},'x'])assert.equal(fromPhone(bad),null)
})
