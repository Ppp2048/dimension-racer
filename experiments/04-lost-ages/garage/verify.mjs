import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {fleet} from './fleet.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const base=process.env.BASE||'http://127.0.0.1:5271/'
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(fleet)
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const issues=[]
 p.on('pageerror',e=>{console.error(e);issues.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,280));issues.push(m.text())}})
 let release
 const delayed=new Promise(resolve=>release=resolve)
 await p.route('**/'+ids[0]+'.glb',async route=>{await delayed;await route.continue()},{times:1})
 await p.goto(base+'?vehicle='+ids[0],{waitUntil:'domcontentloaded'})
 assert.equal(await p.locator('#boot').evaluate(el=>getComputedStyle(el).opacity),'1')
 await p.screenshot({path:'/tmp/garage-loading.jpg'})
 release()
 await p.locator('body[data-vehicle]').waitFor({state:'attached',timeout:18000})
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#boot')).opacity==='0')
 for(const id of ids){
  await p.selectOption('select',id)
  await p.locator('body[data-vehicle="'+id+'"] #solo:enabled').waitFor({timeout:12000})
  await p.click('#light')
  await p.screenshot({path:'/tmp/garage-'+id+'.jpg',quality:88})
  assert.equal(await p.textContent('h1'),fleet[id])
  if(await p.isEnabled('#cabin'))await p.click('#cabin')
  if(await p.isEnabled('#wheel'))await p.click('#wheel')
  await p.click('#orbit')
  console.log('Selected',id)
 }
 await p.setViewportSize({width:844,height:390})
 await p.screenshot({path:'/tmp/garage-mobile.jpg',quality:90})
 assert.deepEqual(issues,[])
 await p.fill('input','TEST12')
 await p.click('#join')
 await p.waitForURL(/room=TEST12/)
 assert.equal(new URL(p.url()).searchParams.get('vehicle'),ids.at(-1))
 console.log('Driving URL',p.url())
}finally{await browser.close()}
