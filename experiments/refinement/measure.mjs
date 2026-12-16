import {chromium} from '@playwright/test'
import fs from 'node:fs'
const [id,primary,...others]=process.argv.slice(2),d=id+'/v2/'
const long=process.env.EXTENDED==='1'
const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
try{
for(const v of (process.env.VERSION?[process.env.VERSION]:['Web','Before','Exchange'])){
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,350))}})
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const t=Date.now()
 await p.goto('http://127.0.0.1:5192/experiments/refinement/'+d+'?asset='+v,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.audit?.().frames>1,null,{timeout:45000})
 const result={browser:b.version(),readyMs:Date.now()-t,primary,errors}
 const select=async name=>p.getByRole('button',{name,exact:true}).click({timeout:25000})
 await select(primary)
 result.gpu=await p.evaluate(()=>{const gl=document.querySelector('body>canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 for(const [width,height] of [[1920,1080],[1280,720]]){
   await p.setViewportSize({width,height})
   result[height]=await p.evaluate(async long=>{
    const count=long?300:90
    const tick=()=>new Promise(ok=>requestAnimationFrame(ok))
    for(let i=0;i<(long?60:18);i++)await tick()
    const first=await tick(),a=window.audit(),dt=[]
    let t=first
    for(let i=0;i<count;i++){let n=await tick();dt.push(n-t);t=n}
    const last=window.audit()
    return {...last,fps:1000*count/(t-first),avg:(t-first)/count,p95:dt.sort((a,b)=>a-b)[Math.ceil(count*.95)-1],drawn:last.frames-a.frames,advanced:last.animationTime>a.animationTime}
   },long)
   if(!long&&height===1080)await p.screenshot({path:d+v+'-'+primary+'.png'})
 }
 if(!long&&v==='Web'){
  await p.setViewportSize({width:1600,height:900})
  for(const name of others){await select(name);await p.waitForTimeout(350);await p.screenshot({path:d+name+'.png'})}
 }
 console.log(v,result.readyMs,result[1080].fps,result[720].fps,result[1080].clips.length,result[1080].maps.length,errors.length)
 fs.writeFileSync(d+'review/'+v+(long?'-extended':'')+'.json',JSON.stringify(result,null,2))
 await p.close()
 if(errors.length)throw Error('browser errors')
}
}finally{await b.close()}
