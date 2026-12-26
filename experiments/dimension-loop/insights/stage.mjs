// Produce a self-contained public distribution. No git operations or publishing here.
import {readFileSync,readdirSync,writeFileSync,mkdirSync,statSync,existsSync} from 'node:fs'
import {resolve,relative,dirname,extname} from 'node:path'
import {createHash} from 'node:crypto'
import {chapters} from '../chapters.mjs'
import {modelFile} from '../policy.mjs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'

const tour=resolve(import.meta.dirname,'..')
const root=resolve(tour,'..')
const out=resolve(tour,'.site-build')
const manifest=JSON.parse(readFileSync(resolve(out,'.openai/hosting.json')))
const packed=JSON.parse(readFileSync(resolve(tour,'.packed/index.json')))
const shared=resolve(root,'wilds-journey/dist')
const paper=resolve(root,'04-unfinished-world/dist')
const read=file=>readFileSync(file,'utf8')
assert.match(read(resolve(shared,'engines.mjs')),/export const supplied=\{\}/,'Build with TOUR_SHARED_AUDIO=1 first')
assert.equal(readdirSync(resolve(shared,'motors/audio')).length,16)
assert.ok(manifest.project_id)
const files=new Map()
function put(path,body){
  assert.ok(!path.includes('..')&&!path.startsWith('/')&&!files.has(path),path)
  files.set(path,Buffer.from(body))
}
const json=data=>JSON.stringify(data,null,2)+'\n'
const seen=new Map(),aliases={},paths=new Set()
function asset(url,bytes){
  if(paths.has(url))return
  assert.ok(/^\/[\w.\/-]+$/.test(url),url)
  paths.add(url)
  const ext=extname(url)
  if(!['.mjs','.js','.css','.html'].includes(ext)){
    const key=createHash('sha256').update(bytes).digest('hex')+ext
    if(seen.has(key)){aliases[url]=seen.get(key);return}
    seen.set(key,url)
  }
  assert.ok(bytes.length<25*1024*1024,url)
  put('client'+url,bytes)
}

function copy(file,url){
  const name=relative(root,file).replaceAll('\\','/')
  const row=packed[name]
  let bytes=readFileSync(file)
  if(modelFile(file)){
    assert.ok(row&&row.mtime===statSync(file).mtimeMs&&row.source===bytes.length,'Build models first '+name)
    const encoded=readFileSync(resolve(tour,'.packed',row.name))
    assert.equal(encoded.length,row.bytes)
    // Static hosting cannot set the custom stride or gzip headers. These
    // binary data tables use the verified, ordinary byte-stream path.
    if(row.codec==='gzip')assert.ok(gunzipSync(encoded).equals(bytes))
    else if(!row.stride)bytes=encoded
  }
  if(url.endsWith('.js'))assert.ok(!bytes.includes('wake-up-to-reality-'),'Use a checkout without private narration')
  asset(url,bytes)
}
for(const name of ['host.mjs','chapters.mjs','phone/desktop.css','phone/desktop.mjs','skyline.mp4','skyline-portrait.mp4','skyline.jpg','skyline-portrait.jpg'])copy(resolve(tour,name),'/'+name)
for(const name of ['online.mjs','QR-NOTICE.txt'])copy(resolve(tour,'phone',name),'/phone/'+name)
copy(resolve(tour,'phone/node_modules/qrcode-generator/dist/qrcode.mjs'),'/phone/qr.mjs')
for(const name of ['pad.css','pad.mjs','pad.svg','fullscreen.mjs'])copy(resolve(tour,'phone',name),'/pad/'+name)
asset('/pad/index.html',read(resolve(tour,'phone/pad.html'))
  .replace('<html lang="en">','<html lang="en" data-online><meta name="referrer" content="no-referrer">')
  .replaceAll('"/pad.','"/pad/pad.'))
const home=read(resolve(tour,'index.html')).replace('<html lang="en">','<html lang="en" data-plays data-online>')
  .replace('Join the same trusted Wi-Fi as your laptop. Scan the code with your phone camera and open the link.',
    'Scan with your phone camera and open the link. For the fastest response, use the same Wi-Fi. Keep the code private.')
  .replace('</style>','.tour-info{display:block;margin-top:12px;font-size:13px;color:inherit}</style>')
  .replace('  </dialog>\n</main>','    <a class="tour-info" href="/credits/" target="_blank" rel="noopener">Credits &amp; privacy</a>\n  </dialog>\n</main>')
