import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {chartModule} from '../visual-fidelity/survey.mjs'
import {chart} from '../visual-fidelity/world.ts'
import {buildPass} from '../strada-adoption/playable/pass/route.ts'
import {bindJourney,threshold} from './journey.ts'
import {banks} from './catchment.mjs'
const base='../visual-fidelity/'
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','')
const put=(f,s)=>fs.writeFileSync('work/'+f,s)
function patch(file,...changes){
 let text=read('work/'+file)
 for(const [a,b] of changes){
    const result=text.replace(a,b)
    if(result===text)throw Error('Check '+file+' '+a)
    text=result
 }
 put(file,text)
}
for(const f of ['earth','env','public/models','public/surface'])fs.mkdirSync('work/'+f,{recursive:true})
for(const {dst,runtime} of Object.values(JSON.parse(read(base+'ledger.json')))){
 const data=fs.readFileSync(base+'kit/'+dst)
 if(createHash('sha256').update(data).digest('hex')!==runtime)throw Error('Missing reviewed asset '+dst)
 put(dst,data)
}
put('env/fit.mjs',read(base+'fit.mjs'))
put('env/bridge-frames.js',read(base+'kit/env/bridge-frames.js'))
put('env/chart.js',chartModule)
fs.cpSync('work/env','work/earth',{recursive:true})
fs.cpSync('assets','work/public/grove',{recursive:true})
put('public/THIRD_PARTY_NOTICES.txt',read(base+'kit/public/THIRD_PARTY_NOTICES.txt')+
 '\nLiving Wilds · Poly Haven CC0. https://polyhaven.com/license\nfern_02, moss_01, tree_stump_01, single_root, root_cluster_01, bark_brown_02, brick_moss_001, forest_ground_06.\n')
const pass=buildPass(),before=chart(pass.road)
const {portals}=bindJourney(pass.road)
const spans=pass.road.lanes.map((l,i)=>({
 id:l.road.id,start:i?before.edges[i-1].start+(i===1?threshold:0):0,end:i?before.edges[i-1].end:threshold
}))
patch('env/chart.js',[/key=.*\n/,'key='+JSON.stringify(before.key)+',edges='+JSON.stringify(spans)+'\n'])
put('seams.mjs','export const seams='+JSON.stringify(portals.map((p,i)=>({...p,d:spans[i?spans.length-1:1].start}))))
// Reuse the exact previous entry composer in this scratch directory with its own paths.
const prep=read(base+'prepare.mjs'),at=prep.indexOf('// Run the previous phase')
if(at<0)throw Error('Missing entry integration')
put('compose.mjs',`import fs from 'node:fs'
import {edit} from '../../visual-fidelity/patch.mjs'
const text=p=>fs.readFileSync(p,'utf8').replaceAll('\\r','')
`+prep.slice(at).replace("'../human-dimension/","'../../human-dimension/"))
await import('./work/compose.mjs')
patch('main.ts',
 ["import {bindRegion,stats}","import {wild,advance,bindRegion,stats}"],
 ["await session.init()","bindRegion(session.f.road);await session.init()"],
 ["bindRegion(road);await scene.load","await scene.load"],
 ["session.tick(input);","session.tick(input);advance(d);"],
 ["sections.pass='Human Dimension · Valdora'",`sections.pass=wild?'Living Wilds':'Human Dimension · Valdora'
if(wild){
 document.title='Living Wilds · Dimension Racer'
 document.querySelector('h1')!.innerHTML='Living Wilds<span>.</span>'
 document.querySelector('.tag')!.textContent='LIVING WILDS   /   06'
 document.querySelector('main .eyebrow')!.textContent='THE FLOODED KINGDOM   /   RAINFOREST PASS'
 document.documentElement.style.setProperty('--lime','#abeca4')
}
const link=document.querySelector<HTMLAnchorElement>('#journey')!
link.href=wild?'./':'?wilds'
link.textContent=wild?'← Start in Valdora':'Explore Living Wilds →'`],
 ["new Option('01","new Option(wild?'06    /    Lost Ages → Living Wilds → Valdora':'01"],
 ["el('route').textContent=sections[session.section]","el('route').textContent=wild?'Lost Ages · The Mouth':sections[session.section]"],
 ["'Drive Valdora   →'","wild?'Drive Living Wilds   →':'Drive Valdora   →'"])
