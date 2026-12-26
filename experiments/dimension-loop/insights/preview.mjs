import {readFileSync,existsSync,statSync,createReadStream} from 'node:fs'
import {extname,resolve} from 'node:path'
import {createServer} from 'node:http'
import {database} from './local.mjs'
import site from '../.site-build/dist/server/index.js'

const root=resolve(import.meta.dirname,'../.site-build/dist/client')
export async function preview(){
const db=database(':memory:')
for(const sql of readFileSync(new URL('./drizzle/0002_pairing.sql',import.meta.url),'utf8').split('--> statement-breakpoint'))db.run(sql,[])
const env={DB:{prepare:sql=>({bind:(...args)=>({first:()=>db.all(sql,args)[0],run:()=>db.run(sql,args),all:()=>({results:db.all(sql,args)})})})}}
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.css':'text/css','.mp4':'video/mp4','.jpg':'image/jpeg','.webp':'image/webp','.wav':'audio/wav','.txt':'text/plain'}
const srv=createServer(async(req,res)=>{
 const url=new URL(req.url,base)
 let path=url.pathname
 if(path.endsWith('/'))path+='index.html'
 const file=resolve(root,'.'+path)
 if((file.startsWith(root+'\\')||file.startsWith(root+'/'))&&existsSync(file)&&statSync(file).isFile()){
   res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'})
   createReadStream(file).pipe(res);return
 }
 const chunks=[]
 for await(const chunk of req)chunks.push(chunk)
 const r=await site.fetch(new Request(url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined}),env)
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))
})
await new Promise(done=>srv.listen(0,'127.0.0.1',done))
const base='http://127.0.0.1:'+srv.address().port
return {base,db,close(){srv.close();db.close()}}
}
