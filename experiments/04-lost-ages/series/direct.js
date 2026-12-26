/*
  Phone control for the published game. The phone and the computer talk straight
  to each other over the Wi-Fi they share. The site only introduces them: the
  phone leaves an offer under the code from the QR picture, the game answers it.
  Both ends look like a WebSocket, so the rest of the code need not know.
*/
const KEYS=new Set(['pause','back','ok','up','down','left','right','camera','reset','sound','look'])
const within=(x,a,b)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):0
// Only these shapes pass. Anything else a phone sends is dropped.
export function fromPhone(m){
  if(!m||typeof m!=='object')return null
  if(typeof m.k==='string')return KEYS.has(m.k)?{k:m.k}:null
  return 's' in m?{s:within(m.s,-1,1),g:within(m.g,0,1),b:within(m.b,0,1),h:m.h?1:0,r:m.r?1:0}:null
}
const wait=ms=>new Promise(done=>setTimeout(done,ms))
async function ask(body){
  const r=await fetch('/phone-link',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(6000)})
  if(r.status===404)return null
  if(!r.ok)throw Error('Link '+r.status)
  return r.json()
}
// One complete description instead of a stream of small ones.
async function described(pc){
  await pc.setLocalDescription()
  const until=performance.now()+2500
  while(pc.iceGatheringState!=='complete'&&performance.now()<until)await wait(40)
  return pc.localDescription.sdp
}
const shell=()=>{
  const s={readyState:0,bufferedAmount:0,onopen:null,onmessage:null,onclose:null}
  s.tell=m=>s.onmessage?.({data:typeof m==='string'?m:JSON.stringify(m)})
  return s
}
const gone=pc=>['failed','closed','disconnected'].includes(pc.connectionState)

/** The game's end. Reports {page,pad} and what the phone sends, like the relay does. */
export function gameLink(code){
  const s=shell();let pc,line,seen='',alive=true,last=null,idle=performance.now(),stop
  const drop=()=>{const old=pc;pc=line=null;old?.close()}
  const lost=from=>{if(from!==pc)return;drop();idle=performance.now();if(alive)s.tell({pad:0})}
  async function answer(offer,id){
    seen=id
    const next=new RTCPeerConnection()
    let fresh=null
    next.ondatachannel=e=>{
      fresh=e.channel
      fresh.onopen=()=>{
        drop();pc=next;line=fresh // The newest phone drives.
        s.tell({pad:1})
        line.send('{"game":1}');if(last)line.send(last)
      }
      fresh.onclose=()=>lost(next)
      fresh.onmessage=e=>{
        if(next!==pc||typeof e.data!=='string'||e.data.length>512)return
        let m;try{m=fromPhone(JSON.parse(e.data))}catch{}
        if(m)s.tell(m)
      }
    }
    next.onconnectionstatechange=()=>{if(gone(next)){if(next===pc)lost(next);else next.close()}}
    await next.setRemoteDescription({type:'offer',sdp:offer})
    await ask({code,side:'game',id,answer:await described(next)})
    setTimeout(()=>{if(next!==pc)next.close()},15000)
  }
  async function run(){
    let misses=0
    while(alive){
      try{
        const r=await ask({code,side:'game'})
        if(!alive)return
        misses=0
        if(s.readyState===0){
          s.readyState=1;s.onopen?.()
          s.tell({page:location.origin+'/pad/#'+code,pad:0})
        }
        if(r?.offer&&r.id!==seen)await answer(r.offer,r.id).catch(()=>{})
      }catch{if(++misses>3)return s.close()}
      // A code nobody scans stops asking after ten minutes. Opening the panel again brings it back.
      if(!line&&performance.now()-idle>600000){s.idle=true;return s.close()}
      await new Promise(done=>{stop=done;setTimeout(done,line?4000:doc()?900:5000)})
    }
  }
  const doc=()=>!document.hidden
  s.send=m=>{if('{'===m[0]&&m.includes('"v"'))last=m;if(line?.readyState==='open'&&line.bufferedAmount<4096)line.send(m)}
  s.close=()=>{
    if(!alive)return
    alive=false;s.readyState=3;stop?.();drop()
    removeEventListener('pagehide',s.close)
    s.onclose?.({code:1000})
  }
  addEventListener('pagehide',s.close)
  void run()
  return s
}

/** The phone's end. */
export function padLink(code){
  const s=shell(),pc=new RTCPeerConnection(),line=pc.createDataChannel('pad'),id=crypto.randomUUID()
  let alive=true
  const end=n=>{if(!alive)return;alive=false;s.readyState=3;removeEventListener('pagehide',bye);pc.close();s.onclose?.({code:n})}
  const bye=()=>end(1000)
  addEventListener('pagehide',bye)
  line.onopen=()=>{s.readyState=1;s.onopen?.()}
  line.onmessage=e=>s.tell(e.data)
  line.onclose=()=>end(1006)
  pc.onconnectionstatechange=()=>{if(gone(pc))end(1006)}
  Object.defineProperty(s,'bufferedAmount',{get:()=>line.bufferedAmount})
  s.send=m=>{if(line.readyState==='open')line.send(m)}
  s.close=()=>end(1000)
  ;(async()=>{
    try{
      const offer=await described(pc)
      if(!await ask({code,side:'pad',id,offer}))return end(4004)
      const until=performance.now()+20000
      while(alive&&performance.now()<until){
        const r=await ask({code,side:'pad',id})
        if(!r)return end(4004)
        if(r.answer){await pc.setRemoteDescription({type:'answer',sdp:r.answer});break}
        await wait(600)
      }
      setTimeout(()=>{if(s.readyState===0)end(1006)},Math.max(0,until-performance.now())&&9000)
    }catch{end(1006)}
  })()
  return s
}
