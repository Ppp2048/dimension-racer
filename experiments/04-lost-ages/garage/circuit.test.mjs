import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto('http://127.0.0.1:5250/?wilds&test&vehicle=carbon')
 await p.selectOption('#source','preset',{force:true,timeout:8000})
 await p.click('#start')
 await p.waitForURL(/5198/, {timeout:165000})
 await p.waitForSelector('body[data-vehicle="carbon"]',{state:'attached',timeout:50000})
 assert.equal(new URL(p.url()).searchParams.get('vehicle'),'carbon')
 console.log('Wilds returned to Alpine',p.url())
}finally{await b.close()}
