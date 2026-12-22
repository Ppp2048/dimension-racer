// Tour messages are accepted only from the embedding world that loaded us.
import type {Lens} from './garage'
export type Entry={rpm?:number,gear?:number,travel?:number,lens?:Lens,held:string[],throttle:boolean,speed:number,metric:boolean,muted:boolean,view:number}
export function receiver(query:URLSearchParams) {
  if(parent===window||!document.referrer||query.get('arrival')!=='rift')return
  const origin=new URL(document.referrer).origin
  if(query.get('journey')!==origin)return
  const send=(type:string)=>parent.postMessage({type:'dimension:'+type,title:document.title},origin)
  const match=(e:MessageEvent)=>e.source===parent&&e.origin===origin
  return {
    fail:()=>send('failed'),
    enter:()=>new Promise<Entry>(resolve=>{
      function receive(e:MessageEvent){
        if(!match(e)||e.data?.type!=='dimension:enter')return
        window.removeEventListener('message',receive)
        resolve(e.data)
      }
      window.addEventListener('message',receive)
      send('ready')
    }),
    onRelease(release:()=>void){
      window.addEventListener('message',e=>{
        if(match(e)&&e.data?.type==='dimension:release')release()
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
  const send=(data:object)=>frame.contentWindow?.postMessage(data,url.origin)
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
    const timer=setTimeout(cancel,45000)
    frame.onerror=cancel
    window.addEventListener('message',receive)
    frame.src=url.href
    document.documentElement.append(frame)
  })
  let forwardTouch=false
  return {
    release(){
      if(forwardTouch)send({type:'dimension:release'})
      forwardTouch=false
    },
    async cross(snapshot:()=>Entry){
      const deadline=setTimeout(cancel,8000)
      const available=await ready
      clearTimeout(deadline)
      if(!available){frame.remove();return false}
      const data=snapshot()
      forwardTouch=data.throttle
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
        const timer=setTimeout(()=>finish(false),4500)
        window.addEventListener('message',receive)
      })
      send({type:'dimension:enter',...data})
      if(!await presented){frame.remove();return false}
      frame.style.opacity='1'
      await frame.animate([{opacity:0},{opacity:1}],{duration:limited?100:310,easing:'ease-out'}).finished.catch(()=>{})
      return true
    }
  }
}
