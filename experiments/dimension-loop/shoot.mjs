// Offline only. Use the Tour's delivered 911, including its meshopt decode.
// Run after run.mjs build, serve and delivery.test.mjs. No public asset server.
import {chromium} from 'playwright'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const here=import.meta.dirname
const lib=resolve(here,'../../node_modules/three')
const out=resolve('test-results/opening')
mkdirSync(out,{recursive:true})
const render=process.argv.includes('--render')
const port=process.env.TOUR_PORT||5283
const host='http://127.0.0.1:'+port
const index=JSON.parse(readFileSync(resolve(here,'.packed/index.json')))
const [asset,model]=Object.entries(index).find(([f])=>f.startsWith('wilds-journey/dist/assets/911-'))
assert.ok(model.codec.includes('meshopt'))
const url='/wilds/'+asset.split('dist/')[1]
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text());errors.push(msg.text())}})
 await page.route(host+'/lib/**',route=>{
    const file=resolve(lib,new URL(route.request().url()).pathname.slice(5))
    if(!file.startsWith(lib+sep)||!file.endsWith('.js'))return route.abort()
    return route.fulfill({path:file,contentType:'text/javascript'})
 })
 await page.route(host+'/reel.mjs',route=>route.fulfill({path:resolve(here,'reel.mjs'),contentType:'text/javascript'}))
 await page.route(host+'/shoot',route=>route.fulfill({contentType:'text/html',body:`<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/lib/build/three.module.js","three/addons/":"/lib/examples/jsm/"}}</script>`}))
 await page.goto(host+'/shoot')
 await page.evaluate(async cfg=>{window.draw=await (await import('/reel.mjs')).setup(cfg)},{url,width:render?1600:960})
 const frame=async t=>Buffer.from(await page.evaluate(t=>draw(t),t),'base64')
 if(!render){
   for(const t of [0,1.2,2.2,2.65,3.4,4.15,4.65,5.3,6.6,7.35,8.5,9.7,10.45,11.1,11.75]){
     writeFileSync(out+'/'+t+'.jpg',await frame(t))
     assert.deepEqual(errors,[])
   }
 }else{
   const ff=spawn('ffmpeg',['-v','error','-nostdin','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','pipe:0',
     '-an','-vf','tmix=frames=2:weights=1 1,select=mod(n\\,2),setpts=N/(30*TB),scale=1600:900:out_color_matrix=bt709',
     '-r','30','-c:v','libx264','-threads','4','-preset','fast','-pix_fmt','yuv420p','-crf','17','-maxrate','10M','-bufsize','16M',
     '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',out+'/midnight.mp4'],
     {stdio:['pipe','ignore','inherit'],windowsHide:true})
   const end=once(ff,'exit')
   try{
     for(let n=0;n<720;n++){
       const jpg=await frame(Math.floor(n/2)/30+(n%2)/100)
       if(n===0)writeFileSync(out+'/poster.jpg',jpg)
       if(!ff.stdin.write(jpg))await once(ff.stdin,'drain')
       if(n%120===0)console.log(n,'/ 720')
       assert.deepEqual(errors,[])
     }
   }finally{ff.stdin.end()}
   assert.equal((await end)[0],0)
 }
 console.log('Opening frames ready')
}finally{await browser.close()}
