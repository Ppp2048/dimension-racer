import {eventName,record,report} from './store.mjs'

// Only deploy behind Sites' authenticated identity headers. The public game
// does not read identity. There is no public stats read API.
function connect(binding){
  return {
    async run(sql,args){await binding.prepare(sql).bind(...args).run()},
    async all(sql,args){return (await binding.prepare(sql).bind(...args).all()).results}
  }
}
export async function countsRoute(request,env){
  const {origin,pathname}=new URL(request.url)
  const headers={'cache-control':'private, no-store','referrer-policy':'no-referrer',
    'content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    'x-content-type-options':'nosniff'}
  const blank=status=>new Response(null,{status,headers})
  if(pathname==='/tour-stats'){
    if(request.method!=='POST')return blank(405)
    if(request.headers.get('origin')!==origin)return blank(403)
    const kind=eventName(request.headers.get('x-tour-count'))
    if(!kind||Number(request.headers.get('content-length')||0)!==0||request.headers.has('transfer-encoding'))return blank(400)
    if(request.body&&!(await request.body.getReader().read()).done)return blank(400)
    await record(connect(env.DB),kind)
    return blank(204)
  }
  if(pathname!=='/creator'&&pathname!=='/creator/download')return null
  if(request.method!=='GET')return blank(405)
  if(!request.headers.get('oai-authenticated-user-id')){
    return new Response(null,{status:302,headers:{...headers,location:'/signin-with-chatgpt?return_to='+encodeURIComponent(pathname)}})
  }
  const owner=env.TOUR_CREATOR_EMAIL?.trim().toLowerCase()
  if(!owner||request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()!==owner)return blank(403)
  const download=pathname.endsWith('/download')
  if(download)headers['content-disposition']='attachment; filename="dimension-racer-totals.html"'
  headers['content-type']='text/html; charset=utf-8'
  return new Response(await report(connect(env.DB),Date.now(),download?'download':'live'),{headers})
}
