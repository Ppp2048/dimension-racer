// Match the existing Celestial Divide arrival protocol. Preload one world
// near the third tunnel, never during the opening drive.
export function crossingFrame(destination){
  let pending
  function cancel(){
    pending?.dispose()
    pending=null
  }
  function prepare(){
    if(pending)return
    const url=new URL(destination,location.href)
    url.searchParams.set('journey',location.origin)
    url.searchParams.set('arrival','crossing')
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
        if(event.data?.type==='dimension:failed')finish(false)
        if(event.data?.type==='dimension:ready')finish(true)
      }
      const timeout=setTimeout(()=>finish(false),45000)
      window.addEventListener('message',receive)
      frame.onerror=()=>finish(false)
    })
    pending={frame,ready,origin:url.origin,dispose(){finish(false);frame.remove()}}
    frame.src=url.href
    document.documentElement.append(frame)
  }
  async function enter(payload,input){
    prepare()
    const {frame,ready,origin}=pending
    // Bound the wait at the exit even when starting from a nearby bookmark.
    let timeout
    const available=await Promise.race([ready,new Promise(done=>{timeout=setTimeout(()=>done(false),4500)})])
    clearTimeout(timeout)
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
    frame.contentWindow.postMessage({type:'dimension:enter',...payload,held,throttle:!!throttle},origin)
    // A short wash of portal light masks the change of chase lens and
    // vehicle. It only starts once Celestial is ready and owns input.
    if(!payload.limited){
      const wash=document.createElement('div')
      wash.style.cssText='position:fixed;inset:0;z-index:101;pointer-events:none;background:radial-gradient(ellipse at 51% 43%,#fff 12%,#e6f5ff 62%,#aaceed)'
      document.documentElement.append(wash)
      wash.animate([{opacity:0},{opacity:1,offset:.24},{opacity:.92,offset:.33},{opacity:0}],
        {duration:640,easing:'linear'}).finished.finally(()=>wash.remove())
    }
    frame.style.opacity='1'
    await frame.animate([
      {opacity:0},{opacity:0,offset:.21},{opacity:1,offset:.32},{opacity:1}
    ],{duration:payload.limited?120:640,easing:'linear'}).finished.catch(()=>{})
    return true
  }
  return {prepare,enter,cancel}
}
