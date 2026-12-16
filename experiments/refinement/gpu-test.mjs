import {chromium} from '@playwright/test'
import fs from 'node:fs'
const d=process.argv[2],path=d+'/v2/review/'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[],warnings=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()==='warning')warnings.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 try{
 await p.goto('http://127.0.0.1:5192/experiments/refinement/gpu.html#'+d)
 await p.waitForFunction(()=>document.querySelector('aside')?.textContent.includes('GLB'),null,{timeout:35000})
 await p.screenshot({path:path+'gpu.png'})
 }finally{
 const data={engine:await p.locator('aside').textContent(),errors,warnings:[...new Set(warnings)].slice(0,5)}
 console.log(JSON.stringify(data).slice(0,500))
 fs.writeFileSync(path+'gpu.json',JSON.stringify(data,null,2))
 }
}finally{await browser.close()}
