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
    // Lost Ages builds a single vehicle and binds motion settings at startup.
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
      const timeout=setTimeout(()=>finish(false),LOAD)
      window.addEventListener('message',receive)
      frame.onerror=()=>finish(false)
      frame.oncancel=()=>finish(false)
    })
    pending={url:url.href,frame,ready,cancel(){frame.oncancel();frame.remove()}}
    frame.src=url
    // Each world rotates its own body in portrait. Never inherit that transform.
    document.documentElement.append(frame)
  }

  async function enter(prefs,drive,keys,fingers,film,stopTrail){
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
    const throughFilm=film?.style.opacity==='1'
    frame.style.opacity='1'
    if(!frame.animate)return true
    if(limited||!throughFilm){
      await frame.animate([{opacity:0},{opacity:1}],{duration:limited?180:440}).finished.catch(()=>{})
      return true
    }
    // One continuous push through the gold core. Reveal the moving scene
    // through a soft elliptical opening, with a dissolve on older browsers.
    const duration=870
    // The receiving pause/menu may open before the last echo decays.
    const silence=event=>{
      if(event.source===frame.contentWindow&&event.origin===origin&&event.data?.type==='dimension:silence')stopTrail()
    }
    window.addEventListener('message',silence)
    const start=film.style.transform
    const carry=film.animate([{transform:start},{transform:'scale(1.75) '+start}],
      {duration,easing:'ease-out',fill:'forwards'})
    const feather=CSS.supports('mask-image','radial-gradient(black, transparent)')
    if(feather){
      frame.style.maskImage='radial-gradient(ellipse closest-side, black 21%, transparent 99%)'
      frame.style.maskPosition='center'
      frame.style.maskRepeat='no-repeat'
    }
    await frame.animate([
      {opacity:0,maskSize:'12% 20%'},
      {opacity:.94,maskSize:'112% 182%',offset:.45},
      {opacity:1,maskSize:'660% 780%'}
    ],{duration,easing:'cubic-bezier(.26,.45,.4,1)'}).finished.catch(()=>{})
    window.removeEventListener('message',silence)
    carry.cancel()
    frame.style.maskImage=frame.style.maskPosition=frame.style.maskRepeat=''
    return true
  }
  return {prepare,enter}
}
