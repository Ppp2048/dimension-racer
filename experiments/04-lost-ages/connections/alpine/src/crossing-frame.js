// Match the existing Celestial Divide arrival protocol. Preload one world
// near the third tunnel, never during the opening drive.
export function crossingFrame(destination,getVehicle){
  let pending
  function cancel(){
    pending?.dispose()
    pending=null
  }
  function prepare(car){
    const signature=[car.data.id,...car.params.paintRGB.value.toArray(),...car.params.coachFinish.value.toArray()].join(',')
    if(pending?.signature===signature)return
    cancel()
    const url=new URL(destination,location.href)
    url.searchParams.set('journey',location.origin)
  const room=new URLSearchParams(location.search).get('room')
  if(room)url.searchParams.set('room',room)
    url.searchParams.set('arrival','crossing')
    url.searchParams.set('vehicle','strada-v1')
    const frame=document.createElement('iframe')
    frame.title='Celestial Divide'
    frame.tabIndex=-1
    frame.allow='autoplay; fullscreen'
    frame.referrerPolicy='origin'
    frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;opacity:0;pointer-events:none;z-index:100'
    frame.inert=true
    let finish
    const ready=new Promise(resolve=>{
      finish=ok=>{
        clearTimeout(timeout)
        window.removeEventListener('message',receive)
        resolve(ok)
      }
      function receive(event){
        if(event.source!==frame.contentWindow||event.origin!==url.origin)return
        if(event.data?.type==='dimension:request-vehicle'){
          frame.contentWindow.postMessage({type:'dimension:vehicle',vehicle:getVehicle()},url.origin)
        }
        if(event.data?.type==='dimension:failed')finish(false)
        if(event.data?.type==='dimension:ready')finish(true)
      }
      const timeout=setTimeout(()=>finish(false),45000)
      window.addEventListener('message',receive)
      frame.onerror=()=>finish(false)
    })
    pending={signature,frame,ready,origin:url.origin,dispose(){finish(false);frame.remove()}}
    frame.src=url.href
    document.documentElement.append(frame)
  }
  async function enter(payload,input,car){
    prepare(car)
    const {frame,ready,origin}=pending
    // Bound the wait at the exit even when starting from a nearby bookmark.
    // At the gate already: ask the next world to stop loading politely.
    const nag=setInterval(()=>frame.contentWindow?.postMessage({type:'dimension:hurry'},origin),150)
    frame.contentWindow?.postMessage({type:'dimension:hurry'},origin)
    let timeout
    const available=await Promise.race([ready,new Promise(done=>{timeout=setTimeout(()=>done(false),4500)})])
    clearTimeout(timeout)
    clearInterval(nag)
    if(!available){
      cancel()
      return false
    }
    const held=[...input.keys].filter(code=>/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Space)$/.test(code))
    const throttle=[...input.deck.active].find(([,control])=>control.type==='throttle')
    if(throttle){
      const events=['pointerup','pointercancel','lostpointercapture']
      const release=e=>{
        if(e.pointerId!==throttle[0])return
        frame.contentWindow.postMessage({type:'dimension:release'},origin)
        for(const event of events)window.removeEventListener(event,release,true)
      }
      for(const event of events)window.addEventListener(event,release,true)
    }
    frame.inert=false
    frame.style.pointerEvents='auto'
    frame.focus()
    const presented=new Promise(resolve=>{
      const finish=()=>{
        clearTimeout(timeout)
        window.removeEventListener('message',receive)
        resolve()
      }
      function receive(event){
        if(event.source===frame.contentWindow&&event.origin===origin&&event.data?.type==='dimension:presented')finish()
      }
      const timeout=setTimeout(finish,350)
      window.addEventListener('message',receive)
    })
    frame.contentWindow.postMessage({type:'dimension:enter',...payload,held,throttle:!!throttle},origin)
    // Blend matched lenses through the moving portal. Avoid a full-screen
    // white cut, and wait for the destination's actual first painted frame.
    await presented
    // Hide the outgoing instruments only once the destination has painted.
    const oldHUD=document.getElementById('hud')
    if(oldHUD)oldHUD.hidden=true
    frame.style.opacity='1'
    await frame.animate([{opacity:0},{opacity:1}],{
      duration:payload.limited?100:220,easing:'ease-in-out'
    }).finished.catch(()=>{})
    return true
  }
  return {prepare,enter,cancel}
}
