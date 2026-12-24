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
