import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:1440,height:810}})
const errors=[]
page.on('console',m=>{console.log(m.text());if(m.type()==='error')errors.push(m.text())})
page.on('pageerror',e=>errors.push(e.message))
await page.goto('http://127.0.0.1:5192/experiments/lost-ages/')
for(const name of ['Avenue','Shrine','Falls','Gorge','Bend','West','Arcade','Circuit']){
 await page.getByText(name,{exact:true}).click()
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 await page.addStyleTag({content:'nav{opacity:0}'})
 await page.screenshot({path:fileURLToPath(new URL(name+'.jpg',import.meta.url)),quality:95})
}
if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
