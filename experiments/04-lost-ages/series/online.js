// A single request in flight, retaining only the latest sample. The existing
// renderer handles interpolation, stale poses, model disposal and reconnects.
const endpoint='https://dimension-sp-multiplayer.marvelousvale64.chatgpt.site/sync'
export function online(params){
  const session={...Object.fromEntries(params),key:crypto.randomUUID()}
  let pose,timer,seen=new Set(),sent=false
  const socket={readyState:0,bufferedAmount:0,send(raw){pose=JSON.parse(raw)},close(){stop(1000)}}
  function request(value){
    return fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',
      headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(4500),
      body:JSON.stringify({...session,pose:value}),keepalive:value===null})
  }
  function stop(code){
    if(socket.readyState===3)return
    socket.readyState=3
    clearTimeout(timer)
    if(sent)void request(null).catch(()=>{})
    socket.onclose?.({code})
  }
  const notify=p=>socket.onmessage?.({data:JSON.stringify(p)})
  async function poll(){
    if(socket.readyState===3)return
    const start=performance.now()
    if(pose){
      try{
        sent=true
        const response=await request(pose)
        if(!response.ok)return stop([400,403,409].includes(response.status)?1008:1011)
        const list=await response.json()
        if(socket.readyState===3)return
        if(socket.readyState===0){socket.readyState=1;socket.onopen?.()}
        const next=new Set(list.map(p=>p.id))
        for(const id of seen)if(!next.has(id))notify({id,type:'leave'})
        for(const p of list)notify(p)
        seen=next
      }catch{return stop(1011)}
    }
    timer=setTimeout(poll,Math.max(25,170-(performance.now()-start)))
  }
  // Accept outgoing poses while awaiting the first server response.
  socket.pending=true
  timer=setTimeout(poll,0)
  return socket
}
