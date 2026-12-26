// SQLite locally and D1 on Sites. Use a single monotonic snapshot per visit
// so retries, the visibility handler and out-of-order requests cannot add plays.
import {chapters,labels} from '../../chapters.mjs'
import {dashboard} from './view.mjs'
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const integer=(n,min=0,max=1e7)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const list=(a,n)=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length&&a.every(i=>integer(i,0,n-1))
const keys='browser,cars,id,laps,pauses,revision,sections,swaps,tests,worlds'
export function valid(x){
  if(!x||Object.keys(x).sort().join(',')!==keys)return false
  const {id,browser,revision,worlds,cars,laps,tests,pauses,swaps,sections}=x
  if(![id,browser].every(v=>typeof v==='string'&&uuid.test(v))||!integer(revision,1)||
    ![laps,tests,pauses,swaps].every(n=>integer(n,0,99999))||
    !list(worlds,chapters.length)||!list(cars,labels.length)||!!cars.length!==!!worlds.length||
    (laps&&worlds.length!==chapters.length)||!Array.isArray(sections)||sections.length>201*chapters.length)return false
  const seen=new Set()
  for(const row of sections){
    if(!Array.isArray(row)||row.length!==5)return false
    const [world,segment,n,slow,worst]=row,key=201*world+segment
    if(!worlds.includes(world)||!integer(segment,-1,199)||!integer(n,1)||!integer(slow,0,n)||
        !integer(worst,0,30000)||!!slow!==(worst>=80)||seen.has(key))return false
    seen.add(key)
  }
  return true
}
export const limit=48000
export async function record(db,x,now=Date.now()){
  if(!valid(x))return false
  const data=[x.id,x.browser,now,x.revision,Number(!!x.cars.length),x.laps,x.tests,x.pauses,x.swaps,
    JSON.stringify(x.cars),JSON.stringify(x.worlds),JSON.stringify(x.sections)]
  await db.run(`INSERT INTO tour_visits VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(visit) DO UPDATE SET revision=excluded.revision,played=excluded.played,
    laps=excluded.laps,tests=excluded.tests,pauses=excluded.pauses,swaps=excluded.swaps,
    cars=excluded.cars,worlds=excluded.worlds,sections=excluded.sections
    WHERE excluded.browser=tour_visits.browser AND excluded.revision>tour_visits.revision`,data)
  if(x.revision===1)await db.run('DELETE FROM tour_visits WHERE started < ?',[now-30*86400000])
  return true
}
export async function summary(db,since){
  const rows=sql=>db.all(sql,[since])
  const [totals]=await rows(`WITH visitors AS (
    SELECT browser,count(*) views,sum(played) drives,sum(laps) laps,sum(tests) tests,
      sum(swaps) swaps,sum(pauses) pauses,
      count(DISTINCT CASE WHEN played THEN started/86400000 END) days
    FROM tour_visits WHERE started>=? GROUP BY browser)
    SELECT count(*) visitors,total(views) views,total(drives) drives,total(drives>0) players,
      total(drives>1) repeat,total(days>1) returners,total(laps>0) finishers,total(laps) laps,
      total(tests) tests,total(swaps) swaps,total(pauses) pauses FROM visitors`)
  const count=column=>rows(`SELECT j.value item,count(*) drives,count(DISTINCT v.browser) players
     FROM tour_visits v,json_each(v.${column}) j WHERE v.started>=? GROUP BY j.value`)
  const cars=await count('cars'),worlds=await count('worlds')
  const sections=await rows(`WITH stretches AS (
    SELECT json_extract(j.value,'$[0]') world,json_extract(j.value,'$[1]') segment,
      json_extract(j.value,'$[2]') n,json_extract(j.value,'$[3]') slow,json_extract(j.value,'$[4]') worst
    FROM tour_visits v,json_each(v.sections) j WHERE v.started>=?)
    SELECT world,segment,sum(n) frames,sum(slow) hitches,max(worst) peak,count(*) drives
    FROM stretches GROUP BY world,segment HAVING sum(slow)>0 ORDER BY hitches DESC,peak DESC`)
  return {totals,cars,worlds,sections}
}
export async function report(db,now=Date.now()){
  const ranges=[]
  for(const days of [1,7,30])ranges.push(await summary(db,(Math.floor(now/86400000)+1-days)*86400000))
  return dashboard(ranges,new Date(now))
}

// The Sites Worker calls this before static asset handling. Never map identity
// from browser headers on the Node server. Sites supplies the trusted ID.
export async function sitesInsights(request,env){
  const url=new URL(request.url)
  if(!['/creator','/tour-stats'].includes(url.pathname))return null
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
  const empty=status=>new Response(null,{status,headers})
  if(url.pathname==='/creator'){
    if(request.method!=='GET'||!env.CREATOR_ID||request.headers.get('oai-authenticated-user-id')!==env.CREATOR_ID)return empty(403)
    const html=await report({all:async(sql,args)=>(await env.DB.prepare(sql).bind(...args).all()).results})
    return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8',
      'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"}})
  }
  if(request.method!=='POST'||request.headers.get('origin')!==url.origin||
    request.headers.get('content-type')!=='application/json')return empty(403)
  if(!request.body||Number(request.headers.get('content-length'))>limit)return empty(413)
  let size=0,body=''
  for await(const chunk of request.body){
    size+=chunk.length
    if(size>limit)return empty(413)
    body+=new TextDecoder().decode(chunk)
  }
  let payload
  try{payload=JSON.parse(body)}catch{return empty(400)}
  const ok=await record({run:(sql,args)=>env.DB.prepare(sql).bind(...args).run()},payload)
  return empty(ok?204:400)
}
