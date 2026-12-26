import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {chapters} from './chapters.mjs'

const url='http://127.0.0.1:'+(process.env.TOUR_PORT||5273)
const folder='test-results/tour-pause'
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 for(const [id,,title] of chapters){
   const page=await browser.newPage({viewport:{width:1280,height:720}})
   page.on('pageerror',e=>console.log(e))
   const faults=[]
   page.on('console',m=>{if(m.type()==='error')faults.push(m.text().slice(0,150))})
   page.on('pageerror',e=>faults.push(e.message))
   page.on('response',r=>{if(r.status()>=400)faults.push(r.url())})
   await page.goto(url+'/?inspect&muted&start='+id)
   const f=await (await page.waitForSelector('iframe[data-active]',{timeout:160000})).contentFrame()
   await f.waitForFunction(()=>window.loopRead?.().ticks>3)
   assert.equal(await f.evaluate(()=>loopRead().assist),false,'Fresh chapter should use manual steering')
   await page.keyboard.press('Escape')
   const menu=f.locator('#tourMenu')
   await menu.waitFor({timeout:5000})
   assert.equal(await menu.getAttribute('data-world'),id)
   assert.equal(await menu.locator('h2').textContent(),title)
   assert.equal(await f.evaluate(()=>loopRead().mode),'paused')
   const ticks=await f.evaluate(()=>loopRead().ticks)
   const action=name=>menu.getByRole('button',{name:new RegExp('^'+name)}).first().click()
   assert.deepEqual(await menu.locator('button').evaluateAll(bs=>bs.map(b=>b.firstChild.data)),['Resume','Change car','Restart chapter','Settings','Controls','Main menu'])
   assert.doesNotMatch(await f.locator('body').innerText(),/compare|progressive|baseline/i)
   await page.screenshot({path:folder+'/'+id+'.jpg',quality:92})
   await action('Settings')
   await action('Speed')
   await action('Steering assist')
   assert.equal(await f.evaluate(()=>loopRead().assist),true,'Settings should enable assist')
   await page.keyboard.press('Escape')
   await action('Controls')
   assert.equal(/repair/i.test(await menu.innerText()),id!=='glitched'&&id!=='ages')
   await page.keyboard.press('Escape')
   await action('Restart chapter')
   await action('Cancel')
   assert.equal(await f.evaluate(()=>loopRead().ticks),ticks)
   await page.keyboard.press('Escape')
   await f.waitForFunction(n=>loopRead().ticks>n+3,ticks)
   assert.match(await f.locator('body').innerText(),/mph/i)
   await f.locator('#pause').click()
   await action('Resume')
   await menu.waitFor({state:'detached'})
   if(id==='valdora'){
     await page.keyboard.press('Escape')
     await action('Restart chapter');await action('Restart chapter')
     const next=await (await page.waitForSelector('iframe[data-active]',{timeout:150000})).contentFrame()
     await next.waitForSelector('#pit')
     assert.ok(page.url().includes('assist')&&page.url().includes('mph'))
     await page.keyboard.press('Escape')
     await page.waitForSelector('#start')
   }
   if(id==='paper'){
     await page.keyboard.press('Escape')
     await action('Main menu');await action('Main menu')
     await page.waitForSelector('#start')
   }
   assert.deepEqual(faults,[])
   console.log(title,'menu, frozen ticks, toggles, resume OK')
   await page.close()
 }
}finally{await browser.close()}
