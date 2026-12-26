// Measure the actual host mix after its master gain, without opening a microphone.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {supplied} from '../wilds-journey/dist/engines.mjs'
import {engines} from './engines.mjs'
import {labels} from './chapters.mjs'
const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5282)
const out=Object.keys(supplied).length?'test-results/local-sound':'test-results/car-sound'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[],files=[],results=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('Using harmonic'))errors.push(m.text())})
 page.on('response',r=>{
   if(r.status()>=400)errors.push(r.url())
   if(r.url().endsWith('.wav'))files.push(r.url().split('/').pop())
 })
 await page.addInitScript(()=>{
   if(self!==top)return
   let meter,sources=[],bursts=[]
   const data=new Float32Array(2048)
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...args){
     if(dest===this.context.destination){
       meter=this.context.createAnalyser()
       meter.fftSize=data.length
       connect.call(this,meter)
     }
     return connect.call(this,dest,...args)
   }
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     if(!this.loop&&this.buffer)bursts.push(this.buffer.duration)
     if(this.loop){
       sources.push(this)
       this.addEventListener('ended',()=>{sources=sources.filter(s=>s!==this)})
     }
     return start.apply(this,args)
   }
   window.mix=()=>{
     meter.getFloatTimeDomainData(data)
     let sum=0,peak=0
     for(const x of data){sum+=x*x;peak=Math.max(peak,Math.abs(x))}
     return {peak,rms:Math.sqrt(sum/data.length),bursts,lengths:sources.map(s=>s.buffer.duration),rates:sources.map(s=>s.playbackRate.value)}
   }
 })
 // Begin muted to verify an explicit audition does not permanently change driving sound.
 await page.goto(base+'/?muted')
 await page.click('#start')
 const bay=await (await page.waitForSelector('iframe[data-active]',{timeout:150000})).contentFrame()
 const sample=()=>page.evaluate(()=>mix())
 const silence=()=>page.waitForFunction(()=>mix().peak<.0001,null,{timeout:4000})
 const listen=bay.locator('[data-listen]')
 const pick=async i=>{
   await bay.locator('.fleet button').nth(i).click()
   await bay.waitForFunction(name=>document.querySelector('#pit h2').textContent===name,labels[i])
   await page.waitForFunction(n=>mix().rates.length===n,i>=2?2:0,{timeout:5000})
   assert.equal(await listen.innerText().then(v=>v.toLowerCase()),'test sound')
   assert.equal(await bay.textContent('[data-number]'),String(i+1).padStart(2,'0'))
 }
 for(const [i,profile] of engines.entries()){
   await pick(i)
   await silence()
   await listen.click()
   await page.waitForFunction(()=>mix().rms>.0003,null,{timeout:4500})
   // Allow gain and playback-rate ramps to settle in the 600 ms idle window.
   await page.waitForTimeout(320)
   const low=await sample()
   if(supplied[profile]){
     const {tracks}=supplied[profile]
     assert.equal(low.lengths.length,2)
     for(const [j,file] of tracks.slice(0,2).entries()){
       const wav=readFileSync(new URL('./fleet/local-audio/'+file,import.meta.url))
       assert.ok(Math.abs(low.lengths[j]-(wav.length-44)/48000)<.0001,file+' selected')
     }
   }
   await page.waitForTimeout(1700)
   const boosted=[2,5,8].includes(i)
   if(boosted)await page.waitForFunction(n=>mix().bursts.length>n,low.bursts.length,{timeout:3500})
   const rev=await sample()
   assert.equal(rev.bursts.length-low.bursts.length,boosted?1:0,profile+' first release')
   if(boosted)assert.ok(rev.bursts.at(-1)>.5&&rev.bursts.at(-1)<.8)
   assert.ok(rev.rms>.0003&&rev.peak<1,profile+' '+JSON.stringify(rev))
   if(i>=2)assert.ok(rev.rates.some((r,j)=>r>low.rates[j]+.1),JSON.stringify({profile,low,rev}))
   results.push({profile,low,rev})
   console.log(profile,low.rms.toFixed(4),rev.rms.toFixed(4),rev.rates.map(v=>v.toFixed(2)))
   if(i===2){
     await page.screenshot({path:out+'/listening.jpg',quality:94})
     await bay.waitForSelector('[data-listen][aria-pressed=false]',{timeout:7000})
   }else if(i===4)continue // Swap during playback.
   else if(i===9)break // Ignite during playback.
   else await listen.click()
   await silence()
 }
 assert.deepEqual(files.slice().sort(),engines.slice(2).flatMap(id=>supplied[id]?.tracks??[id+'-0.wav',id+'-1.wav']).sort())
 await page.keyboard.press('e')
 await bay.waitForSelector('#pit',{state:'detached'})
 await silence()
 assert.equal(await bay.textContent('#config'),labels.at(-1))
 await page.keyboard.press('v')
 await page.waitForFunction(()=>mix().rms>.001)
 await page.keyboard.down('w')
 await bay.waitForFunction(()=>Number(document.querySelector('#speed strong').textContent)>18)
 await page.keyboard.up('w')
 const drive=await sample()
 assert.equal(drive.rates.length,2)
 assert.ok(drive.rms>.0003)
 await page.keyboard.press('Escape')
 await silence()
 assert.deepEqual(errors,[])
 writeFileSync(out+'/mix.json',JSON.stringify({chrome:browser.version(),files,results,drive},null,2))
 console.log('Ignition, restored mute, acceleration and pause passed',drive)
}finally{await browser.close()}
