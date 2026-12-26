import {dashboard} from './view.mjs'

export const eventName=value=>value==='open'||value==='play'?value:null
const day=now=>new Date(now).toISOString().slice(0,10)

export async function record(db,event,now=Date.now()){
  if(!eventName(event))throw new TypeError('Unknown counter')
  await db.run(`INSERT INTO tour_counts(day,opens,plays) VALUES(?,?,?)
    ON CONFLICT(day) DO UPDATE SET opens=opens+excluded.opens,plays=plays+excluded.plays`,
    [day(now),Number(event==='open'),Number(event==='play')])
}

export async function report(db,now=Date.now(),mode='live'){
  const totals=await db.all('SELECT coalesce(sum(opens),0) opens,coalesce(sum(plays),0) plays FROM tour_counts',[])
  const days=await db.all('SELECT day,opens,plays FROM tour_counts WHERE day BETWEEN ? AND ? ORDER BY day DESC',
    [day(now-29*86400000),day(now)])
  return dashboard(totals[0],days,now,mode)
}
