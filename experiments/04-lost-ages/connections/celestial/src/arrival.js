// A linked world is rendered once with its clock stopped. A direct visit runs
// normally, including when a standalone build is embedded by a different host.
const link=new URLSearchParams(location.search).get('journey')
// Ask the browser for the page around this one. A dev server reload changes the
// referrer to this page's own address, which used to break the handoff.
const host=window.parent!==window&&(location.ancestorOrigins?.[0]||document.referrer&&new URL(document.referrer).origin)
export const waiting=Boolean(link&&host&&link===host)
if(waiting)document.body.dataset.mode='standby'

export function arrive(){
  if(!waiting)return Promise.resolve(null)
  return new Promise(resolve=>{
    function enter(event){
      if(event.source!==parent||event.origin!==host||event.data?.type!=='dimension:enter')return
      window.removeEventListener('message',enter)
      resolve(event.data)
    }
    window.addEventListener('message',enter)
    parent.postMessage({type:'dimension:ready',title:document.title},host)
  })
}

// Pointer-up stays in the originating frame. Relay its release through any
// intervening worlds. A new touch or a focus loss also drops the inherited hold.
export function carryThrottle(contacts){
  contacts.set('crossing','ArrowUp')
  function release(e){
    if(e.type==="blur"&&document.body.dataset.mode==="transfer")return
    if(e.type==='message'&&(e.source!==parent||e.origin!==host||e.data?.type!=='dimension:release'))return
    contacts.delete('crossing')
    for(const event of events)window.removeEventListener(event,release)
    window.dispatchEvent(new Event('dimension:release'))
  }
  const events=['message','pointerdown','pointercancel','blur']
  for(const event of events)window.addEventListener(event,release)
}

export function unavailable(){
  if(waiting)parent.postMessage({type:'dimension:failed'},host)
}

// Geometry is requested by the preloading frame, well before input changes
// hands. A direct start or an older source continues to use the local fleet.
export function incomingVehicle(){
  if(!waiting||new URLSearchParams(location.search).get('vehicle')!=='strada-v1')return null
  return new Promise((resolve,reject)=>{
    function receive(event){
      if(event.source!==parent||event.origin!==host||event.data?.type!=='dimension:vehicle')return
      clearTimeout(timeout)
      window.removeEventListener('message',receive)
      resolve(event.data.vehicle)
    }
    const timeout=setTimeout(()=>{
      window.removeEventListener('message',receive)
      reject(new Error('Alpine vehicle unavailable'))
    },10000)
    window.addEventListener('message',receive)
    parent.postMessage({type:'dimension:request-vehicle'},host)
  })
}

export function presented(){
  if(waiting)parent.postMessage({type:'dimension:presented'},host)
}
