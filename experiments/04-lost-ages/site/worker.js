// Serves the packed game. A repeated file answers with the one stored copy.
const aliases={}
// Introduces a phone to the game that shows its code. Nothing they send each
// other afterwards passes through here. Needs a D1 database bound as DB.
const CODE=/^[A-HJ-NP-Z2-9]{10}$/,ID=/^[0-9a-f-]{36}$/,HOUR=3600000
let ready
const table=db=>ready??=db.prepare('CREATE TABLE IF NOT EXISTS phone_links (code TEXT PRIMARY KEY, offer TEXT, offer_id TEXT, answer TEXT, answer_id TEXT, until INTEGER NOT NULL)').run().catch(e=>{ready=null;throw e})
const say=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json','cache-control':'no-store'}})
async function link(request,env){
  if(request.method!=='POST')return say({},405)
  const from=request.headers.get('origin')
  if(from&&from!==new URL(request.url).origin)return say({},403)
  if(!env.DB)return say({},503)
  const raw=await request.text()
  if(raw.length>16000)return say({},413)
  let m;try{m=JSON.parse(raw)}catch{}
  const text=x=>typeof x==='string'&&x.startsWith('v=0')&&x.length<15000
  if(!m||!CODE.test(m.code)||!['game','pad'].includes(m.side)||m.id!==undefined&&!ID.test(m.id))return say({},400)
  await table(env.DB)
  const now=Date.now(),sql=(q,...a)=>env.DB.prepare(q).bind(...a)
  if(m.side==='game'){
    if(text(m.answer)&&m.id)await sql('UPDATE phone_links SET answer=?,answer_id=? WHERE code=? AND offer_id=?',m.answer,m.id,m.code,m.id).run()
    const row=await sql('SELECT offer,offer_id,until FROM phone_links WHERE code=?',m.code).first()
    // Write only to open a code or to keep it, not on every question.
    if(!row||row.until<now+HOUR){
      await sql('INSERT INTO phone_links (code,until) VALUES (?,?) ON CONFLICT(code) DO UPDATE SET until=excluded.until',m.code,now+2*HOUR).run()
      await sql('DELETE FROM phone_links WHERE until<?',now).run()
    }
    return say({offer:row?.offer||null,id:row?.offer_id||null})
  }
  if(!m.id)return say({},400)
  if(m.offer!==undefined){
    if(!text(m.offer))return say({},400)
    const done=await sql('UPDATE phone_links SET offer=?,offer_id=?,answer=NULL,answer_id=NULL WHERE code=? AND until>? RETURNING code',m.offer,m.id,m.code,now).first()
    return done?say({}):say({},404)
  }
  const row=await sql('SELECT answer,answer_id FROM phone_links WHERE code=? AND until>?',m.code,now).first()
  return row?say({answer:row.answer_id===m.id?row.answer:null}):say({},404)
}
export default {
  async fetch(request,env){
    const url=new URL(request.url)
    if(url.pathname==='/phone-link')return link(request,env).catch(()=>say({},500))
    if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405})
    let path
    try{path=decodeURIComponent(url.pathname)}catch{return new Response(null,{status:400})}
    if(Object.hasOwn(aliases,path))return env.ASSETS.fetch(new Request(new URL(encodeURI(aliases[path]),url),request))
    return env.ASSETS.fetch(request)
  }
}
