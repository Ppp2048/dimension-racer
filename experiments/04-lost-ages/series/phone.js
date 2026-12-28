import {telemetry} from './tour.js'
import {qrPicture} from './qr.js'
import {gameLink} from './direct.js'

/*
  Your phone as the controller. The page shows a QR code, the phone opens the
  controller, and its tilt and pedals arrive here as a gamepad. The outermost
  page holds the link and hands it to the world being driven, so it survives
  every portal. The code travels in a cookie and in the address.
*/
const doc=globalThis.document,CHARS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const outer=!doc||window===window.parent
export const localGame=/^(localhost|127\.0\.0\.1)$/.test(globalThis.location?.hostname||'')
// A relay runs beside a local game, also a packed one: no phone can open an address that only this computer knows.
// A published game names its own relay, or 'direct' when its site only introduces the two.
const relay=!localGame&&import.meta.env?.VITE_PHONE_RELAY||'ws://127.0.0.1:5273'
export const canPhone=localGame||!!import.meta.env?.VITE_PHONE_RELAY
const keys={pause:'Escape',back:'Escape',ok:'Enter',up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',camera:'KeyC',reset:'KeyR',sound:'KeyM',look:'KeyB'}
let link={state:'off',page:'',phone:false},socket,code,retry,tries=0
let want=null,stamp=-1e9,rest=0,read=0
const now={steer:0,gas:0,brake:0,hand:0,back:0}
const garage=()=>!!doc.getElementById('worlds')&&!!doc.getElementById('strip')
const sheet=()=>[...doc.querySelectorAll('dialog[open],.sp-sheet')].some(e=>e.getClientRects().length)
// Driving buttons on the phone, unless something on screen has to be chosen.
const modes=(...list)=>list.includes(doc.body.dataset.mode)
const menuUp=()=>sheet()||modes('pause','menu','finish','cars')||!!doc.querySelector('#sp-loading.ready')||!!doc.querySelector('#overlay .row')?.getClientRects().length
// The pedals stay on the phone through a portal, so the gas can be held all the way.
const between=()=>modes('loading','standby','transfer')||!!doc.getElementById('sp-loading')
const inner=()=>{const f=doc.activeElement;return f?.tagName==='IFRAME'&&f.clientWidth>200&&f.contentWindow?f:null}
const originOf=f=>new URL(f.src||location.href,location.href).origin
export const phoneLink=()=>link

// ---- driving
/** What the phone is asking for, eased between its messages, or null without a phone. */
export function phonePad(){
  const t=performance.now()
  if(!want||t-stamp>500||doc.hidden){now.steer=now.gas=now.brake=now.hand=now.back=0;rest=3;return null}
  // Worlds only trust a gamepad that has been seen at rest, so show that after every menu.
  if(menuUp()||between())rest=3
  if(rest>0){rest--;now.steer=now.gas=now.brake=now.hand=now.back=0;return now}
  const k=1-Math.exp(-Math.min(80,t-read)/28)
  read=t
  now.steer+=(want.s-now.steer)*k
  now.gas=want.g;now.brake=want.b;now.hand=want.h;now.back=want.r?1:0
  return now
}
const button=v=>({value:v,pressed:v>.5,touched:v>0})
// Undo the dead zone that worlds apply to real sticks and triggers. The phone has its own.
const past=x=>x?Math.sign(x)*(.098+.902*Math.min(1,Math.abs(x))):0
function pads(){
  let real=[]
  try{real=[...nativePads?.()||[]]}catch{}
  const p=phonePad()
  if(!p)return real
  const buttons=Array.from({length:17},()=>button(0))
  buttons[0]=button(p.hand);buttons[4]=button(p.back);buttons[6]=button(past(p.brake));buttons[7]=button(past(p.gas))
  return [{id:'Drift Delirium phone',index:7,connected:true,mapping:'standard',timestamp:stamp,axes:[past(p.steer),0,0,0],buttons,vibrationActuator:null},...real]
}
const nativePads=globalThis.navigator?.getGamepads?.bind(navigator)
if(doc&&navigator)try{Object.defineProperty(navigator,'getGamepads',{value:pads,configurable:true})}catch{}
const free=x=>Math.sign(x)*Math.min(1,Math.max(0,(Math.abs(x)-.098)/.902))
let held=[]
/** Adds the phone or a gamepad to a world's own keyboard input. */
export function withPad(input){
  const p=doc&&pads().find(p=>p?.connected&&p.mapping==='standard')
  if(!p){held=[];return input}
  const v=i=>p.buttons[i]?.value||0,steer=free(p.axes[0]||0)
  for(const [i,key] of [[9,'Escape'],[3,'KeyC'],[2,'KeyR']]){
    const on=v(i)>.5
    if(on&&!held[i])press(key)
    held[i]=on
  }
  return {...input,throttle:Math.max(+input.throttle||0,free(v(7))),brake:Math.max(+input.brake||0,free(v(6))),
    handbrake:input.handbrake||v(0)>.5,steer:Math.max(-1,Math.min(1,(+input.steer||0)+steer))}
}

// ---- menus
function press(key){
  const at=doc.activeElement&&doc.activeElement!==doc.documentElement?doc.activeElement:doc.body
  const box=[...doc.querySelectorAll('dialog[open]')].at(-1)
  const init={code:key,key:key.startsWith('Key')?key.slice(3).toLowerCase():key,bubbles:true,cancelable:true,composed:true}
  const taken=!at.dispatchEvent(new KeyboardEvent('keydown',init))
  at.dispatchEvent(new KeyboardEvent('keyup',init))
  if(taken)return
  // A browser does these two for real keys only.
  if(key==='Enter'&&at.isConnected&&at.matches('button,a,summary'))at.click()
  if(key==='Escape'&&box?.open){const e=new Event('cancel',{cancelable:true});if(box.dispatchEvent(e))box.close()}
}
function act(m){
  if(m.k){if(!doc.hidden&&Object.hasOwn(keys,m.k))press(keys[m.k]);return}
  if('s' in m){
    if(performance.now()-stamp>1000)rest=3
    want=m;stamp=performance.now()
  }
}
function deliver(m){
  const f=inner()
  if(!f)return act(m)
  want=null
  f.contentWindow.postMessage({spPhone:m},originOf(f))
}

// ---- the link, held by the outermost page
function share(){
  dispatchEvent(new CustomEvent('sp-phone'))
  for(const f of doc.querySelectorAll('iframe'))f.contentWindow?.postMessage({spPhoneLink:link},originOf(f))
}
function set(next){link={...link,...next};share()}
const cookie=()=>doc.cookie.match(/(?:^|; )sp-phone-code=([A-HJ-NP-Z2-9]{10})/)?.[1]
const store=v=>{doc.cookie='sp-phone-code='+(v||'')+'; path=/; samesite=lax'+(v?'':'; max-age=0')}
export const phoneCode=()=>doc&&cookie()||undefined
function connect(){
  clearTimeout(retry)
  if(socket)return
  code||=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>CHARS[b%32]).join('')
  store(code)
  if(link.state==='off')set({state:'opening'})
  const ws=socket=relay==='direct'?gameLink(code):new WebSocket(relay+'/?game='+code)
  ws.onopen=()=>{tries=0}
  ws.onmessage=e=>{
    let m;try{m=JSON.parse(e.data)}catch{return}
    if(typeof m.page==='string')set({state:'ready',page:/^https?:\/\//.test(m.page)?m.page:'',phone:!!m.pad})
    else if('pad' in m){set({phone:!!m.pad});if(!m.pad)want=null}
    else deliver(m)
  }
  ws.onclose=()=>{
    if(socket!==ws)return
    socket=null;want=null
    if(!code)return
    if(ws.idle)return set({state:'lost',phone:false}) // Nobody scanned the code for ten minutes.
    set({state:++tries>2?'lost':'opening',phone:false})
    retry=setTimeout(connect,Math.min(5000,400*tries))
  }
}
export function dropPhone(){
  if(!outer)return parent.postMessage({spPhoneUp:{ask:'drop'}},'*')
  code='';store('')
  const ws=socket;socket=null;ws?.close()
  clearTimeout(retry);want=null
  set({state:'off',page:'',phone:false})
}
function begin(){outer?connect():parent.postMessage({spPhoneUp:{ask:'open'}},'*')}

const unit=()=>[...doc.querySelectorAll('#units,#unit')].find(e=>e.tagName==='SPAN')
function report(m){
  if(!outer)return parent.postMessage({spPhoneUp:m},'*')
  if(socket?.readyState===1)socket.send(JSON.stringify(m))
}
if(doc){
  addEventListener('message',e=>{
    const d=e.data
    if(!d||typeof d!=='object')return
    if(d.spPhone&&!outer&&e.source===parent)return deliver(d.spPhone)
    if(d.spPhoneLink&&!outer&&e.source===parent){link=d.spPhoneLink;return share()}
    if(d.spPhoneUp){
      const f=[...doc.querySelectorAll('iframe')].find(f=>f.contentWindow===e.source)
      if(!f||e.origin!==originOf(f))return
      const {ask,...m}=d.spPhoneUp
      if(!outer)parent.postMessage({spPhoneUp:d.spPhoneUp},'*')
      else if(ask==='open')connect()
      else if(ask==='drop')dropPhone()
      else if(ask==='link')share()
      else if(f===inner())report(m)
    }
  })
  if(outer){
    const url=new URL(location.href),given=url.searchParams.get('phone')
    if(given!==null){url.searchParams.delete('phone');history.replaceState(history.state,'',url)}
    code=/^[A-HJ-NP-Z2-9]{10}$/.test(given||'')?given:cookie()
    if(code)connect()
  }else parent.postMessage({spPhoneUp:{ask:'link'}},'*')
  setInterval(()=>{
    if(!link.phone||inner()||doc.hidden||!outer&&doc.body.dataset.mode==='standby')return
    if(garage())return report({v:0,g:0,r:0,m:'menu',w:'garage',u:0})
    const moving=performance.now()-(telemetry.at??-1e9)<400
    report({v:moving?telemetry.speed:0,g:telemetry.gear||0,r:telemetry.rpm||0,m:menuUp()?'menu':'drive',w:telemetry.world||'',u:/mph/i.test(unit()?.textContent||'')?1:0})
  },100)
  const buzz=ms=>()=>{if(link.phone&&!inner())report({buzz:ms})}
  addEventListener('sp-whoosh',buzz(120))
  addEventListener('sp-smash',buzz(180))
  // Browsers keep a page silent until someone touches this computer.
  let hint
  const quiet=()=>{
    const show=link.phone&&!inner()&&!garage()&&!sheet()&&navigator.userActivation&&!navigator.userActivation.hasBeenActive
    if(show&&!hint){
      hint=doc.createElement('div')
      hint.setAttribute('role','status')
      hint.textContent='Click once on this screen for sound and full screen'
      hint.style.cssText='position:fixed;left:50%;bottom:9%;transform:translateX(-50%);z-index:40;padding:10px 18px;border-radius:8px;background:#0b1016d9;color:#fff;font:600 16px system-ui;pointer-events:none'
      doc.body.append(hint)
    }else if(!show&&hint){hint.remove();hint=null}
  }
  setInterval(quiet,700)
}

// ---- the panel with the QR code
const style=`#sp-phone{border:0;padding:0;margin:auto;width:min(720px,94vw);max-height:94vh;overflow:auto;border-radius:14px;background:#10161d;color:#f3f6f8;font:500 17px/1.45 system-ui;box-shadow:0 30px 90px #000b}
#sp-phone [hidden]{display:none!important}
#sp-phone::backdrop{background:#05080cb8}
#sp-phone>div{display:grid;grid-template-columns:minmax(200px,300px) 1fr;gap:30px;padding:30px;align-items:center}
#sp-phone figure{margin:0;border-radius:10px;overflow:hidden;background:#fff;aspect-ratio:1;display:grid;place-items:center;color:#44505c;text-align:center}
#sp-phone figure svg{width:100%;display:block}
#sp-phone h2{margin:0 0 12px;font:italic 800 40px/1 "Barlow Condensed",system-ui;text-transform:uppercase}
#sp-phone ol{margin:0 0 14px;padding-left:22px}#sp-phone li{margin:5px 0}
#sp-phone small{display:block;color:#a9b6c2;font-size:14px;line-height:1.45}
#sp-phone [role=status]{margin:16px 0;font-weight:700;color:#ffc24b}
#sp-phone .row{display:flex;gap:10px;flex-wrap:wrap}
#sp-phone button{height:auto;min-height:44px;width:auto;white-space:nowrap;padding:0 20px;border:0;border-radius:8px;background:#ffc24b;color:#14181c;font:700 16px system-ui;cursor:pointer}
#sp-phone button+button{background:#2a3540;color:#fff}
#sp-phone button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(max-width:560px){#sp-phone>div{grid-template-columns:1fr;gap:18px;padding:20px}#sp-phone figure{max-width:240px}}`
export function openPhone(){
  if(doc.getElementById('sp-phone'))return
  begin()
  const box=doc.createElement('dialog'),last=doc.activeElement
  box.id='sp-phone';box.setAttribute('aria-labelledby','sp-phone-title')
  box.innerHTML=`<style>${style}</style><div><figure></figure><section><h2 id="sp-phone-title">Drive with your phone</h2>
<ol><li>Join the same Wi-Fi as this computer.</li><li>Point your phone’s camera at the code.</li><li>Open the link and tap Start.</li></ol>
<small class="safe">Your phone will warn that the page is not private, because this computer made its own certificate. Choose Advanced or Show details, then continue.</small>
<p role="status"></p><div class="row"><button type="button">Close</button><button type="button" hidden>Disconnect phone</button></div></section></div>`
  const [close,drop]=box.querySelectorAll('.row button'),frame=box.querySelector('figure'),say=box.querySelector('[role=status]')
  let shown='',was=link.phone
  const paint=()=>{
    const local=/^https?:\/\/(\d+\.){3}\d+/.test(link.page)
    box.querySelector('.safe').hidden=!local||!link.page.startsWith('https')
    box.querySelector('li').hidden=!local&&relay!=='direct'
    if(link.page!==shown){shown=link.page;frame.innerHTML=shown?qrPicture(shown):'Preparing the code'}
    say.textContent=link.phone?'Phone connected. It is driving now.':link.state==='lost'?'The phone link is not running on this computer.':link.state==='ready'?link.page?'Waiting for your phone':'This computer is not on a network.':'Preparing the code'
    drop.hidden=!link.phone
    if(link.phone&&!was)setTimeout(()=>box.close(),1300)
    was=link.phone
  }
  close.onclick=()=>box.close()
  drop.onclick=()=>{dropPhone();box.close()}
  addEventListener('sp-phone',paint)
  box.onclose=()=>{removeEventListener('sp-phone',paint);box.remove();last?.isConnected&&last.focus({preventScroll:true})}
  box.addEventListener('keydown',e=>{
    if(!e.code.startsWith('Arrow'))return
    e.preventDefault();e.stopPropagation()
    ;(doc.activeElement===close&&!drop.hidden?drop:close).focus()
  })
  doc.body.append(box)
  paint()
  box.showModal();close.focus()
}
