import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
const room='QA'+Date.now().toString().slice(-5)
try{
 const clients=await Promise.all(['carbon','fastback'].map(async id=>{
  const p=await b.newPage({viewport:{width:960,height:540}})
  p.on('pageerror',e=>console.error(e.message))
  await p.goto('http://127.0.0.1:5271/?garage')
  await p.selectOption('select',id)
  await p.waitForSelector('body[data-vehicle="'+id+'"] #join:enabled')
  await p.fill('input',room)
  await p.click('#join')
  await p.waitForURL(/5198/)
  await p.waitForFunction(key=>document.body.dataset.vehicle===key,id,{timeout:60000})
  assert.equal(await p.evaluate(()=>document.body.dataset.vehicle),id)
  await p.waitForSelector('#load.done,#load[hidden]',{state:'attached',timeout:60000})
  await p.keyboard.down('w')
  await p.waitForTimeout(2300)
  console.log(id,p.url(),await p.evaluate(()=>[JSON.stringify(document.body.dataset),document.body.innerText.slice(0,130)]))
  return p
 }))
 await Promise.all(clients.map(p=>p.waitForSelector('body[data-peers="1"]',{state:'attached',timeout:25000})))
 console.log('Both peer models loaded')
}finally{await b.close()}
