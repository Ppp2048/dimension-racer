// Ortho photography of the *actual* track meshes. Four adjoining flight
// strips with identical projection, exposure, shadow space and cloud base.
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,600))})
  await page.route('**/src/main.js*',route=>route.fulfill({contentType:'application/javascript',body:"import '/tools/survey-scene.js'"}))
  await page.goto('http://127.0.0.1:5189/')
  await page.waitForFunction(()=>window.survey!==undefined,undefined,{timeout:60000})
  for(const overhead of [true,false])for(let i=0;i<4;i++){
    const data=await page.evaluate(view=>window.survey(view),[i,overhead])
    await writeFile('public/'+(overhead?'nav-':'asgard-')+i+'.webp',Buffer.from(data.split(',')[1],'base64'))
  }
}finally{await browser.close()}
