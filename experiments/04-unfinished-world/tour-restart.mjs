import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
 p.on('pageerror',e=>console.log(e.message.slice(0,175)))
 await p.route('http://localhost:5196/**',r=>r.fulfill({contentType:'text/html',body:'<script>parent.postMessage({type:"dimension:failed"},"http://127.0.0.1:5260")</script>'}))
 await p.goto('http://127.0.0.1:5260/?tour=1&test=1')
 await p.tap('#start')
 console.log(await p.evaluate(()=>{const end=window.book.inspect(3850);window.book.handoff();return end.station}))
 await p.waitForSelector('dialog[open]')
 assert.match(await p.textContent('dialog h2'),/unavailable/)
 assert.equal(p.frames().length,1)
 await p.tap('#again')
 await p.waitForSelector('#start:enabled')
 await p.tap('#start')
 await p.waitForSelector('#hud')
 console.log('Failed chapter restart OK')
}finally{await browser.close()}
