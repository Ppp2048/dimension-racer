import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {chapters} from '../chapters.mjs'
import {preview} from './preview.mjs'
const {base,db,close}=await preview()
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const errors=[]
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)})
 p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,140))})
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 for(const [id] of chapters){
   await p.goto(base)
   for(let n=0;n<chapters.findIndex(([name])=>name===id);n++)await p.click('[data-move="1"]')
   console.log('starting',id);await p.click('#start',{timeout:15000})
   const f=await (await p.waitForSelector('iframe[data-active]',{timeout:80000})).contentFrame()
   assert.equal(new URL(f.url()).pathname,'/'+id+'/')
   if(id==='valdora'){
     await p.keyboard.press('e')
     await f.waitForSelector('#pit',{state:'detached',timeout:80000})
   }
   await p.keyboard.down('w')
   await f.waitForFunction(()=>Number(document.querySelector('#speed strong,strong#speed')?.textContent)>15,null,{timeout:45000})
   await p.keyboard.up('w')
   await p.waitForTimeout(700)
   console.log(id,db.all('SELECT opens,plays FROM tour_counts',[]),errors)
   await p.screenshot({path:'test-results/plays-preview/public-'+id+'.jpg'})
 }
 assert.deepEqual(errors,[])
 assert.equal(db.all('SELECT plays FROM tour_counts',[])[0].plays,6)
 assert.equal((await fetch(base+'/creator',{redirect:'manual'})).status,302)
}finally{console.log(errors);await browser.close();close()}
