import test from 'node:test'
import assert from 'node:assert/strict'
import {WebSocket} from 'ws'
import {fromGame,fromPhone,phones} from './phone-relay.mjs'

const CODE='ABCDEFGHJK'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
function open(url,origin){
  const ws=new WebSocket(url,{origin,rejectUnauthorized:false}),got=[]
  ws.on('message',m=>got.push(JSON.parse(m)));ws.on('error',()=>{})
  return new Promise(r=>{ws.on('open',()=>r({ws,got}));ws.on('close',code=>{got.closed=code;r({ws,got})})})
}
async function until(f){for(let i=0;i<100;i++){if(f())return;await wait(20)}assert.fail('Timed out: '+f)}
test('only driving and menu messages pass',()=>{
  assert.deepEqual(fromPhone({s:9,g:.5,b:-3,h:true,evil:'x'}),{s:1,g:.5,b:0,h:1,r:0})
  assert.deepEqual(fromPhone({s:NaN,g:'1',b:null}),{s:0,g:0,b:0,h:0,r:0})
  assert.deepEqual(fromPhone({k:'pause'}),{k:'pause'})
  for(const bad of [{k:'__proto__'},{k:'KeyQ'},null,'x',{},[1]])assert.equal(fromPhone(bad),null)
  assert.equal(fromGame({v:20,m:'<b>',w:'<script>',g:2,r:100}).w,'')
  assert.equal(fromGame({buzz:9999}).buzz,400)
  assert.equal(fromPhone({s:0,g:0,b:0,h:0,r:1}).r,1)
})
test('a phone drives the game and hears the speed',async()=>{
  const link=phones({local:0,lan:0,host:'127.0.0.1'}),{local,page}=await link.ready
  try{
    assert.match(page,/^https:/)
    const pad=page.replace('https','wss')+'?pad='+CODE,own=new URL(page).origin
    const early=await open(pad,own);await until(()=>early.got.closed)
    assert.equal(early.got.closed,4004,'no game, no phone')
    const game=await open(`ws://127.0.0.1:${local}/?game=${CODE}`,'http://127.0.0.1:5198')
    await until(()=>game.got.length)
    assert.deepEqual(game.got[0],{page:page+'#'+CODE,pad:0})
    const one=await open(pad,own);await until(()=>game.got.some(m=>m.pad===1))
    one.ws.send(JSON.stringify({s:.5,g:1,b:0,h:0}));await until(()=>game.got.some(m=>m.s===.5&&m.g===1))
    game.ws.send(JSON.stringify({v:30,g:3,r:5000,m:'drive',w:'alpine',u:0}));await until(()=>one.got.some(m=>m.v===30))
    // The game changes page for a moment: the phone waits, and drives on.
    game.ws.close();await until(()=>one.got.some(m=>m.game===0))
    const back=await open(`ws://127.0.0.1:${local}/?game=${CODE}`,'http://127.0.0.1:5197')
    await until(()=>back.got[0]?.pad===1)
    one.ws.send(JSON.stringify({k:'pause'}));await until(()=>back.got.some(m=>m.k==='pause'))
    const two=await open(pad,own);await until(()=>one.got.closed)
    assert.equal(one.got.closed,4001)
    two.ws.close();await until(()=>back.got.at(-1).pad===0)
  }finally{link.close()}
})
test('strangers are turned away',async()=>{
  const link=phones({local:0,lan:0,host:'127.0.0.1'}),{local,page}=await link.ready
  try{
    for(const [url,origin] of [[`ws://127.0.0.1:${local}/?game=${CODE}`,'https://evil.example'],[page.replace('https','wss')+'?pad='+CODE,'https://evil.example'],[page.replace('https','wss')+'?game='+CODE,new URL(page).origin],[`ws://127.0.0.1:${local}/?game=short`,'http://localhost:5271']]){
      const s=await open(url,origin);await until(()=>s.got.closed)
      assert.ok([1006,1008].includes(s.got.closed),url)
    }
    assert.equal(link.rooms.size,0)
  }finally{link.close()}
})
