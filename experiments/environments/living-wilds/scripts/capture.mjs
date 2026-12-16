import {chromium} from 'playwright'
import {fileURLToPath} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{console.log(m.text());if(m.type()==='error')errors.push(m.text())})
 const t=Date.now()
 await page.goto('http://127.0.0.1:5192/experiments/environments/living-wilds/?sample')
 await page.locator('button.active').waitFor({timeout:15000})
 console.log(browser.version(),'ms to active',Date.now()-t)
 await page.waitForSelector('body[data-sample]',{timeout:25000})
 console.log('Overview',await page.getAttribute('body','data-sample'))
 await page.addStyleTag({content:'nav{opacity:0}'})
 for(const b of await page.getByRole('button').all()){
  await b.click()
  const name=(await b.textContent()).replaceAll(' ','')
  await page.screenshot({path:fileURLToPath(new URL('../renders/'+name+'.png',import.meta.url))})
 }
 await page.setViewportSize({width:1100,height:700})
 await page.getByRole('button',{name:'Overview'}).click()
 console.log(await page.evaluate(()=>{
  const canvas=document.querySelector('body>canvas'),gl=canvas.getContext('webgl2')
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return [canvas.width,canvas.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]
 }))
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
