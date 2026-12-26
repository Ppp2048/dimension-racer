import {chromium} from '@playwright/test'
import {strict as assert} from 'node:assert'
import test from 'node:test'

test('all fixed and chase comparisons open offline at desktop and phone widths',async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
   const page=await browser.newPage(),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('requestfailed',r=>errors.push([r.url(),r.failure()?.errorText]))
   await page.goto(new URL('comparison.html',import.meta.url).href)
   const pick=page.locator('#pick')
   const count=await pick.locator('option').count()
   assert.equal(count,60)
   assert.equal(await page.locator('option[value^="ridge/"]').count(),13)
   assert.equal(await page.locator('#ridge img, #detail img').count(),18)
   assert.equal(await page.locator('option[value^="surface/"]').count(),5)
   assert.equal(await page.locator('option[value^="path/"]').count(),10)
   for(const [index,duration] of [8,7].entries()){
     const clip=page.locator('video').nth(index)
     await clip.evaluate(v=>v.play())
     await page.waitForFunction(i=>document.querySelectorAll('video')[i].ended,index)
     assert.equal(await clip.evaluate(v=>v.error),null)
     assert.equal(await clip.evaluate(v=>v.duration),duration)
   }
   for(const width of [1280,390]){
     await page.setViewportSize({width,height:720})
     for(let i=0;i<count;i++){
       const [a,b,actual]=await page.evaluate(async()=>{
         await Promise.all([...document.images].map(img=>img.decode()))
         return [document.querySelector('#prior').src,document.querySelector('#current').src,document.documentElement.scrollWidth]
       })
       const selection=await pick.inputValue()
       const live=selection.startsWith('drive/'),sun=selection.startsWith('sun/')
       const path=selection.startsWith('path/')
       const surface=selection.startsWith('surface/')
       const ridge=selection.startsWith('ridge/')
       assert.ok(a.includes(ridge?'/ridge-before/':surface?'/surface-before/':path?'/shadow-before/':sun?'/refined/':live?'/drive/':'/before/'))
       assert.ok(b.includes(ridge?'/ridge-after/':surface?'/surface-after/':path?'/shadow-after/':sun?'/sunlight/':live?'/drive-r3/':'/refined/'))
       assert.equal(actual,width)
       await page.locator('#next').click()
     }
     const slider=page.locator('#split')
     await slider.press('ArrowRight')
     assert.equal(await slider.inputValue(),'51')
     await page.locator('#view').click({position:{x:24,y:32}})
     assert.ok(Number(await slider.inputValue())<10)
     await slider.press('Home')
     await slider.press('End')
     await slider.press('ArrowLeft')
     assert.equal(await slider.inputValue(),'99')
     await page.locator('#view').click()
     await slider.fill('50')
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})
