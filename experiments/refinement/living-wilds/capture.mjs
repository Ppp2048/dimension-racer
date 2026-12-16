import {writeFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {fileURLToPath} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{console.log(m.text());if(m.type()==='error')errors.push(m.text())})
 const t=Date.now()
 await page.goto('http://127.0.0.1:5192/experiments/refinement/living-wilds/?sample')
 await page.locator('button.active').waitFor({timeout:45000})
 console.log(browser.version(),'ms to active',Date.now()-t)
 await page.waitForSelector('body[data-sample]',{timeout:25000})
 const overview=JSON.parse(await page.getAttribute('body','data-sample'))
 const version=browser.version(),loadMs=Date.now()-t-overview.ms
 console.log('Overview',overview)
 if(!overview.sprayMoved)throw Error('Animation did not start')
 await page.addStyleTag({content:'nav{opacity:0}'})
 for(const b of await page.getByRole('button').all()){
  await b.click()
  const name=(await b.textContent()).replaceAll(' ','')
  await page.screenshot({path:fileURLToPath(new URL('./renders/'+name+'.png',import.meta.url))})
 }
 const tests=[]
 for(const [width,height] of [[1920,1080],[1280,720]]){
  await page.setViewportSize({width,height})
  await page.getByRole('button',{name:'Fork',exact:true}).click()
  const sample=await page.evaluate(async()=>{
   const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   for(let i=0;i<15;i++)await next()
   const t=await next()
   let end
   for(let i=0;i<120;i++)end=await next()
   return {frames:120,ms:end-t,fps:120000/(end-t)}
  })
  tests.push({width,height,...sample})
 }
 console.log('Fork',tests)
 await page.setViewportSize({width:1100,height:700})
 await page.getByRole('button',{name:'Overview'}).click()
 const gpu=await page.evaluate(()=>{
  const canvas=document.querySelector('body>canvas'),gl=canvas.getContext('webgl2')
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return [canvas.width,canvas.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]
 })
 console.log(gpu)
 writeFileSync(new URL('./review/chrome.json',import.meta.url),JSON.stringify({gpu,version,overview,tests,errors},null,2))
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
