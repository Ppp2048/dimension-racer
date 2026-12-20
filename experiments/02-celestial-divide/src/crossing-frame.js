// The outgoing course owns exactly one pending destination. Its successor
// cannot preload another course until it actually becomes the active view.
export function crossingFrame(destination,arrival){
  let pending
  function prepare({model,limited}){
    if(!destination)return
    const url=new URL(destination,location.href)
    url.searchParams.set('journey',location.origin)
    url.searchParams.set('arrival',arrival)
    // Lost Ages builds a single vehicle and binds motion settings at startup.
    if(arrival==='rift'){
      url.searchParams.set('car',model)
      url.searchParams.set('limited',Number(limited))
    }
    if(pending?.url===url.href)return
    pending?.cancel()
    const frame=document.createElement('iframe')
    frame.title='Dimension SP'
    frame.tabIndex=-1
    frame.allow='autoplay; fullscreen'
    frame.referrerPolicy='origin'
    frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;opacity:0;pointer-events:none;z-index:100'
    frame.inert=true
    const ready=new Promise(resolve=>{
      const finish=ok=>{
        clearTimeout(timeout)
        window.removeEventListener('message',receive)
        resolve(ok)
      }
      function receive(event){
        if(event.source!==frame.contentWindow||event.origin!==url.origin)return
        if(event.data?.type==='dimension:failed')finish(false)
        if(event.data?.type==='dimension:ready'){
          frame.title=event.data.title
          finish(true)
        }
      }
      const timeout=setTimeout(()=>finish(false),45000)
      window.addEventListener('message',receive)
      frame.onerror=()=>finish(false)
      frame.oncancel=()=>finish(false)
    })
    pending={url:url.href,frame,ready,cancel(){frame.oncancel();frame.remove()}}
    frame.src=url
    // Each world rotates its own body in portrait. Never inherit that transform.
    document.documentElement.append(frame)
  }

  async function enter(prefs,drive,keys,fingers){
    prepare(prefs)
    const {frame,ready,url}=pending
    if(!await ready){
      pending.cancel()
      pending=null
      return false
    }
    const {model,limited,metric,muted,view}=prefs
    const held=[...keys].filter(code=>/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Space)$/.test(code))
    const origin=new URL(url).origin
    const throttle=[...fingers].find(([,key])=>key==='ArrowUp')
    if(throttle){
      const release=e=>{
        if(e.pointerId!==undefined&&e.pointerId!==throttle[0])return
        frame.contentWindow.postMessage({type:'dimension:release'},origin)
        for(const event of events)window.removeEventListener(event,release,true)
      }
      const events=['pointerup','pointercancel','lostpointercapture','dimension:release']
      for(const event of events)window.addEventListener(event,release,true)
    }
    frame.inert=false
    frame.style.pointerEvents='auto'
    frame.focus()
    frame.contentWindow.postMessage({
      type:'dimension:enter',model,limited,metric,muted,view,held,throttle:!!throttle,
      speed:drive.speed,gear:drive.gear,thunder:!!drive.finale
    },origin)
    const duration=limited?170:840
    const glare=limited?1:1.27
    frame.style.opacity='1'
    if(!frame.animate)return true
    await frame.animate([
      {opacity:limited?0:1,clipPath:limited?'none':'circle(0% at 73% 50%)',filter:'brightness('+glare+')'},
      {opacity:1,clipPath:limited?'none':'circle(94% at 73% 50%)',filter:'brightness(1)'}
    ],{duration,easing:'ease-out'}).finished.catch(()=>{})
    return true
  }
  return {prepare,enter}
}
