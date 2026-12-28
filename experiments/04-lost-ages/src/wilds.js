import {LOAD,HOLD,PAINT} from '../series/gate.js'
// Keep the rainforest paused and hidden until the existing mouth collider
// accepts the car. No menu, second start button or simulation behind the sand.
export function wildsGate(destination,model){
  if(!destination)return null
  const url=new URL(destination,location.href)
  url.searchParams.set('wilds','')
  url.searchParams.set('vehicle',model)
  url.searchParams.set('journey',location.origin)
  const room=new URLSearchParams(location.search).get('room')
  if(room)url.searchParams.set('room',room)
  url.searchParams.set('arrival','mouth')
  let frame,ready,cancelWait,entering=false,loaded=false
  const matches=e=>e.source===frame.contentWindow&&e.origin===url.origin
  const send=data=>frame.contentWindow.postMessage(data,url.origin)
  function waitFor(type,timeout){
    return new Promise(resolve=>{
      function finish(ok){
        clearTimeout(timer)
        window.removeEventListener('message',receive)
        frame.onerror=null
        cancelWait=null
        resolve(ok)
      }
      function receive(e){
        if(!matches(e))return
        if(e.data?.type===type)finish(true)
        if(e.data?.type==='dimension:failed')finish(false)
      }
      const timer=setTimeout(()=>finish(false),timeout)
      frame.onerror=cancelWait=()=>finish(false)
      addEventListener('message',receive)
    })
  }
  function prepare(){
    if(frame)return
    frame=document.createElement('iframe')
    frame.className='wilds'
    frame.title='Living Wilds'
    frame.inert=true
    frame.allow='autoplay; fullscreen'
    frame.referrerPolicy='origin'
    ready=waitFor('dimension:ready',LOAD)
    loaded=false
    ready.then(ok=>{if(ok)loaded=true})
    frame.src=url.href
    document.documentElement.append(frame)
  }
  async function enter(drive,keys,touches,options){
    if(entering||!drive.finished)return false
    entering=true
    prepare()
    send({type:'dimension:hurry'})
    let release
    function fail(){
      cancelWait?.()
      release?.()
      frame.remove()
      frame=null
      entering=false
      return false
    }
    // The car has already driven on through the tunnel meanwhile. After this the forest is opened directly.
    const deadline=setTimeout(()=>cancelWait?.(),HOLD)
    const available=await ready
    clearTimeout(deadline)
    if(!available)return fail()
    const pointer=[...touches].find(([,key])=>key==='ArrowUp')
    if(pointer){
      const events=['pointerup','pointercancel','lostpointercapture','dimension:release']
      release=e=>{
        if(e?.pointerId!==undefined&&e.pointerId!==pointer[0])return
        send({type:'dimension:release'})
        for(const name of events)removeEventListener(name,release,true)
      }
      for(const name of events)addEventListener(name,release,true)
    }
    const presented=waitFor('dimension:presented',PAINT)
    const held=[...keys].filter(k=>/^(Arrow(Left|Right|Up|Down)|Key[WASD]|Space)$/.test(k))
    frame.inert=false
    frame.focus()
    send({type:'dimension:enter',speed:drive.speed,held,throttle:!!pointer,...options})
    if(!await presented)return fail()
    frame.style.pointerEvents='auto'
    frame.style.opacity='1'
    await frame.animate([
      {opacity:0},{opacity:1}
    ],{duration:options.limited?90:620,easing:'ease-in-out'}).finished.catch(()=>{})
    return true
  }
  function cancel(){
    cancelWait?.()
    frame?.remove()
    frame=null
  }
  // The driver is in the tunnel already: finish loading at full speed.
  const hurry=()=>frame&&!loaded&&send({type:'dimension:hurry'})
  return {prepare,enter,cancel,hurry,get loaded(){return loaded}}
}
