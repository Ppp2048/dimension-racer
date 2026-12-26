import {DatabaseSync} from 'node:sqlite'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {limit,record,report} from './store.mjs'

export function database(path){
  const file=new DatabaseSync(path)
  const schema=readFileSync(new URL('../drizzle/0000_tour.sql',import.meta.url),'utf8')
  file.exec(schema)
  return {
    run:(sql,args)=>file.prepare(sql).run(...args),
    all:(sql,args)=>file.prepare(sql).all(...args),
    close:()=>file.close()
  }
}

// The report lives outside every HTTP document root. Access is through the
// creator's local file permissions. There is no local dashboard endpoint.
export async function collector(port,test){
  const folder=resolve(import.meta.dirname,'..',test?'test-results/stats-preview':'.local-insights')
  mkdirSync(folder,{recursive:true})
  const db=database(resolve(folder,'tour.sqlite'))
  const save=async()=>writeFileSync(resolve(folder,'dashboard.html'),await report(db))
  await save()
  let pending
  return async(req,res)=>{
    const finish=code=>{res.writeHead(code,{'Cache-Control':'no-store'});res.end()}
    const host='127.0.0.1:'+port
    if(req.method!=='POST'||req.headers.host!==host||req.headers.origin!=='http://'+host||
       req.headers['content-type']!=='application/json')return finish(403)
    if(Number(req.headers['content-length'])>limit)return finish(413)
    let size=0,body=''
    try{
      for await(const chunk of req){
        size+=chunk.length
        if(size>limit)return finish(413)
        body+=chunk
      }
      if(!await record(db,JSON.parse(body)))return finish(400)
      if(!pending)pending=setTimeout(()=>{
        pending=undefined
        save().catch(()=>console.warn('Could not refresh the local Tour report'))
      },500)
      finish(204)
    }catch(error){finish(error instanceof SyntaxError?400:500)}
  }
}
