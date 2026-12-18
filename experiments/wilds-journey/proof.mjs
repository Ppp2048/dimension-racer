import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const views=[
 ['living',3068,[3069,0,2],[3090,0,6.2],61],['sanctuary',1450,[1431,0,2],[1466,1,7],53],
 ['braid',256,[254,0,2],[277,0,6],58],['bridge-side',596,[606,-27,-2],[643,0,-3],56],
 ['mouth',61],['reveal',94],['veil',127],['rapids',146,[140,2,1.6],[152,10,4]],
 ['deep',233],['gate',379,[379,0,1.95],[408,0,9.2],52],['lion',393,[398,6,5],[404,12,6],43],['bridge',570],
 ['canopy',1022],['figs',1254],['avenue',1440],['city',1750,[1750,0,4],[1820,-65,20]],
 ['wet',2166],['rain',2365],['return',3042],['home',3230],
 ['floor',325,[321,-4,1],[326,-7,.73],53],['leaf',201,[192,-4,1.36],[197,-7.3,1.27],52],
 ['roots',1220,[1217,-3,1.4],[1227,-10,2.8],58],['vault',1206,[1206,0,1.6],[1224,2,14]],
 ['sunset',414],['dry',2300]]
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720}})
const errors=[]
function record(s){if(errors.length<4)console.log(s.slice(-900));errors.push(s)}
p.on('pageerror',e=>record(e.stack||e.message))
p.on('console',m=>{if(m.type()==='error')record(m.text())})
p.on('response',r=>{if(r.status()>=400)record(r.url())})
const dir=process.argv[2]||'views'
mkdirSync(dir,{recursive:true})
try{
 await p.goto('http://127.0.0.1:5250/?wilds&test&studio&native')
 await p.waitForFunction(()=>window.probe?.().readyAt)
 await p.selectOption('#backend','off')
 await p.click('#start')
 await p.waitForFunction(()=>window.studioReady||probe().state==='menu',undefined,{timeout:120000})
 if(!await p.evaluate(()=>window.studioReady))throw Error(await p.locator('#note').innerText())
 console.log(await p.evaluate(()=>probe().region))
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
