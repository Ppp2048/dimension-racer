import {createServer} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'

// Exercise the real Lost Ages scene with two Chrome contexts. The plugin
// supplies only a test probe and, on stock builds, the same attach hook.
const testServer=await createServer({
  root:fileURLToPath(new URL('../',import.meta.url)),configFile:false,
  server:{host:'127.0.0.1',port:5275,strictPort:true,hmr:false},
  plugins:[{name:'multiplayer-probe',enforce:'pre',transform(code,id){
    if(!id.endsWith('/src/kingdom.js'))return
    const anchor='scene.add(terrain,car.root)'
    assert.ok(code.includes(anchor))
    if(process.env.ATTACH==='1'){
      code="import {attach as networkAttach} from '../garage/session.js'\n"+code
      code=code.replace('car.update(speed,d.steer,brake,dt)',`car.update(speed,d.steer,brake,dt)
      car.network??=networkAttach(car.root,model,'sand',loadCar)
      car.network(speed,d.steer,brake,dt)`)
    }
    return code.replace(anchor,anchor+`
      window.probe=()=>{
        const peer=scene.children.find(o=>o.userData.remoteVehicle)
        let brake
        peer?.traverse(o=>{if(o.material?.name==='Tail')brake=o.material.emissiveIntensity})
        return {me:car.root.position.toArray(),other:peer?.position.toArray(),name:peer?.name,visible:peer?.visible,brake,angle:peer?.getObjectByName('WheelFL')?.rotation.x}
      }
    `)
  }}]
})
await testServer.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
const problems=[]
try{
  const room='ROAD'+Date.now()
  const player=async model=>{
    const p=await browser.newPage({viewport:{width:960,height:540}})
    p.on('pageerror',e=>{problems.push(e.message);console.log(e.message)})
    p.on('console',m=>{if(m.type()==='error'){problems.push(m.text());console.log(m.text().slice(0,180))}})
    await p.goto('http://127.0.0.1:5275/?vehicle='+model+'&room='+room)
    await p.waitForFunction(()=>document.body.dataset.session==='connected',null,{timeout:45000})
    return p
  }
  const first=process.env.FIRST||'fastback',second=process.env.SECOND||'porsche'
  const a=await player(first),b=await player(second)
  const snapshot=p=>p.evaluate(()=>probe())
  for(const p of [a,b])await p.waitForFunction(()=>document.body.dataset.peers==='1')
  assert.equal((await snapshot(a)).name,'Peer '+second)
  assert.equal((await snapshot(b)).name,'Peer '+first)
  await a.keyboard.down('w')
  await b.waitForFunction(()=>probe().visible)
  const start=await snapshot(b)
  await b.waitForFunction(old=>Math.abs(old-probe().angle)>.1,start.angle)
  await a.keyboard.down('d')
  await b.waitForFunction(()=>Math.abs(probe().other[0])>2)
  await a.keyboard.up('d')
  await b.screenshot({path:'/tmp/garage-drive.jpg'})
  await a.keyboard.up('w')
  await a.keyboard.down('s')
  await b.waitForFunction(()=>probe().brake>3)
  await a.keyboard.up('s')
  console.log('Remote wheel, brake and current pose',await snapshot(b))
  const origin=(await snapshot(a)).other[2]
  await b.keyboard.down('w')
  await a.waitForFunction(z=>probe().visible&&Math.abs(probe().angle)>.05&&Math.abs(z-probe().other[2])>1,origin)
  await b.keyboard.up('w')
  console.log('Return pose',await snapshot(a))
  await a.close()
  await b.waitForFunction(()=>document.body.dataset.peers==='0'&&!probe().other)
  assert.deepEqual(problems,[])
  console.log('Bidirectional drive and disconnect verified')
}finally{
  await browser.close()
  await testServer.close()
}
