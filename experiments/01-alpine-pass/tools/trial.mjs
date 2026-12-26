import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('captures',{recursive:true})
const portable=pathToFileURL('play/Dimension SP.html').href
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
  const issues=[]
  page.on('pageerror',e=>{console.error(e);issues.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,450));issues.push(m.text().slice(0,100))}})
  page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  const snap=async name=>page.screenshot({path:'captures/'+name+'.jpg',quality:96})
  await page.goto(portable,{timeout:60000})
  await page.waitForSelector('#pause',{timeout:35000})
  await page.click('#pause')
  await page.click('#practice')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>document.querySelector('#location').textContent.includes('Tunnel 03'),null,{timeout:45000})
  await snap('practice')
  await page.keyboard.up('w')
  await page.keyboard.press('Escape')
  await page.click('#start')
  await page.keyboard.down('w')
  await page.waitForSelector('#time')
  const events=await page.evaluate(()=>new Promise((resolve,reject)=>{
    let started=performance.now(),last=started,previous='',events=[],frameTimes=[]
    function check(t){
      const loc=document.getElementById('location').textContent
      if(previous!==loc){
        events.push([loc,document.getElementById('remaining').textContent,document.getElementById('speed').textContent])
        previous=loc
      }
      frameTimes.push(t-last)
      last=t
      if(document.body.dataset.mode==='finish'){
        frameTimes.sort((a,b)=>a-b)
        resolve({events,frames:frameTimes.length,elapsed:t-started,p95:frameTimes[Math.floor(frameTimes.length*.95)]})
      }else if(t-started>300000)reject(Error('Trial timed out'))
      else requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
  }))
  console.log(events)
  assert.deepEqual(events.events.map(e=>e[0]),['Alpine Pass','Tunnel 01','Fir Basin','Tunnel 02','Mirror Lake','Granite Ridge','Tunnel 03'])
  await snap('finish')
  assert.equal(await page.locator('.datum').count(),3)
  await page.keyboard.up('w')
  await page.click('#continue')
  await page.waitForSelector('#pause')
  assert.equal(await page.textContent('#speed'),'0')
  assert.deepEqual(issues,[])
  console.log('Offline trial OK')
}finally{await browser.close()}
