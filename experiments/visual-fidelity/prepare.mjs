import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {renderer} from './pipeline.mjs'
import {edit,adapt} from './patch.mjs'
import {span,chartModule,originalBridge} from './survey.mjs'

const root=process.env.STRADA||'E:/strada-reference'
const text=p=>fs.readFileSync(p,'utf8').replaceAll('\r','')
const hash=b=>createHash('sha256').update(b).digest('hex')
for(const dir of ['work/env','work/public/surface','work/public/models'])fs.mkdirSync(dir,{recursive:true})
// Regenerate only when explicitly requested. The reviewed snapshot is self-contained.
if(process.argv.includes('--refresh')){
const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim()
if(git('rev-parse','HEAD')!=='49c6e860c5370dbeac152e8b1a59f57cb88c219a'||git('status','--porcelain','--','art','src','public','LICENSE'))throw Error('Need clean pinned source')
for(const dir of ['kit/env','kit/public/surface','kit/public/models'])fs.mkdirSync(dir,{recursive:true})
const source=id=>text(root+'/src/'+id+'.js')
const ledger={}
function put(file,src,dst,bytes){
 if(typeof bytes==='string')bytes=bytes.replace(/[ \t]+$/gm,'').trimEnd()+'\n'
 fs.writeFileSync('kit/'+dst,bytes)
 ledger[file]={input:hash(src),runtime:hash(bytes),bytes:Buffer.byteLength(bytes),dst,
    textOnly:typeof src==='string'&&src.replace(/[ \t]+$/gm,'').trimEnd()+'\n'===bytes}
}
function take(id){
 if(id==='chart'||id==='bridge-frames'||ledger['src/'+id+'.js'])return
 if(/^(motor|chassis|drive|damage|race|menu|audio|fleet|duo|traffic|rival|cockpit)$/.test(id))throw Error('Unwanted dependency '+id)
 const file='src/'+id+'.js',src=source(id)
 const body=id==='renderer'?renderer(src):adapt(id,src)
 put(file,src,'env/'+id+'.js',body)
 for(const m of body.matchAll(/from ['"]\.\/([\w-]+)\.js/g))take(m[1])
}
fs.writeFileSync('kit/env/bridge-frames.js',await originalBridge(source('route'))+'\n')
for(const id of ['renderer','warmup','driving-resolution'])take(id)
function asset(file,adapt=b=>b){
 const bytes=fs.readFileSync(root+'/public/'+file)
 if(bytes.length<200)throw Error('Check LFS '+file)
 put('public/'+file,bytes,'public/'+file,adapt(bytes))
}
for(const file of fs.readdirSync(root+'/public/surface')){
 if(!['forte.webp','stella.webp'].includes(file))asset('surface/'+file)
}
for(const k of 'argine bridges cascata falesia ivy lago osservatorio pass pietra promontorio rami sottobosco tunnels villages'.split(' ')){
 asset('models/'+k+'.bin',b=>['bridges','tunnels'].includes(k)?span(b,k==='tunnels'):b)
}
const notice=text('../human-dimension/public/THIRD_PARTY_NOTICES.txt')
if(!notice.includes(text(root+'/LICENSE').trim()))throw Error('Missing MIT notice')
fs.writeFileSync('kit/public/THIRD_PARTY_NOTICES.txt','Dimension Racer · Valdora\nThe MIT attribution below includes the rendering, material and environment adaptations detailed in PROVENANCE.md.\n\n'+notice)
fs.writeFileSync('ledger.json',JSON.stringify(ledger,null,2)+'\n')
}
const ledger=JSON.parse(text('ledger.json'))
for(const {dst,runtime} of Object.values(ledger)){
 const b=fs.readFileSync('kit/'+dst)
 if(hash(b)!==runtime)throw Error('Check LFS or refresh source for '+dst)
 fs.writeFileSync('work/'+dst,b)
}
fs.copyFileSync('kit/env/bridge-frames.js','work/env/bridge-frames.js')
fs.copyFileSync('kit/public/THIRD_PARTY_NOTICES.txt','work/public/THIRD_PARTY_NOTICES.txt')
fs.writeFileSync('work/env/chart.js',chartModule)
fs.copyFileSync('fit.mjs','work/env/fit.mjs')
console.log('Prepared',Object.keys(ledger).length,'pinned inputs')

// Run the previous phase's source composer in our directory, never in its working tree.
await import('../human-dimension/compose.mjs')
for(const [file,changes] of Object.entries({
 'main.ts':[
  ["if(state!=='running')return\n  const elapsed","if(state!=='running'||query.has('studio'))return\n  const elapsed"],
  ["'720P CAP'","'AUTO'"]
 ],
 'scene.ts':[
  ['renderer.shadowMap.enabled=!!pass','renderer.shadowMap.enabled=false'],
  ['landscape(track,pass,grainMap,renderer)','landscape(track,pass,renderer,camera,cameras,current().root,shade,()=>detailed?.telemetry().lit??false)'],
  ['renderer.setPixelRatio(native?1:', 'if(alpine){alpine.resize();return}\n    renderer.setPixelRatio(native?1:'],
  ['if(alpine)alpine.update(camera,p,d,seconds)','if(alpine)alpine.update(d,seconds,snap,draw)'],
  ['if(draw)renderer.render(track,camera)','if(draw&&!alpine)renderer.render(track,camera)'],
  ['alpine=undefined},camera','alpine=undefined;resize()},camera']
 ],
 'index.html':[['<div class="pair" id="modes">','<div class="pair" id="modes" data-world="human">'],
  ['</main>',`<div class="conditions"><label>Light<select id="sky"><option value="afternoon">Afternoon</option><option value="sunset">Sunset</option><option value="journey">Dusk drive</option></select></label>
  <label>Surface<select id="weather"><option value="1">After rain</option><option value="3">Dry</option><option value="2">Rain</option><option value="0">Changing</option></select></label>
  <label>Quality<select id="quality"><option value="0">Auto</option><option value="2">Medium</option><option value="3">High</option></select></label></div></main>`]]
})){
 let code=text('work/'+file)
 for(const [a,b] of changes)code=edit(code,a,b)
 fs.writeFileSync('work/'+file,code)
}
fs.appendFileSync('work/style.css','\n.conditions{display:flex;gap:10px;margin:10px 0}.conditions label{flex:1;min-width:0}.conditions select{display:block;width:100%;padding:6px;font-size:12px}#setup{overflow:auto}\n')
