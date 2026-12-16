import {chromium} from 'playwright'
import {fileURLToPath} from 'node:url'
const draft=process.argv.includes('--draft')
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 page.on('console',m=>{console.log(m.text());if(m.type()==='error')errors.push(m.text())})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:5192/experiments/environments/glitched-reality/'+(draft?'?draft':''))
 await page.locator('button.active').waitFor()
 await page.addStyleTag({content:'nav{opacity:0}'})
 for(const button of await page.locator('nav span button').all()){
  const name=await button.textContent()
  await button.click()
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  await page.screenshot({path:fileURLToPath(new URL((draft?'review/':'')+name+'.jpg',import.meta.url)),quality:96})
 }
 if(!draft){
  await page.getByText('Chase',{exact:true}).click()
  for(const width of [1920,1280]){
  await page.setViewportSize({width,height:width*9/16})
  await page.getByText('Animate',{exact:true}).click()
  console.log(browser.version(),await page.evaluate(async()=>{
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    const canvas=document.querySelector('canvas')
    const gl=canvas.getContext('webgl2')
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    for(let i=0;i<15;i++)await frame()
    const start=await frame()
    let t=start,n=0
    while(t-start<6000){t=await frame();n++}
    return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable',
      width:canvas.width,height:canvas.height,frames:n,elapsedMs:t-start}
  }))
  await page.getByText('Pause',{exact:true}).click()
  }
  await page.mouse.move(350,200)
  await page.mouse.down()
  await page.mouse.move(401,210,{steps:6})
  await page.mouse.up()
  await page.screenshot({path:fileURLToPath(new URL('review/Orbit.jpg',import.meta.url))})
 }
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
