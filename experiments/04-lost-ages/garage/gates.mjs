// Every gate with its hidden load blocked. The next world must open anyway, on its own, with the
// same car. Give it the worlds to leave: node garage/gates.mjs alpine celestial glitch paper desert
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {worlds,address} from '../series/worlds.js'
const OUT=process.env.OUT||'captures/gates',car=process.env.CAR||'daytona';mkdirSync(OUT,{recursive:true})
globalThis.location??={href:'http://127.0.0.1:5271/'}
const order=['alpine','celestial','glitch','paper','desert','wilds'],port=id=>String(worlds.find(w=>w.id===id).port)
const jumps={celestial:'Last Gate',glitch:'Approach black hole',desert:'Pharaoh’s mouth'}
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
let bad=0
await Promise.all((process.argv.length>2?process.argv.slice(2):order.slice(0,5)).map(async id=>{
 const next=order[order.indexOf(id)+1],p=await browser.newPage({viewport:{width:800,height:450}}),errors=[],began=Date.now()
 const log=(...a)=>console.log(id,((Date.now()-began)/1000).toFixed(0)+'s',...a)
 p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
 let blocked=0
 await p.route(u=>u.searchParams.has('journey'),r=>r.request().resourceType()==='document'?(blocked++,new Promise(()=>{})):r.continue())
 if(id==='paper')await p.addInitScript(()=>{
  if(location.port!=='5260')return
  const request=requestAnimationFrame.bind(window);let last,clock
  window.requestAnimationFrame=f=>request(t=>{if(t!==last){clock=last===undefined?t:clock+300;last=t}f(clock)})
 })
 try{
  await p.goto(address(id,car,'').href)
  if(id==='alpine'){
   await p.waitForFunction(()=>window.app?.ready,null,{timeout:60000})
   await p.evaluate(()=>{app.prefs.traffic=false;app.restart(7160,'drive')})
  }else{
   await p.waitForFunction(()=>document.querySelector('#sp-loading.ready')||!document.getElementById('sp-loading')&&document.body.dataset.mode==='play',null,{timeout:60000})
   await p.keyboard.press('w')
   await p.waitForFunction(()=>!document.getElementById('sp-loading'),null,{timeout:60000})
   await p.waitForTimeout(900)
   if(jumps[id]){await p.click('#pause');await p.click('.sp-jumps button:text-is("'+jumps[id]+'")')}
  }
  log('driving')
  await p.keyboard.down('w')
  await p.waitForURL(u=>u.port===port(next),{timeout:95000,waitUntil:'commit'})
  await p.keyboard.up('w');log('opened',next,'blocked loads',blocked)
  await p.waitForFunction(()=>document.querySelector('#sp-loading.ready')||!document.getElementById('sp-loading')&&/play|running/.test(document.body.dataset.mode),null,{timeout:60000})
  await p.keyboard.down('w')
  await p.waitForFunction(()=>Number((document.querySelector('#speed strong,#speed:not(:has(strong))')?.textContent||'').trim())>8,null,{timeout:30000})
  const shown=await p.evaluate(()=>document.body.dataset.vehicle)
  if(shown!==car||errors.length||!blocked)throw Error('car '+shown+' errors '+errors.join(' | ')+' blocked '+blocked)
  log('PASS drives in',next,'as',shown)
 }catch(e){
  bad++;log('FAIL',e.message.slice(0,200),p.url().slice(0,110),errors.join(' | '),await p.evaluate(()=>[document.body.dataset.mode,document.body.innerText.slice(0,150)].join(' ')).catch(()=>''))
 }
 await p.screenshot({path:OUT+'/'+id+'.jpg',type:'jpeg',quality:80,timeout:9000}).catch(()=>{})
 await p.close()
}))
await browser.close()
process.exitCode=bad?1:0
