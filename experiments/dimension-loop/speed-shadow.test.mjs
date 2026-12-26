// Build and serve the Tour first. Inspect the actual dashboard canvas and
// GL uniforms, leaving instrumentation out of the game and FPS runs.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {labels,chapters} from './chapters.mjs'

const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5273)
const out='test-results/clusters'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  function error(message){
    if(!errors.length)console.error(message.slice(0,900))
    if(errors.length<3)errors.push(message.slice(0,200))
  }
  p.on('pageerror',e=>error(e.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|feedback loop|GL ERROR/i.test(m.text()))error(m.text())})
  p.on('response',r=>{if(r.status()>=400)error(r.url())})
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText
    proto.fillText=function(t,x,y,w){
      if((this.canvas.width===160&&this.canvas.height===160||this.canvas.width===256&&this.canvas.height===128)&&(x===0||x===-74)){
        if(/^\d+$/.test(t))window.cluster=t
        if(t==='km/h'||t==='mph')window.units=t
      }
      return draw.apply(this,arguments)
    }
    const gl=WebGL2RenderingContext.prototype,location=gl.getUniformLocation,send=gl.uniform2f
    const rays=new WeakSet()
    gl.getUniformLocation=function(program,name){
      const id=location.call(this,program,name)
      if(name==='ray'&&id)rays.add(id)
      return id
    }
    gl.uniform2f=function(id,x,y){
      if(rays.has(id))window.projection=[x,y]
      return send.apply(this,arguments)
    }
  })
  // Same handoff as the host, without keeping adjacent chapters running.
  await p.route(base+'/instruments/*',route=>{
    const [id,num]=route.request().url().split('/').pop().split('-')
    const model=Number(num),arrival=chapters.find(c=>c[0]===id)[3]??''
    const metric=model%2===0
    return route.fulfill({contentType:'text/html',body:`<style>body{margin:0}iframe{width:100%;height:100%;border:none}</style>
      <script>onmessage=e=>{
       if(e.origin!==location.origin||e.data.type!=='dimension:ready')return
       e.source.focus()
       e.source.postMessage({type:'dimension:enter',model:${model},speed:35,gear:3,muted:true,assist:true,
        held:['KeyW'],metric:${metric},view:0,limited:false},location.origin)
      }</script>
      <iframe src="/${id}/?loop&inspect&journey=${base}&chapter=${id}&car=${model}&arrival=${arrival}${id==='wilds'?'&wilds=1':''}"></iframe>`})
  })
  const requested=process.argv.slice(2)
  const checks=requested.length?requested:[
    ...labels.map((_,i)=>'glitched-'+i),'valdora-0','celestial-2','paper-3','ages-9','wilds-4']
  for(const key of checks){
    const [id,index]=key.split('-'),model=Number(index)
    await p.goto(base+'/instruments/'+key,{waitUntil:'domcontentloaded'})
    const f=await (await p.waitForSelector('iframe')).contentFrame()
    await f.waitForFunction(()=>/^(running|driving)$/.test(window.loopRead?.().mode)&&window.projection,null,{timeout:175000})
    await f.evaluate(()=>window.focus())
    await p.keyboard.down('w')
    const station={wilds:145,paper:740,ages:205,celestial:135,glitched:68,valdora:115}[id]
    await f.waitForFunction(target=>loopRead().s>=target,station,{timeout:75000})
    await p.screenshot({path:out+'/road-'+key+'.jpg',quality:93})
    for(let i=0;i<4;i++)await p.keyboard.press('c')
    await f.waitForFunction(()=>loopRead().camera.index===4)
    const read=()=>f.evaluate(()=>{
      const state=loopRead(),dial=document.querySelector('.tour-dial')
      const {width,height,bottom,left}=dial.getBoundingClientRect()
      return {index:state.model,expected:Math.round(Math.abs(state.speed)*3.6*(state.model%2?.621371:1)),
        text:dial.querySelector('strong').textContent,unit:dial.querySelector('#unit').textContent,
        angle:dial.querySelector('.hand').getAttribute('transform'),panel:window.cluster,units:window.units,
        fits:width===height&&width<=196&&bottom<=innerHeight&&left>=0,ray:window.projection}
    })
    const a=await read()
    await p.screenshot({path:out+'/inside-'+key+'.jpg',quality:96})
    await p.keyboard.up('w')
    await p.keyboard.down('s')
    await f.waitForFunction(text=>document.querySelector('.tour-dial strong').textContent!==text,a.text)
    await p.waitForTimeout(360)
    const b=await read()
    await p.keyboard.up('s')
    for(const v of [a,b]){
      assert.equal(v.index,model)
      assert.ok(v.fits)
      assert.equal(v.unit,model%2?'mph':'km/h')
      assert.equal(v.text,String(v.expected))
      if(model!==1){
        assert.equal(v.text,v.panel)
        assert.equal(v.unit,v.units)
      }
      assert.ok(v.ray.every(Number.isFinite)&&Math.hypot(...v.ray)>.01)
    }
    assert.notEqual(a.angle,b.angle)
    assert.notEqual(a.text,b.text)
    assert.deepEqual(errors,[])
    console.log(key,labels[model],a.text,b.text,b.unit,'ray',b.ray.map(v=>v.toFixed(2)).join('/'))
  }
}finally{await browser.close()}
