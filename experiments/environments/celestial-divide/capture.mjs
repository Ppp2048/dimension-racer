import {chromium} from 'playwright'
import {fileURLToPath} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{console.log(m.text());if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:5192/experiments/environments/celestial-divide/')
 await page.locator('button.active').waitFor({timeout:15000})
 await page.addStyleTag({content:'nav{opacity:0}'})
 for(const b of await page.getByRole('button').all()){
  await b.click()
  const name=(await b.textContent()).replaceAll(' ','')
  await page.screenshot({path:fileURLToPath(new URL(name+'.png',import.meta.url))})
 }
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
