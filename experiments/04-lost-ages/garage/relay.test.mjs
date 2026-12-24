import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {WebSocket} from 'ws'
import {start} from './relay.mjs'
test('relay authenticates vehicle ID per connection, isolates rooms and worlds, snapshots late joins, cleans disconnections',{timeout:5000},async t=>{
 const relay=start(0)
 await once(relay,'listening')
 t.after(()=>{for(const c of relay.clients)c.terminate();relay.close()})
 const join=async(vehicle,room='ALPHA',world='alpine')=>{
   const sock=new WebSocket('ws://127.0.0.1:'+relay.address().port+'/?'+new URLSearchParams({room,vehicle,world}))
   const log=[]
   sock.on('message',raw=>log.push(JSON.parse(raw)))
   await once(sock,'open')
   return {sock,log}
 }
 const a=await join('carbon'),b=await join('zonda'),c=await join('amg','BRAVO'),d=await join('amg','ALPHA','sky')
 const pose=JSON.stringify({x:11,y:5,z:9,yaw:2,speed:30,steer:.2,brake:true,vehicle:'vesper'})
 a.sock.send('bad')
 a.sock.send(pose)
 await once(b.sock,'message')
 assert.equal(b.log[0].vehicle,'carbon')
 assert.equal(b.log[0].speed,30)
 const e=await join('hybrid')
 b.sock.send(pose)
 await once(a.sock,'message')
 assert.equal(a.log[0].vehicle,'zonda')
 a.sock.close()
 await once(b.sock,'message')
 assert.deepEqual(e.log[0],b.log[0])
 assert.deepEqual(b.log[1],{type:'leave',id:b.log[0].id})
 assert.equal(c.log.length+d.log.length,0)
})

import {config} from './relay.mjs'
import {relayURL} from '../series/session.js'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join as path} from 'node:path'
import {execFileSync} from 'node:child_process'
test('only deployment configuration can choose the secure relay',()=>{
 const page=new URL('https://game.example/?relay=wss://elsewhere.example')
 assert.equal(relayURL(undefined,page),null)
 for(const bad of ['ws://elsewhere.example','wss://user@example.org','https://elsewhere.example','not-a-url','wss://a.example/?key=secret']){
  assert.equal(relayURL(bad,page),null)
 }
 assert.equal(relayURL('wss://relay.example:5272',page).href,'wss://relay.example:5272/')
 assert.equal(relayURL(null,new URL('http://localhost:5250')).href,'ws://127.0.0.1:5272/')
 assert.throws(()=>config({RELAY_HOST:'0.0.0.0'}),/requires/)
 assert.throws(()=>config({RELAY_CERT:'cert',RELAY_KEY:'key'}),/ORIGINS/)
 for(const origin of ['http://game.example','https://game.example/path','*']){
  assert.throws(()=>config({RELAY_ORIGINS:origin,RELAY_CERT:'cert',RELAY_KEY:'key'}))
 }
 assert.throws(()=>start(0,{host:'0.0.0.0'}),/TLS/)
})

test('two verified TLS peers, exact origin checks and capacity limits',{timeout:15000},async t=>{
 const dir=mkdtempSync(path(tmpdir(),'garage-relay-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const cert=path(dir,'cert.pem'),key=path(dir,'key.pem'),ini=path(dir,'cert.cnf')
 writeFileSync(ini,'[req]\nprompt=no\ndistinguished_name=dn\nx509_extensions=ext\n[dn]\nCN=localhost\n[ext]\nsubjectAltName=IP:127.0.0.1\n')
 execFileSync('openssl',['req','-x509','-nodes','-newkey','rsa:2048','-days','1','-config',ini,'-out',cert,'-keyout',key],{stdio:'pipe'})
 const origin='https://alpine.example',other='https://wilds.example'
 const cfg=config({RELAY_CERT:cert,RELAY_KEY:key,RELAY_ORIGINS:origin+','+other})
 const relay=start(0,cfg)
 t.after(()=>{for(const client of relay.clients)client.terminate();relay.close()})
 await once(relay,'listening')
 const url='wss://127.0.0.1:'+relay.address().port+'/?room=abc&world=wilds&vehicle='
 const connect=(vehicle,origin)=>new WebSocket(url+vehicle,{origin,ca:cfg.tls.cert})
 for(const bad of [undefined,'https://alpine.example.invalid','null']){
   await assert.rejects(once(connect('hybrid',bad),'open'),/401/)
 }
 const a=connect('carbon',origin),b=connect('zonda',other)
 await Promise.all([once(a,'open'),once(b,'open')])
 const pose={x:23,y:2,z:86,yaw:.04,speed:33,brake:true}
 for(const [sender,receiver,name] of [[a,b,'carbon'],[b,a,'zonda']]){
   const received=once(receiver,'message')
   sender.send(JSON.stringify(pose))
   const [raw]=await received
   const msg=JSON.parse(raw)
   assert.equal(msg.vehicle,name)
   assert.equal(msg.speed,33)
   assert.equal(msg.brake,true)
   assert.equal(msg.z,86)
 }
 for(let i=0;i<6;i++)await once(connect('hybrid',origin),'open')
 assert.equal((await once(connect('amg',origin),'close'))[0],1008)
})
