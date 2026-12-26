import {fullscreen} from './wilds/fullscreen.mjs'
import {motorBus} from './wilds/motor.mjs'
import {controller} from './phone/desktop.mjs'
import {chapters,validCar} from './chapters.mjs'

const query=new URLSearchParams(location.search)
const motor=motorBus(query.has('inspect'))
// Retire the old opt-in ID on upgrade. Never read or send its value.
try{localStorage.removeItem('dimension-racer.stats.v1')}catch{}
let countPlay
if(document.documentElement.hasAttribute('data-plays')&&!query.has('inspect')&&query.get('flight')!=='preview'){
  try{
    const {counters}=await import('./wilds/tour-stats.mjs')
    const totals=counters(fetch.bind(window))
    countPlay=totals.play
    const onVisible=()=>{
      if(document.visibilityState!=='visible')return
      document.removeEventListener('visibilitychange',onVisible)
      totals.open()
    }
    document.addEventListener('visibilitychange',onVisible)
    onVisible()
  }catch{console.warn('Play counter unavailable')}
}
let sharedMotor=false
let paused=false,backdrop
const status=document.querySelector('aside'),retry=status.querySelector('button')
const keys=new Set(),driving=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space'])
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const car=Number(query.get('car'))
let incoming={assist:query.has('assist')&&!query.has('manual'),model:validCar(car)?car:0,speed:0,gear:1,view:0,metric:!query.has("mph"),
  limited:reduce||query.has('limited'),muted:query.has('muted')}
let current,next,gas,standby,cooling
const isolate=document.documentElement.hasAttribute('data-sites')&&location.hostname==='127.0.0.1'&&!query.has('shared')
const menu=document.getElementById("grid")
let first=Math.max(0,chapters.findIndex(([id])=>id===query.get('start')))
for(const button of document.querySelectorAll('.expand'))fullscreen(button,()=>current?.frame.contentWindow.focus())
const pad=controller(input=>{
  if(current?.acceptInput)current.frame.contentWindow.postMessage({type:'loop:pad',...input},current.origin)
})
const nextIndex=()=>current?(current.index+1)%chapters.length:first

// One timeline for the title and first load. Release the decoder before driving.
function playOpening(){
  const video=document.getElementById('opening')
  const motion=document.getElementById('motion')
  const system=matchMedia('(prefers-reduced-motion:reduce)')
  const tall=matchMedia('(max-aspect-ratio: 4/5)')
  const events=new AbortController()
  const options={signal:events.signal}
  const poster=()=>document.body.classList.remove('showreel')
  const release=()=>{
    poster()
    if(video.hasAttribute('src')){
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }
  const sync=()=>{
    if(system.matches||motion.checked||query.has('limited'))return release()
    if(document.hidden){video.pause();return}
    // Only download one framing. If the display rotates, seek the
    // second cut to the same instant before exposing it to the player.
    const src=tall.matches?'/skyline-portrait.mp4':'/skyline.mp4'
    if(video.getAttribute('src')!==src){
      const t=video.currentTime
      poster()
      video.src=src
      if(t>0)video.currentTime=t
    }
    video.play().catch(()=>{if(video.paused)poster()})
  }
  video.addEventListener('playing',()=>document.body.classList.add('showreel'),options)
  video.addEventListener('error',poster,options)
  document.addEventListener('visibilitychange',sync,options)
  system.addEventListener('change',sync,options)
  tall.addEventListener('change',sync,options)
  motion.addEventListener('change',sync,options)
  sync()
  return ()=>{events.abort();release();video.remove()}
}
let endOpening=query.has('inspect')?null:playOpening()

function loading(failed=false){
  if(!incoming||current&&!failed)return
  if(failed)menu.hidden=true
  status.classList.toggle('failed',failed)
  status.hidden=false
  status.querySelector('strong').textContent=chapters[nextIndex()][2]
  status.querySelector('small').textContent=failed?'Chapter unavailable':'Dimension Racer'
  status.querySelector('progress').hidden=failed
  retry.hidden=!failed
}
function releaseGas(){
  if(!gas)return
  const origin=gas.owner
  gas=null
  if(origin!==current){
    if(!keys.has('ArrowUp')){
      if(current.origin===location.origin)current.frame.contentWindow.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowUp'}))
      else current.frame.contentWindow.postMessage({type:'loop:release'},current.origin)
    }
    if(origin!==backdrop)origin.frame.remove()
  }
}
function track(item){
  if(item.origin!==location.origin)return
  const win=item.frame.contentWindow
  win.addEventListener('keydown',e=>{
    if(!e.fromPhone&&item===current&&driving.has(e.code)&&!e.altKey&&!e.ctrlKey&&!e.metaKey)keys.add(e.code)
  },true)
  win.addEventListener('keyup',e=>!e.fromPhone&&keys.delete(e.code),true)
  win.addEventListener('pointerdown',e=>{
    if(item!==current)return
    const code=e.target.closest?.('[data-key]')?.dataset.key
    if(code==='ArrowUp'||code==='KeyW'){
      releaseGas()
      gas={owner:item,id:e.pointerId}
    }
  },true)
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    win.addEventListener(name,e=>{
      if(gas?.owner===item&&gas.id===e.pointerId)releaseGas()
    },true)
  }
}
function clear(){keys.clear();releaseGas()}
window.addEventListener('blur',()=>{if(!document.hasFocus())clear()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else activate()})

