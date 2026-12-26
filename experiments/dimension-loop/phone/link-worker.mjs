// Temporary rendezvous and encrypted fallback mailbox for one pair.
// No pairing data is sent to tour_counts or served by a public read route.
const isKey=x=>typeof x==='string'&&/^[\da-f]{32}$/.test(x)
async function digest(token){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}
export async function pairing(request,env){
  const url=new URL(request.url)
  if(url.pathname!=='/phone/link')return null
  const reply=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'private, no-store'}})
  if(request.method!=='POST'||request.headers.get('origin')!==url.origin)return reply({},403)
  const size=Number(request.headers.get('content-length'))
  if(request.headers.get('content-type')!=='application/json'||size<2||size>20000)return reply({},400)
  const data=await request.json().catch(()=>null)
  if(!data||!isKey(data.id)||!isKey(data.token))return reply({},400)
  const {id,op,grant,epoch,seat,packet}=data
  const db=env.DB,now=Date.now(),hash=await digest(data.token)
  const sql=(q,...args)=>db.prepare(q).bind(...args)
  let row
  if(op==='create'&&isKey(grant)){
    await sql('DELETE FROM phone_links WHERE expires<=?',now).run()
    row=await sql(`INSERT OR IGNORE INTO phone_links (id,desk_key,invite,expires)
      VALUES (?,?,?,?) RETURNING expires`,id,hash,await digest(grant),now+120000).first()
  }else if(op==='join'&&isKey(grant)&&isKey(epoch)&&grant!==data.token){
    // Rotate the ticket atomically, including on a phone tab refresh.
    row=await sql(`UPDATE phone_links SET pad_key=?,invite=NULL,epoch=?,desk=NULL,pad=NULL,
      desk_at=0,pad_at=0,expires=? WHERE id=? AND expires>? AND (invite=? OR pad_key=?)
      RETURNING epoch`,await digest(grant),epoch,now+120000,id,now,hash,hash).first()
  }else if(op==='close'){
    await sql('DELETE FROM phone_links WHERE id=? AND desk_key=?',id,hash).run()
    return reply({})
  }else if(op==='sync'&&(seat==='desk'||seat==='pad')){
    const other=seat==='desk'?'pad':'desk'
    const fields=`epoch,${other} AS packet,${other}_at AS stamp`
    const guard=`id=? AND ${seat}_key=? AND expires>?`
    if(packet!==undefined){
      if(!isKey(epoch)||typeof packet!=='string'||packet.length>18000||!/^[A-Za-z0-9+/=]+$/.test(packet))return reply({},400)
      const renew=seat==='desk'?',expires=?':''
      row=await sql(`UPDATE phone_links SET ${seat}=?,${seat}_at=?${renew}
        WHERE ${guard} AND epoch=? RETURNING ${fields}`,
        packet,now,...(renew?[now+120000]:[]),id,hash,now,epoch).first()
    }
    // The peer may have just refreshed and rotated the generation.
    row??=await sql(`SELECT ${fields} FROM phone_links WHERE ${guard}`,id,hash,now).first()
    if(row)return reply({epoch:row.epoch,packet:row.packet,age:now-row.stamp})
  }else return reply({},400)
  return row?reply(row):reply({},410)
}