patch('index.html',['<header>','<header><a id="journey"></a>'])
fs.appendFileSync('work/style.css','\n#journey{order:2;color:var(--lime);font-weight:700;font-size:14px;text-decoration:none;padding:9px;border-bottom:1px solid currentColor}#setup h1{font-size:clamp(36px,6vw,90px)}@media(max-width:760px){.tag{display:none}#journey{font-size:12px}}\n')
const view=read(base+'view.mjs')
put('earth.mjs',view.replaceAll('./work/env/','./earth/'))
put('jungle.mjs',"import {grow} from '../grove.mjs'\n"+view.replaceAll('./work/env/','./env/'))
patch('jungle.mjs',
 ['await g.prepare(preset,()=>g.force=true)','await g.prepare(preset,()=>g.force=true)\n    g.grove=await grow(scene,g.u,r)'],
 ['g.rig.update(s.d,clock)','g.rig.update(s.d,clock)\n    g.grove.update(s.d)'],
 ['station,edge,readyMs','station,edge,grove:g.grove?.counts,readyMs'],
 ['window.scenic=(d,style,weather)','window.scenic=(d,style,weather,eye,target,fov=65)'],
 ['camera.fov=65;',`if(eye){
         camera.position.copy(roadPoint(...eye))
         camera.lookAt(roadPoint(...target))
       }
       camera.fov=fov;`])
patch('env/route.js',
 ['[[1210,1380]]','[['+(threshold-170)+','+threshold+']]'],
 ['[[176,428],[3060,3260]]','[[3180,3420]]'],
 ['[[815,1130]]','[[106,306],[815,1130],[2280,2530]]'],
 [/export const forests=.*/,'export const forests=[[80,476],[772,1640],[1880,3030],[3480,3620]]'],
 ['d>778&&d<1166','d>70&&d<2562'],
 ['const village=blend(d,towns,32)','const village=Math.max(blend(d,towns,32),blend(d,[[392,437],[1435,1525],[1735,1878],[3040,3100]],23))'])
put('env/banks.js','export const limits='+JSON.stringify(banks(pass.rows)))
patch('env/route.js',
 ['export function sidePoint',`import {limits} from './banks.js'
function bankWidth(d,l){
 const i=clamp(Math.round(d),0,LENGTH)
 const width=limits[i][l>0?1:0]
 const start=Math.min(32,width*.74)
 if(Math.abs(l)<=start)return l
 const cap=width-start
 return Math.sign(l)*(start+cap*Math.tanh((Math.abs(l)-start)/cap))
}
export function sidePoint`],
 ['target.x+=l-limited',`const a=heading(d),extra=bankWidth(d,l)-limited
  target.x+=Math.cos(a)*extra
  target.z+=Math.sin(a)*extra`],
 ['export function terrainHeight(d,l){',`export function terrainHeight(d,l){
  l=bankWidth(d,l)`])
patch('env/tunnels.js',['const span=spans.find(q=>q.a===a&&q.b===b)','const span=a===1210&&b===1380?spans[0]:null'],
 ['const materials=tunnels.map',`const tablet=await new T.TextureLoader().loadAsync('./grove/stone.webp')
  tablet.wrapS=tablet.wrapT=T.RepeatWrapping
  tablet.colorSpace=T.SRGBColorSpace
  const materials=tunnels.map`],
 ['uniforms:{...u,gallerie','uniforms:{...u,tablet:{value:tablet},gallerie'],
 ['uniform sampler2D gallerie','uniform sampler2D tablet,gallerie'],
 ['vec3 color=paint*irradiance*shelter+emission;',`// Basalt vault with inset lapis/bronze courses. Keep source light pools.
    vec2 tabletUV=vec2(t,(station.x>0.?1.:-1.)*z+station.x*.42)*.28;
    vec3 stone=texture2D(tablet,tabletUV).rgb;
    float band=abs(z-2.32);
    if(band<.48)stone*=band>.377||band<.073?vec3(3.3,1.92,.7):vec3(.24,.74,.96);
    float rib=abs(fract(t*.125)-.5);
    stone*=.81+.23*smoothstep(.043,.056,rib);
    paint=stone*vec3(1.26,1.31,1.18);
    vec3 color=paint*irradiance*shelter+emission*vec3(.93,.61,.22);`])
