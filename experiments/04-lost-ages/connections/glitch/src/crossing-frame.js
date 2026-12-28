// The outgoing course owns exactly one pending destination. Its successor
// cannot preload another course until it actually becomes the active view.
import {vehicles} from './garage.js'
import {LOAD,HOLD,within} from '../series/gate.js'
export function crossingFrame(destination,arrival){
  let pending
  function prepare({model,limited}){
    if(!destination)return
    const url=new URL(destination,location.href)
    url.searchParams.set('journey',location.origin)
  const room=new URLSearchParams(location.search).get('room')
  if(room)url.searchParams.set('room',room)
    url.searchParams.set('arrival',arrival)
    // The next world builds a single vehicle and binds motion settings at startup.
    if(model>=3)url.searchParams.set('vehicle',vehicles[model])
    if(arrival==='rift'||model>=3){
      url.searchParams.set('car',model)
      url.searchParams.set('limited',Number(limited))
    }
    if(pending?.url===url.href)return
    pending?.cancel()
    const frame=document.createElement('iframe')
    frame.title='Drift Delirium'
    frame.tabIndex=-1
    frame.allow='autoplay; fullscreen'
    frame.referrerPolicy='origin'
    frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;opacity:0;pointer-events:none;z-index:100'
    frame.inert=true
    let continuous=false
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
          continuous=event.data.continuous===true
          frame.title=event.data.title
          finish(true)
        }
      }
      const timeout=setTimeout(()=>finish(false),LOAD)
      window.addEventListener('message',receive)
      frame.onerror=()=>finish(false)
      frame.oncancel=()=>finish(false)
    })
    pending={url:url.href,frame,ready,get continuous(){return continuous},cancel(){frame.oncancel();frame.remove()}}
    frame.src=url
    // Each world rotates its own body in portrait. Never inherit that transform.
    document.documentElement.append(frame)
  }

  async function enter(prefs,drive,keys,fingers,sound){
    prepare(prefs)
    const {frame,ready,url}=pending
    // At the gate already: ask the next world to stop loading politely.
    const nag=setInterval(()=>frame.contentWindow?.postMessage({type:'dimension:hurry'},new URL(url).origin),150)
    frame.contentWindow?.postMessage({type:'dimension:hurry'},new URL(url).origin)
    const available=await within(ready,HOLD)
    clearInterval(nag)
    if(!available){
      pending.cancel()
      pending=null
      return false
    }
    const {model,limited,metric,muted,view}=prefs
    const held=[...keys].filter(code=>/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Space)$/.test(code))
    const origin=new URL(url).origin
    const port=pending.continuous?sound.delegate():undefined
    if(!port)sound.setMuted(true)
    const touches=[...new Set(fingers.values())]
    const throttle=touches.includes('ArrowUp')
    if(touches.length){
      const down=new Map(fingers)
      const release=e=>{
        const id=e.pointerId??'crossing'
        const key=down.get(id)
        if(!down.delete(id))return
        if(![...down.values()].includes(key)&&(key==='ArrowUp'||pending.continuous))
          frame.contentWindow.postMessage({type:'dimension:release',key},origin)
        if(!down.size)for(const event of events)window.removeEventListener(event,release,true)
      }
      const events=['pointerup','pointercancel','lostpointercapture','dimension:release']
      for(const event of events)window.addEventListener(event,release,true)
    }
    frame.inert=false
    frame.style.pointerEvents='auto'
    frame.focus()
    frame.contentWindow.postMessage({
      type:'dimension:enter',model,limited,metric,muted,view,held,throttle,touches,lens:drive.lens,
      steer:drive.steer,lateral:drive.lateral,slip:drive.slip,
      speed:drive.speed,gear:drive.gear,rpm:drive.rpm,travel:drive.wheelTravel
    },origin,port?[port]:[])
    const duration=limited?120:680
    const glare=limited||arrival==='rift'?1:2.7
    frame.style.opacity='1'
    await frame.animate([
      {opacity:0,filter:'brightness('+glare+')'},
      {opacity:1,filter:'brightness(1)'}
    ],{duration,easing:'ease-out'}).finished
    return true
  }
  return {prepare,enter}
}
