import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1320,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto('http://127.0.0.1:5192/experiments/refinement/')
 await p.waitForFunction(()=>document.images.length===10&&[...document.images].every(im=>im.naturalWidth===1920))
 await p.screenshot({path:'Gallery.png',fullPage:true})
 const slider=p.locator('input').first()
 await slider.focus();await p.keyboard.press('ArrowRight')
 assert.equal(await p.locator('figure').first().evaluate(el=>el.style.getPropertyValue('--wipe')),'39%')
 await p.setViewportSize({width:390,height:844})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log('Gallery comparison slider and mobile width passed',errors)
 assert.equal(errors.length,0)
}finally{await b.close()}
