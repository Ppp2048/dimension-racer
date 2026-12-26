import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
export const views=[
 ['dry',312,875,3],['wet',312,875,1],['straight',30,40,1],['sweep',4060,2550,1],['canopy',4460,1040,1],
 ['rock',1780,1530,1],['bridge',810,605,1],['mouth',1420,1158,1],['tunnel',1538,1275,1],
 ['village',2180,268,1],['shore',615,500,1],['sunset',668,487,1],['rain',4020,893,2]]
const ref=process.argv.includes('--reference'),folder=ref?'original':'valdora'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.on('console',m=>{if(m.type()==='error'){if(errors.length<3)console.log(m.text().slice(-850));errors.push(m.text())}})
p.on('pageerror',e=>{console.log(e.stack.slice(0,680));errors.push(e.message)})
p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
mkdirSync('views/'+folder,{recursive:true})
try{
 await p.goto(ref?'http://127.0.0.1:5241/?test=1':'http://127.0.0.1:5240/?test&studio&native')
 if(!ref){await p.waitForFunction(()=>window.probe?.().readyAt);await p.selectOption('#backend','off');await p.click('#start')}
 await p.waitForFunction(ref?()=>window.ready:()=>window.studioReady||probe().state==='menu',undefined,{timeout:120000})
 if(!ref&&!await p.evaluate(()=>window.studioReady))throw Error(await p.locator('#note').innerText())
 if(!ref)await p.addStyleTag({content:'#race{display:none!important}'})
 for(const [name,d,s,weather] of views){
  await p.evaluate(({ref,name,d,s,weather})=>{
    const style=name==='sunset'?'sunset':'afternoon'
    if(ref){
      game.rig.weather=weather
      state.traffic=[]
      if(!window.scenic){
        const position=game.positionCamera.bind(game)
        game.positionCamera=(...args)=>{position(...args);game.car.visible=false;game.reflector.visible=false}
        game.updateTraffic=()=>{}
        window.scenic=true
      }
      window.show(d,style,3,null,0)
    }else window.scenic(s,style,weather)
  },{ref,name,d,s,weather})
  await p.waitForTimeout(240)
  console.log(name,await p.evaluate(()=>[document.querySelector('canvas').width,window.game?.view.label,window.game?.camera.fov]))
  await p.screenshot({path:'views/'+folder+'/'+name+'.jpg',quality:93})
  if(errors.length)throw Error('Review rendering errors')
 }
}finally{await b.close()}