put('env/trees.js',read('trees.js'))
patch('env/light.js',['const h=mix(.206,.062,a)','const h=mix(.206+.23*(1.-smooth(3000,3090,d)),.062,a)'])
patch('env/falls-site.js',['return l>','return [152,949,2392].some(FALL=>l>'],['+10.1+pad','+10.1+pad)'])
patch('env/cascata.js',['loadCascata(u){','loadCascata(u,FALL=949){'])
patch('env/creek.js',['start>1166||end<780','start>2562||end<70'],[/d-FALL/g,'d-(d<500?152:d>1800?2392:FALL)'])
for(const k of ['road','scatter'])patch('env/'+k+'.js',['start<1166&&end>780','start<2562&&end>70'])
patch('env/scatter.js',
 ['import {signPocket}',"import {inCourt,emergents} from './trees.js'\nimport {signPocket}"],
 ['function tree(d,l,id,h,a,far=false){',`function tree(d,l,id,h,a,far=false,hero=false){
    if(inCourt(d,l))return`],
 ['if(d>142&&l<0','if(!hero&&d>142&&l<0'],
 ['const autumn=id===1','const autumn=d>3090&&id===1'],
 ['for(const [d,l,id,h,a] of firstTrees)',`for(const [d,l,t,a] of emergents())if(d>=start&&d<end)tree(d,l,0,22*t,a,false,true)
  for(const [d,l,id,h,a] of firstTrees)`],
 ['const scale=h/',`if(d<3090){
      if(id>1)id=Math.sin(d*18+l)>.33?1:0
      h*=1.13+.33*(.5+.5*Math.cos(d*.041))
    }
    const scale=h/`],
 ['if(Math.abs(l)<24',`if(d<3090&&((Math.abs(d-408)<13||Math.abs(d-1470)<15||d>=3050)&&Math.abs(l)<16))return
    if(Math.abs(l)<24`])
patch('env/renderer.js',['loadObservatory(this.u)',`Promise.all([loadCascata(this.u,152),loadCascata(this.u,2392)]).then(([a,b])=>{
        a.root.scale.y=1.47;b.root.scale.set(.87,.68,.86)
        return {root:new T.Group().add(a.root,b.root),update:d=>{a.update(d,this.nature.density);b.update(d,this.nature.density)}}
      })`])
import {biome} from './biome.mjs'
biome(patch)
console.log('Journey survey',before.key,portals)

// Hook into the composed page only. Keep the shared simulator and its
// original standalone setup available on the contributor's branch.
patch('main.ts',
 ["const limit=query", "const arrival=linkedArrival(query)\nconst limit=query"],
 ["sound.muted=muted\n  const audio","sound.muted=arrival?.pending||muted\n  const audio"],
 ["    state='running';initMs",`    if(arrival?.pending){
      const data=await arrival.enter(session.d.car,controls)
      select('units').value=data.metric?'km/h':'mph'
      cams.index=data.view===1?1:0
      select('view').value=String(cams.index)
      muted=sound.muted=data.muted
      sound.apply()
      sound.resume()
      el('badge').textContent='05'
      el('config').textContent='Living Wilds'
      scene.drive(session.d,0,false,1,true,true)
      arrival.presented()
    }
    state='running';initMs`],
 ["console.error(e instanceof Error","arrival?.fail();console.error(e instanceof Error"],
 ["vehicle=await scene.prepare()", "vehicle=await scene.prepare().catch(e=>{arrival?.fail();throw e})"])
fs.appendFileSync('work/main.ts',`
import {linkedArrival} from '../arrival'
if(arrival)void start(mode)
`)
fs.appendFileSync('work/style.css',`
body[data-mode=standby] #setup,body[data-mode=play] #metrics,body[data-mode=play] #hints{display:none}
@media(pointer:coarse){body[data-mode=play] #speed{bottom:22%}}
`)

import {cockpit} from './cockpit.mjs'
cockpit(patch)
