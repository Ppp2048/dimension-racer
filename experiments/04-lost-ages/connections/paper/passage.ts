// Tour messages are accepted only from the embedding world that loaded us.
import type {Lens} from './garage'
import {LOAD,HOLD,PAINT} from './series/gate.js'
export type Entry={
  motor?:MessagePort,touches?:string[],lateral?:number,along?:number,steer?:number,slip?:number,offset?:number,heading?:number,
  rpm?:number,gear?:number,travel?:number,lens?:Lens,held:string[],throttle:boolean,speed:number,metric:boolean,muted:boolean,view:number}
export function receiver(query:URLSearchParams) {
  // Ask the browser for the page around this one. A dev server reload changes the
  // referrer to this page's own address, which used to break the handoff.
  const around=globalThis.location?.ancestorOrigins?.[0]||document.referrer
  if(parent===window||!around||query.get('arrival')!=='rift')return
  const origin=new URL(around).origin
  if(query.get('journey')!==origin)return
  const send=(type:string)=>parent.postMessage({type:'dimension:'+type,title:document.title,continuous:true},origin)
  const match=(e:MessageEvent)=>e.source===parent&&e.origin===origin
  return {
    fail:()=>send('failed'),
    enter:()=>new Promise<Entry>(resolve=>{
      function receive(e:MessageEvent){
        if(!match(e)||e.data?.type!=='dimension:enter')return
        window.removeEventListener('message',receive)
        resolve({...e.data,motor:e.ports[0]})
      }
      window.addEventListener('message',receive)
      send('ready')
    }),
    onRelease(release:(key:string)=>void){
      window.addEventListener('message',e=>{
        if(match(e)&&e.data?.type==='dimension:release')release(e.data.key??'ArrowUp')
      })
    }
  }
}

// The Lost Ages build already accepts a moving arrival under a portal flare.
// Use that entry when linked. Standalone pages keep the original paper URL.
export function clockGate(destination:string|undefined,limited:boolean,index:number,model:string){
  if(!destination)return
  const url=new URL(destination,location.href)
  if(!/^https?:$/.test(url.protocol)||url.origin===location.origin&&url.pathname===location.pathname)return
  url.searchParams.set('journey',location.origin)
  const room=new URLSearchParams(location.search).get('room')
  if(room)url.searchParams.set('room',room)
  url.searchParams.set('arrival','paper')
  url.searchParams.set('limited',String(+limited))
  url.searchParams.set('car',String(index))
  url.searchParams.set('vehicle',model)
  const frame=document.createElement('iframe')
  frame.title='Lost Ages'
  frame.referrerPolicy='origin'
  frame.allow='autoplay; fullscreen'
  frame.inert=true
  frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:100;opacity:0;pointer-events:none'
  const send=(data:object,ports:MessagePort[]=[])=>frame.contentWindow?.postMessage(data,url.origin,ports)
  let cancel:()=>void
  const ready=new Promise<boolean>(resolve=>{
    function finish(ok:boolean){
      window.removeEventListener('message',receive)
      clearTimeout(timer)
      frame.onerror=null
      resolve(ok)
    }
    function receive(e:MessageEvent){
      if(e.origin!==url.origin||e.source!==frame.contentWindow)return
      if(e.data?.type==='dimension:ready')finish(true)
      if(e.data?.type==='dimension:failed')finish(false)
    }
    cancel=()=>finish(false)
    const timer=setTimeout(cancel,LOAD)
    frame.onerror=cancel
    window.addEventListener('message',receive)
    frame.src=url.href
    document.documentElement.append(frame)
  })
  const forwarded=new Set<string>()
  return {
    cancel(){cancel();frame.remove()},
    release(key:string){
      if(forwarded.delete(key))send({type:'dimension:release',key})
    },
    async cross(snapshot:()=>Entry){
      const deadline=setTimeout(cancel,HOLD)
      // At the gate already: ask the next world to stop loading politely.
      const nag=setInterval(()=>send({type:'dimension:hurry'}),150)
      send({type:'dimension:hurry'})
      const available=await ready
      clearInterval(nag)
      clearTimeout(deadline)
      if(!available){frame.remove();return false}
      const {motor,...data}=snapshot()
      for(const key of data.touches??[])forwarded.add(key)
      frame.inert=false
      frame.style.pointerEvents='auto'
      frame.focus()
      // Wait for the desert to render a moving frame with our camera,
      // rather than dissolving onto its parked, precompiled pose.
      const presented=new Promise<boolean>(resolve=>{
        function finish(ok:boolean){
          clearTimeout(timer)
          window.removeEventListener('message',receive)
          resolve(ok)
        }
        function receive(e:MessageEvent){
          if(e.source!==frame.contentWindow||e.origin!==url.origin)return
          if(e.data?.type==='dimension:presented')finish(true)
          if(e.data?.type==='dimension:failed')finish(false)
        }
        const timer=setTimeout(()=>finish(false),PAINT)
        window.addEventListener('message',receive)
      })
      send({type:'dimension:enter',...data},motor?[motor]:[])
      if(!await presented){frame.remove();return false}
      frame.style.opacity='1'
      await frame.animate([{opacity:0},{opacity:1}],{duration:limited?100:310,easing:'ease-out'}).finished.catch(()=>{})
      return true
    }
  }
}
