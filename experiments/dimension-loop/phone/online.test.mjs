import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {preview} from '../insights/preview.mjs'

const key=()=>randomBytes(16).toString('hex')
test('separate pairs, atomic claim, reconnect rotation, stale frames and expiry',async()=>{
 const {base,db,close}=await preview()
 try{
   async function send(body,status=200,origin=base){
     const res=await fetch(base+'/phone/link',{method:'POST',
       headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)})
     assert.equal(res.status,status)
     return res.json()
   }
   const create=()=>({op:'create',id:key(),token:key(),grant:key()})
   const a=create(),b=create()
   await send(a,403,'https://example.invalid')
   await Promise.all([send(a),send(b)])
   const scan=d=>({op:'join',id:d.id,token:d.grant,grant:key(),epoch:key()})
   const p=scan(a),q=scan(b)
   await Promise.all([send(p),send(q)])
   await send(scan(a),410)
   const pad=(phone,packet)=>({op:'sync',seat:'pad',id:phone.id,token:phone.grant,epoch:phone.epoch,packet})
   const desk=d=>({op:'sync',seat:'desk',id:d.id,token:d.token})
   await Promise.all([send(pad(p,'YWJj')),send(pad(q,'eHl6'))])
   assert.equal((await send(desk(a))).packet,'YWJj')
   assert.equal((await send(desk(b))).packet,'eHl6')
   await send({...desk(a),id:b.id},410)
   await send({...pad(p,'AA=='),seat:'desk'},410)
   await send({...pad(p,'AA=='),seat:'unexpected'},400)
   const reconnect={...scan(a),token:p.grant}
   await send(reconnect)
   await send(pad(p,'YWJj'),410)
   assert.equal((await send(desk(a))).packet,null)
   await send({...desk(b),op:'close'})
   await send(pad(q,'YWJj'),410)
   const c=create()
   await send(c)
   db.run('UPDATE phone_links SET expires=0 WHERE id=?',[c.id])
   await send(scan(c),410)
   await send(create())
   assert.equal(db.all('SELECT * FROM phone_links WHERE id=?',[c.id]).length,0)
   assert.deepEqual(db.all('SELECT * FROM tour_counts',[]),[])
 }finally{close()}
})
