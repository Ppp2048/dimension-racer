import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const views=[
 ['lake',544,[544,0,2.6],[620,0,3.2],61],
 ['approach',599,[599,0,2.6],[659,-11,3.8],61],
 ['island',654,[654,0,3.2],[743,-87,2],57],
 ['gateway',1436,[1436,0,2.2],[1470,0,7.4],59],
 ['lion',1773,[1773,0,2.6],[1820,-13,11],65],
 ['stone',395,[395,4,3.9],[404,11,6],58],
 ['green',202,[199,-3,1.6],[208,-7,1.42],60],
 ['tree',242,[242,0,2],[271,-12,9],64],
 ['fig',1188,[1188,0,2],[1210,8,9],67],
 ['river',141,[141,0,1.7],[158,5,3],61],
 ['activation',3066,[3066,0,2.6],[3090,0,5],59],
 ['street',3228],['outskirts',3414]]
if(process.argv.includes('sky')){
 const [,d,eye,target,fov]=views.find(([name])=>name==='gateway')
 for(const key of ['dry','rain','sunset'])views.push([key,d,eye,target,fov])
}
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720}})
const errors=[]
function record(s){if(errors.length<4)console.log(s.slice(-900));errors.push(s)}
p.on('pageerror',e=>record(e.stack||e.message))
p.on('console',m=>{if(m.type()==='error')record(m.text())})
p.on('response',r=>{if(r.status()>=400)record(r.url())})
const dir=process.argv[2]||'work/review'
mkdirSync(dir,{recursive:true})
try{
 await p.goto('http://127.0.0.1:5250/?wilds&test&studio&native')
 await p.waitForFunction(()=>window.probe?.().readyAt)
 await p.selectOption('#backend','off')
 await p.click('#start')
 await p.waitForFunction(()=>window.studioReady||probe().state==='menu',undefined,{timeout:120000})
 if(!await p.evaluate(()=>window.studioReady))throw Error(await p.locator('#note').innerText())
 console.log(await p.evaluate(()=>probe().region.grove))
 await p.addStyleTag({content:'#race{display:none!important}'})
 for(const [name,d,eye,target,fov] of views){
   for(let i=0;i<2;i++){
     await p.evaluate(([n,d,e,t,f])=>scenic(d,n==='sunset'?'sunset':'afternoon',n==='rain'?2:n==='dry'?3:1,e,t,f),[name,d,eye,target,fov])
     await p.waitForTimeout(270)
   }
   await p.screenshot({path:dir+'/'+name+'.jpg',quality:94})
   assert.equal(errors.length,0)
 }
}finally{await b.close()}