function failed(item){
  if(item===standby){
    clearTimeout(item.timer)
    item.frame.remove()
    standby=null
    activate()
    return
  }
  if(item!==next)return
  clearTimeout(item.timer)
  item.failed=true
  loading(true)
}
function bootTimeout(item){
  clearTimeout(item.timer)
  item.timer=setTimeout(()=>failed(item),150000)
}
// Only the pending car changes. Retain the warmed chapter, including the
// combined desert/forest assets. A new ready message acknowledges the rig.
function refitPending(item){
  item.ready=false
  bootTimeout(item)
  item.frame.contentWindow.postMessage({type:'loop:fit',model:item.model},item.origin)
}
function prepare({model,limited}){
  // An accelerated run can ask for the next chapter before the timer fires.
  cooling?.remove()
  cooling=undefined
  if(next){
    if(next.limited===limited&&!next.failed){
      if(next.model!==model){
        next.model=model
        if(next.ready)refitPending(next)
      }
      return
    }
    clearTimeout(next.timer)
    next.frame.remove()
  }
  next=mount(nextIndex(),model,limited)
}
function mount(index,model,limited){
  const [id,,title,arrival]=chapters[index]
  const url=new URL('/'+id+'/',location.origin)
  // Alternate by live frame. Ages and Wilds now share one renderer.
  if(isolate){
    const odd=current?new URL(current.origin).hostname==='127.0.0.2':index%2
    url.hostname=odd?'127.0.0.3':'127.0.0.2'
  }
  url.search=new URLSearchParams({journey:location.origin,loop:'1',car:model,limited:+limited})
  url.searchParams.set('chapter',id)
  if(countPlay)url.searchParams.set('play','1')
  if(!current&&!incoming.assist)url.searchParams.set('manual','1')
  if(sharedMotor)url.searchParams.set('motor','host')
  if(query.has('native'))url.searchParams.set('native','1')
  if(!current&&id==='valdora'&&!query.has('inspect'))url.searchParams.set('garage','1')
  if(arrival)url.searchParams.set('arrival',arrival)
  if(id==='paper'&&!limited&&query.get('flight')!=='0'&&(current||query.get('flight')==='preview'))
    url.searchParams.set('flight',current?'1':'preview')
  if(id==='wilds')url.searchParams.set('wilds','1')
  if(query.has('inspect'))url.searchParams.set('inspect','1')
  const frame=document.createElement('iframe')
  frame.title=title
  frame.src=url
  frame.tabIndex=-1
  frame.setAttribute('aria-hidden','true')
  frame.allow='autoplay; fullscreen'
  const item={frame,index,id,title,model,limited,origin:url.origin}
  bootTimeout(item)
  frame.onload=()=>{
    if(item!==next&&item!==standby||item.origin!==location.origin)return
    frame.contentWindow.addEventListener('unhandledrejection',()=>failed(item))
  }
  document.body.append(frame)
  return item
}
// Keep a fully opaque rendered world behind the next one until it has
// painted. Never rely on a flash, mask or loading card to cover the join.
function retire(){
  if(!backdrop)return
  const old=backdrop
  backdrop=null
  old.frame.style.opacity='0'
  if(gas?.owner!==old){
    if(old.id==='valdora'&&current?.id==='celestial'){
      // Discard Alpine's GPU resources only once the Bifrost is fully covered.
      // Separate that from frame destruction without delaying the new driver.
      cooling=old.frame
      old.frame.contentWindow.postMessage({type:'loop:unload'},old.origin)
      setTimeout(()=>{
        if(cooling===old.frame){cooling.remove();cooling=undefined}
      },330)
    }else old.frame.remove()
  }
  delete document.body.dataset.blending
}
function reveal(item){
  if(item!==current||!backdrop||item.fade)return
  // The vault is a single matched shot. Never composite two cars or two sets of arches.
  if(backdrop.id==='paper'&&item.id==='ages'){
    item.frame.style.opacity='1'
    retire()
    return
  }
  const duration=item.limited?120:backdrop.id==='valdora'?305:backdrop.id==='celestial'?315:300
  backdrop.frame.contentWindow.postMessage({type:'loop:retire'},backdrop.origin)
  const fade=item.fade=item.frame.animate([{opacity:0},{opacity:1}],{duration,easing:'ease-in-out'})
  item.frame.style.opacity='1'
  fade.onfinish=()=>{if(item===current)retire()}
}
function activate(){
  if(!incoming||!next||document.hidden||paused)return
  if(next.failed)return loading(true)
  if(!next.ready){
    if(current&&!current.waiting){
      current.waiting=true
      current.frame.contentWindow.postMessage({type:'loop:await'},current.origin)
    }
    return loading()
  }
  // The driving camera has already rendered a hidden warm-up frame. Keep
  // the title over it until the pit has actually presented the selected car.
  if(!current&&new URL(next.frame.src).searchParams.has('garage')&&!next.inPit){
    if(!next.entering){
      next.entering=true
      bootTimeout(next)
      next.frame.contentWindow.postMessage({...incoming,type:'dimension:enter',held:[]},next.origin)
    }
    return
  }
  if(standby&&!standby.ready){
    const notice=menu.hidden?status.querySelector('small'):document.getElementById('preparing')
    if(notice)notice.textContent='Preparing the road to Lost Ages…'
    return
  }
  retire()
  const old=current,settings=incoming
  current=next
  current.settings=settings
  motor.select(current.model)
  motor.mute(settings.muted)
  motor.flight(current.id==='paper'&&!!old&&query.get('flight')!=='0'&&!settings.limited)
  next=standby
  standby=incoming=null
  endOpening?.()
  endOpening=null
  status.hidden=true
  menu.hidden=true
  status.classList.remove('observatory')
  const {frame,title,id}=current

  if(old){
    if(old.waiting)old.frame.contentWindow.postMessage({type:'loop:stop'},old.origin)
    backdrop=old
    document.body.dataset.blending=old.id
    old.fade?.cancel()
    old.frame.style.opacity='1'
    frame.style.opacity='0.004'
    old.frame.removeAttribute('data-active')
    old.frame.setAttribute('aria-hidden','true')
  }
  document.title='Dimension Racer · '+title
  document.body.dataset.chapter=id
  frame.removeAttribute('aria-hidden')
  frame.dataset.active=id
  frame.focus()
  frame.contentWindow.focus()
  const held=new Set(keys)
  if(gas)held.add('ArrowUp')
  document.body.toggleAttribute('data-pit',!!current.inPit)
  if(current.inPit){
    current.acceptInput=true
    pad.update('garage',current.model)
  }else frame.contentWindow.postMessage({...settings,type:'dimension:enter',held:[...held]},current.origin)
}
window.addEventListener('message',e=>{
  if(!e.source)return
  const sender=[current,next,standby,gas?.owner].find(item=>item?.origin===e.origin&&item.frame.contentWindow===e.source)
  if(!sender)return
  const data=e.data
  if(data?.type==='loop:mute'){
    if(sender===current&&typeof data.value==='boolean')motor.mute(data.value)
    return
  }
  if(data?.type==='loop:motor'){
    if(sender===current&&!incoming)motor.update(data)
    return
  }
  if(sender.origin!==location.origin){
    if(data?.type==='loop:key'&&sender===current&&driving.has(data.code)){
      if(data.down)keys.add(data.code)
      else keys.delete(data.code)
      return
    }
    if(data?.type==='loop:pedal'){
      if(data.down&&sender===current){
        releaseGas()
        gas={owner:sender,id:data.id}
      }else if(gas?.owner===sender&&gas.id===data.id)releaseGas()
      return
    }
  }
  if(e.source===current?.frame.contentWindow&&data?.type==='dimension:ready'&&!incoming){
    // Restart inside the paper chapter reloads its own frame.
    clear()
    track(current)
    e.source.focus()
    e.source.postMessage({...current.settings,type:'dimension:enter',held:[]},current.origin)
    return
  }
  if(sender===standby){
    if(data?.type==='dimension:failed')return failed(sender)
    if(data?.type==='dimension:ready'&&!sender.ready){
      clearTimeout(sender.timer)
      sender.ready=true
      track(sender)
      activate()
    }
    return
  }
  if(e.source===next?.frame.contentWindow){
    if(data?.type==='dimension:failed')return failed(next)
    if(data?.type==='loop:garage'&&next.entering&&!next.failed){
      clearTimeout(next.timer)
      next.inPit=true
      requestAnimationFrame(activate)
      return
    }
    if(data?.type!=='dimension:ready'||next.ready)return
    if(validCar(data.model)&&data.model!==next.model)return refitPending(next)
    clearTimeout(next.timer)
    next.ready=true
    next.failed=false
    if(!next.tracked){track(next);next.tracked=true}
    activate()
  }else if(e.source===current?.frame.contentWindow){
    if(data?.type==='loop:moving'){
      if(!paused&&!incoming&&!current.inPit)countPlay?.()
      return
    }
    if(data?.type==='loop:listening'&&current.inPit){
      pad.update('garage',current.model,data.on===true)
      return
    }
    if(data?.type==='loop:car'&&(current.inPit||paused&&!incoming)&&validCar(data.model)){
      current.settings.model=current.model=data.model
      motor.select(data.model)
      if(current.inPit)pad.update('garage',data.model)
      // The paused driver retains its Jolt session. Match a preloaded car too.
      else if(next)prepare({model:data.model,limited:current.limited})
      return
    }
    if(data?.type==='loop:garage'){current.acceptInput=true;pad.update('garage',current.model);return}
    if(data?.type==='loop:paint'){
      current.inPit=false
      delete document.body.dataset.pit
      current.acceptInput=true
      if(!paused)pad.update('driving')
      // The driver already sent this on the RAF after submission.
      reveal(current)
      return
    }
    if(data?.type==='loop:paused'){
      paused=!!data.value
      motor.pause(paused)
      pad.update(paused?'paused':'driving')
      clear()
      if(incoming&&!paused){
        for(const key of ['muted','assist','metric'])if(typeof data[key]==='boolean')incoming[key]=data[key]
        activate()
      }
      return
    }
    if(data?.type==='loop:restart'){
      const params=new URLSearchParams({start:current.id,car:current.model,flight:query.get('flight')==='0'?'0':'1'})
      for(const [key,on] of Object.entries({native:query.has('native'),assist:data.assist,limited:current.limited,muted:data.muted,mph:!data.metric,manual:!data.assist}))
        if(on)params.set(key,'1')
      if(pad.active){
        // Keep the paired socket alive when restarting from the pause menu.
        const index=current.index
        incoming={...current.settings,motor:undefined,damage:undefined,speed:0,gear:1,metric:data.metric,muted:data.muted,assist:data.assist}
        clear()
        retire()
        for(const item of [current,next,standby])if(item){
          clearTimeout(item.timer)
          item.frame.remove()
        }
        current=next=standby=null
        paused=false
        if(data.assist)query.delete('manual')
        else query.set('manual','1')
        begin(index)
      }else location.assign('/?'+params)
      return
    }
    if(data?.type==='loop:menu'){location.assign('/');return}
    if(incoming)return
    if(data?.type==='loop:forest'&&current.id==='ages'){
      const index=chapters.findIndex(([id])=>id==='wilds')
      const [id,,title]=chapters[index]
      Object.assign(current,{id,index,title})
      current.frame.dataset.active=document.body.dataset.chapter=id
      current.frame.title=title
      document.title='Dimension Racer · '+title
      return
    }
    if(data?.type==='loop:warm'&&validCar(data.model))prepare(data)
    if(data?.type==='loop:approach'&&next?.ready&&((current.id==='paper'&&next.id==='ages')||
        (current.id==='valdora'&&next.id==='celestial')||(current.id==='celestial'&&next.id==='glitched'))){
      // An exactly transparent cross-site iframe can lose its compositor
      // surface while parked. Refresh the matched shot before the final arch.
      next.frame.style.opacity='0.004'
      next.frame.contentWindow.postMessage({type:'loop:refresh'},next.origin)
    }
    if(current.id==='paper'&&next?.id==='ages'&&!next.ready&&
        (data?.type==='loop:flyby'||data?.type==='loop:exit')){
      const hold=data.type==='loop:flyby'&&data.hold===true
      // A player may park under the dragon or pause for minutes. Only
      // count actual boot time towards the successor's failure deadline.
      if(hold)clearTimeout(next.timer)
      else bootTimeout(next)
      next.frame.contentWindow.postMessage({type:'loop:yield',hold},next.origin)
    }
    if(data?.type!=='loop:exit'||!validCar(data.settings?.model))return
    incoming={...data.settings,speed:Math.min(83,Math.max(0,data.speed||0)),gear:Math.min(8,Math.max(1,data.gear||1))}
    if(current.id==='paper'&&data.archive)incoming.archive=data.archive
    prepare(incoming)
    activate()
  }
})
retry.onclick=()=>{
  next.frame.remove()
  status.hidden=true
  next=null
  loading()
  prepare(incoming)
}
async function begin(index){
  pad.update('loading')
  first=index
  sharedMotor=await motor.connect()
  motor.reset()
  document.title='Dimension Racer · '+chapters[first][2]
  if(first===1)status.classList.add('observatory')
  if(menu.hidden)loading()
  prepare(incoming)
  // A fresh paper start has a free renderer slot. Pay for the heavy
  // combined desert and forest here, before the driver gains control.
  // A mid-Tour arrival still has the black hole occupying that slot.
  // The standalone flight preview should not wait for two extra worlds.
  if(next.id==='paper'&&query.get('flight')!=='preview')standby=mount(first+1,incoming.model,incoming.limited)
}
// Direct chapter links and inspection runs bypass the interactive grid.
if(query.has('inspect')||query.has('start')||query.has('car'))begin(first)
else {
  const {grid}=await import('/wilds/grid.mjs')
  grid(chapters,first,incoming,query,begin)
}
