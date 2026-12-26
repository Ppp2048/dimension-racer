// Compose the isolated entry from the installed Phase 4 sources. Never patch their files.
import fs from 'node:fs'
import path from 'node:path'
const base='../strada-adoption/playable/'
const read=p=>fs.readFileSync(base+p,'utf8').replaceAll('\r','')
fs.mkdirSync('work',{recursive:true})
const emit=(file,s)=>fs.writeFileSync('work/'+file,s)
function moduleText(file,patches){
 let code=read(file).replace(/from '([.][^']+)'/g,(_,id)=>"from '../"+path.relative('.',path.resolve(base,path.dirname(file),id)).replaceAll('\\','/').replace(/^\.\.\//,'')+"'")
 // All Phase 4 relatives resolve under experiments. work sits one level deeper.
 code=code.replaceAll("from '../","from '../../")
 for(const [a,b] of patches){
   const updated=code.replace(a,b)
   if(updated===code)throw Error('Integration point changed: '+a)
   code=updated
 }
 return code
}
emit('main.ts',moduleText('main.ts',[
 ["'../../strada-adoption/playable/pass/scene'","'./scene'"],
 ["import {portal} from '../../presentation-prototype/session'","import {bindRegion,stats} from '../region'"],
 ["section.add(new Option(label,value))","if(value==='pass')section.add(new Option('01    /    Valdora · Lake to summit',value))"],
 ["loaded=validate(JSON.parse(await f.text()))","loaded=validate(JSON.parse(await f.text()));if(loaded.section!=='pass'){loaded=undefined;throw Error('Different course')}"],
 ["scene.load(road,portal(road.dimension).from,session.alpine)","bindRegion(road);await scene.load(road,'',session.alpine)"],
 ["home();el('note').textContent=String(e)","console.error(e instanceof Error?e.stack:e);home();el('note').textContent=String(e)"],
 ["probe:()=>({camera:","probe:()=>({region:stats(),camera:"],
 ["dispose();state='menu'","dispose();scene.leave();state='menu'"],
 ["'Start run   →'","'Drive Valdora   →'"],
 ["const labels=","sections.pass='Human Dimension · Valdora'\nconst labels="]
].filter(([a,b])=>a!==b)))
emit('scene.ts',moduleText('pass/scene.ts',[
 ["'../../strada-adoption/playable/pass/landscape'","'../region'"],
 ['function load(c:Course','async function load(c:Course'],
 ['alpine=landscape(track,pass,grainMap);return','alpine=landscape(track,pass,grainMap,renderer);await alpine.ready;return'],
 ['alpine.update(camera,p,d)','alpine.update(camera,p,d,seconds)'],
 ['return {camera,cameras','return {leave(){alpine?.dispose();alpine=undefined},camera,cameras']
]))
const source=read('pass/landscape.ts')
emit('asphalt.ts',"import * as T from 'three'\nexport "+source.slice(source.indexOf('function asphalt'),source.indexOf('function geometry')).replace('roughness:.84','roughness:.82').replace('coord*.013','coord*.047').replace('coord*.38','coord*.28').replace('float fine=texture2D(grainTex,coord*.28).r','float fine=texture2D(grainTex,coord*.28).b'))
emit('index.html',read('index.html').replaceAll('Handling Lab','Valdora').replace('TEST FACILITY &nbsp; / &nbsp; 04','HUMAN DIMENSION &nbsp; / &nbsp; 01').replace('VEHICLE DYNAMICS','LAKE DISTRICT   /   ALPINE ROAD').replace('Test track','Route').replace('Shift &nbsp; Nitro','Nitro disabled').replace('RB for nitro, ',''))
emit('style.css',read('style.css')+'\n:root{--lime:#ffca72} #metrics{font-size:12px} .brand i{filter:saturate(.8)}')
