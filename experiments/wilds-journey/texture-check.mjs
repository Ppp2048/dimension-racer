import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// The reported 48.56 s pass falls just beyond the switchback. Sample both
// sides of that bend as well as the more open creek and the fig avenue.
const dir=process.argv[2]||'work/texture'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-420))})
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
try{
 await p.goto('http://127.0.0.1:5250/?wilds&test&studio&native')
 await p.waitForFunction(()=>window.probe?.().readyAt)
 await p.selectOption('#backend','off')
 await p.click('#start')
 await p.waitForFunction(()=>window.studioReady,undefined,{timeout:90000})
 for(const d of [1950,1982,1995,222,1183]){
   const encoded=await p.evaluate(d=>{
      window.animateStudy(48.56)
      for(let i=0;i<2;i++)window.scenic(d,'afternoon',0,[d,0,2.25],[d+33,0,1.85],58)
      return document.querySelector('canvas').toDataURL('image/png')
   },d)
   writeFileSync(dir+'/'+d+'.png',Buffer.from(encoded.split(',')[1],'base64'))
   assert.deepEqual(errors,[])
 }
}finally{await b.close()}