assert.ok(home.includes('data-plays')&&home.includes('Credits &amp; privacy'))
asset('/index.html',home)
const list=dir=>readdirSync(dir,{recursive:true}).map(name=>name.replaceAll('\\','/')).filter(name=>statSync(resolve(dir,name)).isFile())
for(const [dir,prefix] of [[shared,'wilds'],[paper,'paper']]){
  for(const name of list(dir)){
    if(name.startsWith('assets/wake-up-to-reality-'))continue
    assert.match(name,/\.(?:css|m?js|html|wasm|glb|jpg|webp|png|wav|bin|txt|woff2)$/)
    const url='/'+prefix+'/'+name
    copy(resolve(dir,name),url)
    if(name!=='index.html'&&!paths.has('/'+name))aliases['/'+name]??=aliases[url]||url
  }
}
for(const [id,folder] of chapters){
  if(['wilds','paper'].includes(id))continue
  const base='/'+id+'/'
  asset(base+'index.html',read(resolve(shared,'index.html')).replaceAll('./assets/','/wilds/assets/'))
  if(id!=='valdora'){
    const dir=resolve(root,folder,'public')
    for(const name of list(dir)){
      if(!/\.(?:webp|jpg|png|bin|hdr|glb|txt)$/.test(name)||/^(?:car|porsche|gt)\.glb$|^(?:approach|valley|grid)\.jpg$/.test(name))continue
      copy(resolve(dir,name),base+name)
    }
  }
  for(const name of list(shared)){
    const dest=base+name
    if(!paths.has(dest))aliases[dest]=aliases['/wilds/'+name]||'/wilds/'+name
  }
}
asset('/credits/index.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Credits and privacy · Dimension Racer</title>
<style>body{max-width:42em;margin:8vh auto;padding:5%;background:#0d1015;color:#e5edf7;font:17px/1.6 system-ui}a{color:#ff917b}li{margin:8px 0}</style>
<a href="/">Dimension Racer</a><h1>Credits and privacy</h1>
<p>The game counts visible page opens and first drives automatically. Its report stores daily totals only. A reload can count again.
The counter uses no player IDs, cookies, or driving history. Game preferences are saved on your device.</p>
<p>Phone pairing uses a short-lived code and a direct browser connection when possible.
If needed, the Site relays encrypted controller updates. Pairing data expires after inactivity and is cleared on disconnect or a later pairing request.</p>
<h2>Game credits</h2><ul>
<li><a href="/phone/QR-NOTICE.txt">QR Code Generator</a></li>
<li><a href="/wilds/THIRD_PARTY_NOTICES.txt">Valdora, vehicles, libraries and rendering</a></li>
<li><a href="/wilds/motors/ENGINE-CREDITS.txt">Engine recordings</a></li>
<li><a href="/wilds/ZONDA-CREDITS.txt">Zonda R model</a></li>
<li><a href="/celestial/NOTICES.txt">Celestial Divide</a></li>
<li><a href="/glitched/NOTICES.txt">Glitched Reality</a></li>
<li><a href="/paper/THIRD_PARTY_NOTICES.txt">Unfinished World</a></li>
<li><a href="/ages/NOTICES.txt">Lost Ages</a></li></ul></html>`)
for(const name of Object.keys(aliases)){
  if(files.has('client'+name))delete aliases[name]
  else assert.ok(files.has('client'+aliases[name]),'Unresolved route '+name)
}
put('.openai/hosting.json',json({...manifest,d1:'DB',r2:null}))
put('aliases.json',json(aliases))
put('.gitignore','dist/\nnode_modules/\n')
put('.gitattributes','* -text\n')
put('package.json',json({name:'dimension-racer-tour',private:true,type:'module',scripts:{build:'node build.mjs'}}))
for(const name of ['worker.mjs','store.mjs','view.mjs','drizzle/0001_counts.sql','drizzle/0002_pairing.sql'])put(name,read(resolve(import.meta.dirname,name)))
put('link-worker.mjs',read(resolve(tour,'phone/link-worker.mjs')))
put('build.mjs',read(resolve(import.meta.dirname,'build-site.mjs')))
put('drizzle/meta/_journal.json',json({version:'7',dialect:'sqlite',entries:[{idx:0,version:'6',when:1798156800000,tag:'0001_counts',breakpoints:true},
  {idx:1,version:'6',when:1798329600000,tag:'0002_pairing',breakpoints:true}]}))
if(existsSync(resolve(out,'client')))for(const name of list(resolve(out,'client')))assert.ok(files.has('client/'+name),'Use a clean release directory or review obsolete file '+name)
for(const [name,bytes] of files){
  if(/\.(?:m?js|json|html|css|txt)$/.test(name)){
    assert.ok(!/[A-Za-z]:[\\/]Users[\\/]|BEGIN [\w ]*PRIVATE KEY|wake-up-to-reality|fleet\/local-audio|ghp_[\w]{25}/i.test(bytes.toString()),'Review '+name)
  }
  const dest=resolve(out,name)
  mkdirSync(dirname(dest),{recursive:true})
  writeFileSync(dest,bytes)
}
console.log(files.size,'files',seen.size,'distinct assets',Object.keys(aliases).length,'aliases',Math.round([...files.values()].reduce((n,b)=>n+b.length,0)/1048576),'MiB')
