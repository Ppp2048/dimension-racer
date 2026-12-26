import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
const b=await chromium.launch({channel:'chrome'})
const online=process.env.ONLINE==='1'
try{
 for(const port of (process.env.PORTS||'5198 5197 5195 5260 5196 5250').split(' ')){
  const room=(online?'NET-':'QA-')+randomUUID().slice(0,11)
  const pages=[],errors=[]
  try{
   for(const id of ['carbon','amg']){
    const p=await b.newPage({viewport:{width:844,height:390}})
    pages.push(p)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.url().endsWith('/sync')&&!r.ok())console.log('HTTP',r.status())})
    p.on('requestfailed',r=>{if(r.url().endsWith('/sync'))console.log('sync',r.failure())})
    p.setDefaultTimeout(30000)
    await p.goto('http://127.0.0.1:'+port+'/?diagnostics&'+(port==='5260'?'':'test&')+'wilds&vehicle='+id+'&room='+room)
    if(port==='5198')await p.waitForSelector('#load.done,#load[hidden]',{state:'attached',timeout:50000})
    else if(['5250','5260'].includes(port)){await p.click('#start');if(port==='5250')await p.waitForFunction(()=>probe().state==='running')}
    else await p.waitForSelector('body[data-mode=play]',{state:'attached'})
    await p.keyboard.down('w')
    await p.waitForSelector('#sp-boost',{state:'attached'})
    await p.keyboard.up('w')
   }
   const [a,c]=pages
   const peer=(p,key)=>p.waitForFunction(id=>document.body.dataset.peerVehicles===id&&document.body.dataset.session==='connected',key)
   await Promise.all([peer(a,'amg'),peer(c,'carbon')])
   for(const id of ['fastback','carbon']){
    if(port==='5198')await a.keyboard.press('Escape')
    else await a.click('#pause')
    await a.click('.sp-medals summary')
    assert.ok((await a.innerText('.sp-medals ul')).includes('First ignition'))
    await a.click('.sp-medals summary')
    await a.click('.sp-feature')
    await a.click('[data-car='+id+']')
    await a.waitForSelector('#sp-picker',{state:'detached'})
    if(port==='5198')await a.keyboard.press('Escape')
    else await a.click('[data-row=resume]')
    await a.keyboard.down('w')
    await Promise.all([peer(a,'amg'),peer(c,id)])
    await a.keyboard.up('w')
    console.log('PASS',port,id,online?'online':'local')
   }
   assert.deepEqual(errors,[])
  }catch(e){
   console.log('FAIL',port,e.message.slice(0,280),errors)
   for(const p of pages)console.log(await p.evaluate(()=>JSON.stringify(document.body.dataset)))
   await pages[0]?.screenshot({path:'/tmp/peers-'+port+'.jpg'})
   process.exitCode=1
  }finally{for(const p of pages)await p.close()}
 }
}finally{await b.close()}
