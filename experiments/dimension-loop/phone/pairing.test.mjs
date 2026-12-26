import assert from 'node:assert/strict'
import {test} from 'node:test'
import {chromium} from 'playwright'
import {PNG} from 'pngjs'
import jsQR from 'jsqr'
import {adapter} from './relay.mjs'

const port=process.env.TOUR_PORT||5273
const base='http://127.0.0.1:'+port
test('prefer Wi-Fi and avoid virtual or public addresses',()=>{
 const row=address=>[{address,internal:false,family:'IPv4'}]
 const nets={VMware:row('192.168.2.3'),Ethernet:row('10.0.0.2'),'Wi-Fi':row('192.168.1.9'),Other:row('203.0.113.2')}
 assert.equal(adapter(nets,'').address,'192.168.1.9')
 assert.equal(adapter(nets,'10.0.0.2').address,'10.0.0.2')
 assert.equal(adapter(nets,'203.0.113.2'),undefined)
 assert.equal(adapter({VMware:nets.VMware},''),undefined)
})
test('QR is unique and cancelling restores keyboard and closes the LAN listener',async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
   const pc=await b.newPage()
   await pc.goto(base)
   let previous
   for(const [width,height] of [[1920,1080],[1280,720],[844,390],[390,844]]){
     await pc.setViewportSize({width,height})
     await pc.click('#phone')
     await pc.waitForSelector('#qr:visible')
     const image=PNG.sync.read(await pc.locator('#qr').screenshot())
     const qr=jsQR(Uint8ClampedArray.from(image.data),image.width,image.height)
     assert.ok(qr,'Unreadable at '+width+' x '+height)
     const url=new URL(qr.data)
     assert.ok(url.hash!==previous)
     previous=url.hash
     assert.ok((await pc.request.get(url.origin+'/pad')).ok())
     await pc.click('#cancelPair')
     assert.equal(await pc.getAttribute('#keyboard','aria-pressed'),'true')
     await pc.waitForTimeout(250)
     await assert.rejects(pc.request.get(url.origin+'/pad',{timeout:2000}),/ECONNREFUSED|ECONNRESET|Timeout/)
   }
 }finally{await b.close()}
})
