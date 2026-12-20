// Compare actual pixels with the clip BEFORE the first frame is visible.
// gate-route and last-gate separately exercise the trigger and real playback.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  for(const key of ['w','s']){
    const page=await browser.newPage({viewport:{width:848,height:480}})
    await page.goto(process.env.GAME_URL||'http://127.0.0.1:5197/')
    await page.click('#pause')
    await page.waitForFunction(()=>document.querySelector('#film').readyState>=2)
    // Hold the media clock at zero for this comparison only.
    await page.evaluate(()=>{document.querySelector('#film').play=()=>Promise.resolve()})
    await page.click('#finale')
    await page.mouse.move(1,1)
    await page.keyboard.down(key)
    await page.waitForSelector('[data-shot=chase]',{state:'attached'})
    const shot=await page.screenshot()
    const result=await page.evaluate(async png=>{
      const v=document.querySelector('#film')
      const ctx=Object.assign(document.createElement('canvas'),{width:848,height:480}).getContext('2d')
      const img=new Image()
      img.src='data:image/png;base64,'+png
      await img.decode()
      function pixels(source){
        ctx.drawImage(source,0,0)
        return ctx.getImageData(0,0,848,480).data
      }
      const game=pixels(img),film=pixels(v)
      function lampY(data){
        let peak=0,line=0
        for(let y=270;y<330;y++){
          let redness=0
          for(let x=280;x<568;x++){
            const i=4*(848*y+x)
            redness+=data[i]-data[i+1]
          }
          if(redness>peak){peak=redness;line=y}
        }
        return line
      }
      let sum=0
      for(let i=0;i<film.length;i+=4)
        for(let k=0;k<3;k++)sum+=Math.abs(game[i+k]-film[i+k])
      return {opacity:Number(getComputedStyle(v).opacity),clock:v.currentTime,
        lamp:lampY(game),target:lampY(film),meanChannelError:sum/(848*480*3)}
    },shot.toString('base64'))
    console.log(key,result)
    assert.equal(result.opacity,0)
    assert.equal(result.clock,0)
    assert.ok(Math.abs(result.lamp-result.target)<=6)
    assert.ok(result.meanChannelError<16)
    await page.close()
  }
}finally{await browser.close()}
