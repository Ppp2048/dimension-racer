import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]||'work/recheck'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-800));errors.push(m.text())}})
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
try{
 await p.goto('http://127.0.0.1:5250/?wilds&test&studio&native')
 await p.waitForFunction(()=>window.probe?.().readyAt)
 await p.selectOption('#backend','off')
 await p.click('#start')
 await p.waitForFunction(()=>window.studioReady,undefined,{timeout:100000})
 await p.addStyleTag({content:'#race{display:none!important}'})
 const measures=[]
 for(const at of [202,247,326,1135,1208,1980,2560,2860]){
   const record={at,samples:[]}
   let ref
   for(const offset of [6,25,48,74,101]){
     const d=at-offset
     const bytes=await p.evaluate(([at,d])=>{
       scenic(d,'afternoon',1,[d,0,2.75],[d+56,0,2],58)
       return window.meter(at)
     },[at,d])
     if(!ref)ref=bytes
     const mean=a=>a.reduce((sum,v)=>v+sum,0)/a.length
     record.samples.push({offset,sun:mean(bytes)/255,mae:mean(bytes.map((v,i)=>Math.abs(ref[i]-v)))/255})
     if(at===247||at===1208)await p.screenshot({path:dir+'/'+at+'-'+offset+'.jpg',quality:92})
   }
   measures.push(record)
 }
 const meanError=measures.flatMap(r=>r.samples.slice(1)).reduce((s,q)=>s+q.mae,0)/(4*measures.length)
 console.log({meanError,errors:errors.length})
 writeFileSync(dir+'/visibility.json',JSON.stringify({measures,meanError,errors},null,2)+'\n')
 assert.deepEqual(errors,[])
 if(!process.argv.includes('baseline')){
   assert.ok(meanError<.1)
   assert.ok(measures.some(x=>x.samples[0].sun<.65))
   assert.ok(measures.some(x=>x.samples[0].sun>.15))
   for(const t of [0,.38,.84,1.47]){
     await p.evaluate(t=>{window.animateStudy(t);scenic(222,'afternoon',1,[222,0,2.45],[255,0,4.75],57)},t)
     await p.screenshot({path:dir+'/wind-'+t+'.jpg',quality:95})
   }
   for(const t of [0,.27,.63]){
     await p.evaluate(t=>{window.animateStudy(t);scenic(230,'afternoon',1,[230,-2.7,4.36],[239,-1.2,5.92],42)},t)
     await p.screenshot({path:dir+'/flight-'+t+'.jpg',quality:95})
   }
   assert.deepEqual(errors,[])
 }
}finally{await b.close()}
