import {createServer} from 'node:http'
import {createReadStream,existsSync,statSync,readFileSync} from 'node:fs'
import {relative,resolve,extname,sep} from 'node:path'
import {spawnSync} from 'node:child_process'
import {modelFile} from './policy.mjs'
import {chapters} from './chapters.mjs'
import {installTakes} from './install-takes.mjs'

const here=import.meta.dirname
const root=resolve(here,'../..')
const [action='serve',...ids]=process.argv.slice(2)
const dirs=new Map(chapters.map(([id,folder])=>[id,resolve(here,'..',id==='paper'?folder:'wilds-journey','dist')]))
const art=new Map(chapters.filter(([id])=>['celestial','glitched','ages'].includes(id))
  .map(([id,folder])=>[id,resolve(here,'..',folder,'public')]))
function run(cwd,...args){
  const task=spawnSync(process.execPath,args,{cwd,stdio:'inherit'})
  if(task.status!==0)throw task.error??Error('Failed in '+cwd)
}
if(action==='build'){
  for(const id of ids)if(!dirs.has(id))throw Error('Unknown chapter '+id)
  const selected=new Set(ids.length?ids.map(id=>id==='paper'?'paper':'wilds'):['wilds','paper'])
  for(const [id,folder] of chapters){
    if(!selected.has(id))continue
    console.log('Building',id)
    const cwd=resolve(here,'..',folder)
    if(id==='wilds'){
      run(resolve(here,'../03-glitched-reality'),'prepare.mjs')
      run(cwd,'prepare.mjs')
    }
    const vite=resolve(root,'node_modules/vite/bin/vite.js')
    run(cwd,vite,'build','--base=./','--assetsInlineLimit','0')
    if(id==='wilds')installTakes(dirs.get(id))
  }
  run(here,'meshpack.mjs')
}else if(action==='serve'){
  const port=Number(ids[0]||5270)
  const mode=process.env.TOUR_STATS
  const collect=await (await import('./insights/local.mjs')).collector(port,mode==='test')
  const index=resolve(here,'.packed/index.json')
  if(!existsSync(index))throw Error('Pack Tour models first: node experiments/dimension-loop/run.mjs build')
  let packed={},stamp
  function variant(file,info){
    const time=statSync(index,{throwIfNoEntry:false})?.mtimeMs
    if(time!==stamp){
      packed=time?JSON.parse(readFileSync(index,'utf8')):{}
      stamp=time
    }
    const row=packed[relative(resolve(here,'..'),file).split(sep).join('/')]
    if(row&&row.mtime===info.mtimeMs&&row.source===info.size&&statSync(resolve(here,'.packed',row.name),{throwIfNoEntry:false})?.size===row.bytes)return row
  }
  for(const [id,dir] of dirs)if(!existsSync(resolve(dir,'index.html')))throw Error('Build '+id+' first')
  const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',wasm:'application/wasm',
    glb:'model/gltf-binary',woff2:'font/woff2',jpg:'image/jpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml',mp4:'video/mp4',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg'}
  function locate(path){
    if(path==='/')return resolve(here,'index.html')
    if(/^\/skyline(?:-portrait)?\.(?:mp4|jpg)$/.test(path)){
      const file=resolve(here,path.slice(1))
      return existsSync(file)?file:undefined
    }
    if(['/midnight.mp4','/midnight.jpg','/host.mjs','/chapters.mjs','/phone/desktop.mjs','/phone/desktop.css'].includes(path))return resolve(here,path.slice(1))
    if(path.includes('\\')||path.includes(':')||path.includes('..')||path.includes('\0'))return
    const [,id,...parts]=path.split('/')
    const dir=dirs.get(id)
    // Some existing Jolt resources are rooted at /models and /audio.
    for(const base of dir?[dir,art.get(id)].filter(Boolean):[dirs.get('wilds'),dirs.get('paper')]){
      const file=resolve(base,dir?parts.join('/')||'index.html':path.slice(1))
      if(file.startsWith(base+sep)&&statSync(file,{throwIfNoEntry:false})?.isFile())return file
    }
  }
  // Each local site can have its own Chrome renderer process. Avoid blocking
  // the current driver's main thread on the next world's first WebGL draw.
  const serve=(req,res)=>{
    if(collect&&mode==='test')res.setHeader('X-Tour-Stats','test')
    if(collect&&req.url==='/tour-stats')return void collect(req,res)
    if(req.url?.split('?')[0]==='/'&&req.method==='GET'){
      const html=readFileSync(resolve(here,'index.html'),'utf8')
      res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'})
      const flags=(workers.length===2?' data-sites':'')+' data-plays'
      res.end(html.replace('<html lang="en">','<html lang="en"'+flags+'>'))
      return
    }
    let file
    try{file=locate(decodeURIComponent(new URL(req.url,'http://localhost').pathname))}catch{}
    if(!file||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end();return}
    const path=new URL(req.url,'http://localhost').pathname
    // The five scenery routes use one Vite build. Share its module URLs and
    // compiled code across frames, while keeping scene-relative art distinct.
    const alias=path.match(/^\/(valdora|ages|glitched|celestial)\/(assets\/[\w.-]+)$/)
    if(alias&&file===resolve(dirs.get('wilds'),alias[2])){
      res.writeHead(302,{Location:'/wilds/'+alias[2],'Cache-Control':'no-cache'}).end()
      return
    }
    const info=statSync(file)
    const row=variant(file,info)
    if(modelFile(file)&&!row){
      res.writeHead(503,{'Cache-Control':'no-store','Content-Type':'text/plain'})
      res.end('Model missing or stale. Run node experiments/dimension-loop/run.mjs build.')
      return
    }
    const type=mime[extname(file).slice(1)]??'application/octet-stream'
    const tag='"'+(row?.name??info.size+'-'+info.mtimeMs)+'"'
    const fingerprinted=/\-[\w-]{8}\.(js|css|glb|wasm)$/.test(file)
    const headers={'Content-Type':type,ETag:tag,'Cache-Control':fingerprinted&&!row?'private, max-age=3600':'private, no-cache'}
    if(row){
      file=resolve(here,'.packed',row.name)
      if(row.codec==='gzip')headers['Content-Encoding']='gzip'
      if(row.stride){
        headers['X-Meshopt-Stride']=row.stride
        headers['X-Meshopt-Length']=row.source
      }
    }
    if(req.headers['if-none-match']===tag){res.writeHead(304,headers).end();return}
    let range
    if(type==='video/mp4'){
      headers['Accept-Ranges']='bytes'
      // Chrome and Safari seek back to the opening GOP on loop.
      const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
      if(match&&req.method==='GET'&&(!req.headers['if-range']||req.headers['if-range']===tag)){
        const start=match[1]?Number(match[1]):Math.max(0,info.size-Number(match[2]))
        const end=match[1]&&match[2]?Math.min(info.size-1,Number(match[2])):info.size-1
        if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+info.size}).end();return}
        headers['Content-Range']='bytes '+start+'-'+end+'/'+info.size
        range={start,end}
      }
    }
    res.writeHead(range?206:200,{...headers,'Content-Length':range?range.end-range.start+1:row?.bytes??info.size})
    if(req.method==='HEAD')res.end()
    else createReadStream(file,range).on('error',()=>res.destroy()).pipe(res)
  }
  const workers=[]
  const bind=host=>new Promise((ok,fail)=>{
    const server=createServer(serve)
    server.once('error',fail)
    server.listen(port,host,()=>{server.off('error',fail);ok(server)})
  })
  try{
    for(const host of ['127.0.0.2','127.0.0.3'])workers.push(await bind(host))
  }catch(e){
    for(const s of workers)s.close()
    workers.length=0
    console.warn('Using single-site fallback:',e.code)
  }
  const desktop=await bind('127.0.0.1')
  try{
    const {install}=await import('./phone/relay.mjs')
    install(desktop,port)
  }catch(error){
    if(error.code!=='ERR_MODULE_NOT_FOUND')throw error
    console.warn('Keyboard only. Enable Phone with npm ci --prefix experiments/dimension-loop/phone')
  }
  console.log('http://127.0.0.1:'+port+'/',workers.length?'separate chapter sites':'same site')
}else throw Error('Use build [chapter ...] or serve')
