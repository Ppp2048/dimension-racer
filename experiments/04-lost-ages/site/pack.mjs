// Pack the built game into one site: the garage at /, each world in its own folder.
// Only built files go in, never the source.   node site/pack.mjs OUT [folder that holds the checkouts]
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {createHash} from 'node:crypto'
import {cpSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,statSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {extname,join,resolve} from 'node:path'
import {packer} from './meshes.mjs'
const run=promisify(execFile),here=import.meta.dirname
const out=resolve(process.argv[2]||'site-build'),root=resolve(process.argv[3]||join(here,'../../../..'))
if(existsSync(out)&&readdirSync(out).length)throw Error('Choose an empty folder: '+out)
const apps={
 garage:['dimension-lost/experiments/04-lost-ages/garage'],
 alpine:['alpine-strada/experiments/01-alpine-strada','--config','series.config.mjs'],
 celestial:['long-celestial/experiments/02-celestial-divide'],
 glitch:['dimension-racer/experiments/03-glitched-reality'],
 paper:['paper/experiments/04-unfinished-world'],
 desert:['dimension-lost/experiments/04-lost-ages'],
 wilds:['wilds/experiments/wilds-journey']
}
const shared={VITE_GARAGE_URL:'/',VITE_ALPINE_URL:'/alpine/',VITE_CELESTIAL_URL:'/celestial/',VITE_GLITCH_URL:'/glitch/',
 VITE_PAPER_URL:'/paper/',VITE_LOST_AGES_URL:'/desert/',VITE_WILDS_URL:'/wilds/',VITE_PHONE_RELAY:'direct'}
const temp=mkdtempSync(join(tmpdir(),'drift-site-'))
// Leave nothing behind, also when a build fails or is stopped.
process.on('exit',()=>rmSync(temp,{recursive:true,force:true}))
for(const signal of ['SIGINT','SIGTERM','SIGHUP'])process.on(signal,()=>process.exit(1))
const build=async([id,[dir,...args]])=>{
 const cwd=join(root,dir),env={...process.env,...shared}
 if(id==='glitch')env.VITE_LOST_AGES_URL='/paper/' // Its black hole opens onto the Unfinished World.
 await run('npx',['--no-install','vite','build',...args,'--base=./','--outDir',join(temp,id),'--emptyOutDir'],{cwd,env,maxBuffer:1e8})
}
const list=Object.entries(apps)
for(let i=0;i<list.length;i+=3)await Promise.all(list.slice(i,i+3).map(build))
// Every world carries the same cars. Keep one copy and send the other addresses to it.
const seen=new Map(),aliases={},put=[]
for(const [id] of list)for(const name of readdirSync(join(temp,id),{recursive:true})){
 const file=join(temp,id,name)
 // Hidden files are settings, or the ._ companions macOS leaves on some drives.
 if(!statSync(file).isFile()||name.endsWith('.map')||/(^|[\\/])\./.test(name))continue
 const url=(id==='garage'?'/':'/'+id+'/')+name.replaceAll('\\','/'),bytes=readFileSync(file)
 if(bytes.length>=25*1024*1024)throw Error('Over the 25 MB limit for one file: '+url)
 if(!['.html','.js','.mjs','.css'].includes(extname(name))&&bytes.length>20000){
  const key=createHash('sha256').update(bytes).digest('hex')+extname(name)
  if(seen.has(key)){aliases[url]=seen.get(key);continue}
  seen.set(key,url)
 }
 put.push([url,file,bytes.length])
}
// The page a phone opens after it scans the code.
const pad=join(temp,'pad');mkdirSync(pad)
writeFileSync(join(pad,'index.html'),readFileSync(join(here,'../garage/phone.html'),'utf8').replace('<html ','<html data-direct ').replaceAll('/font.woff2','./font.woff2'))
cpSync(join(here,'../series/direct.js'),join(pad,'direct.js'))
cpSync(join(here,'../series/fonts/barlow-condensed-latin-800-italic.woff2'),join(pad,'font.woff2'))
for(const name of readdirSync(pad).filter(n=>!n.startsWith('._')))put.push(['/pad/'+name,join(pad,name),statSync(join(pad,name)).size])
// Models are stored packed. series/own-process.mjs gives every world the means to read them.
const packModel=await packer(join(root,apps.desert[0],'package.json'))
let saved=0
for(const item of put){
 const [url,file]=item,to=join(out,'client',url)
 mkdirSync(join(to,'..'),{recursive:true})
 if(!url.endsWith('.glb')){cpSync(file,to);continue}
 const bytes=packModel(readFileSync(file))
 writeFileSync(to,bytes);saved+=item[2]-bytes.length;item[2]=bytes.length
}
mkdirSync(join(out,'server'),{recursive:true})
writeFileSync(join(out,'server/index.js'),readFileSync(join(here,'worker.js'),'utf8').replace('const aliases={}',()=>'const aliases='+JSON.stringify(aliases)))
const mb=put.reduce((n,p)=>n+p[2],0)/1e6
console.log(put.length+' files, '+mb.toFixed(0)+' MB, '+Object.keys(aliases).length+' repeats left out, '+(saved/1e6).toFixed(0)+' MB saved on models, biggest '+(Math.max(...put.map(p=>p[2]))/1e6).toFixed(1)+' MB')
