import {logo} from './brand.js'
import {trophies, pauseNitro} from './tour.js'
import {selected} from './swap.js'
import {fleet} from './roster.js'
import {worlds} from './worlds.js'
import {STARS,BOARDS,journal,stars,boardCount} from './journal.js'
import {pref,setPref} from './prefs.js'
import {canFill,toggleFull} from './fullscreen.js'
import {canPhone,openPhone,phoneCode,phoneLink} from './phone.js'
import './pause.css'

const image=id=>new URL(`./previews/${id}-hero.jpg`,import.meta.url).href
const stages=worlds.map(w=>w.name)
// Ready before the first pause, so that the headings never change shape.
if(typeof document!=='undefined')void document.fonts?.load('italic 800 20px "SP Condensed"').catch(()=>{})

// The garage holds the world picker. A published build must name its address.
function garage(){
  const set=import.meta.env.VITE_GARAGE_URL
  if(set)return new URL(set,location.href)
  return /^(localhost|127\.0\.0\.1)$/.test(location.hostname)?new URL('http://127.0.0.1:5271/'):null
}
// to: 'worlds' opens the world picker, 'home' the opening screen.
function leave(home,to){
  const car=document.body.dataset.vehicle
  home.searchParams.set(to,'1')
  const unit=[...document.querySelectorAll('#units,#unit')].find(e=>e.tagName==='SPAN')
  if(unit)home.searchParams.set('metric',/mph/i.test(unit.textContent)?'0':'1')
  if(Object.hasOwn(fleet,car))home.searchParams.set('vehicle',car)
  if(phoneCode())home.searchParams.set('phone',phoneCode())
  top.location.href=home.href
}

const icons={
  resume:'M6 4 19 12 6 20Z',
  car:'M3 16v-5l3-6h12l3 6v5H3ZM4 10h16M6 13h2m8 0h2M5 16v3m14-3v3',
  phone:'M7 2.5h10v19H7ZM10.5 18.5h3',
  world:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
  map:'m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2ZM9 3v15m6-12v15',
  photo:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  help:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM3.4 10.6l6.2.9m4.8 0 6.2-.9M12 14.5V21',
  settings:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h5m4 0h9M7 4h4v4H7Zm7 6h4v4h-4Zm-6 6h4v4H8Z',
  controls:'M2 5h20v14H2ZM6 9h1m4 0h1m4 0h1M7 15h10',
  restart:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  home:'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6',
  back:'M20 12H4m8-8-8 8 8 8'
}
// Driving help, and the worlds whose physics each one changes.
const helps=[
  ['abs','ABS','Keeps the wheels turning in a hard stop, so you can still steer.'],
  ['traction','Traction control','Holds the power back before the wheels spin.'],
  ['stability','Stability control','Brakes single wheels to stop a spin.'],
  ['braking','Assisted braking','Slows down for bends that are too tight for your speed.'],
  ['drift','Drift help','Holds a handbrake slide while you steer and accelerate.'],
  ['steering','Steering help','Follows the road when you let go of the steering.']
]
const offered={alpine:['abs','stability'],celestial:helps.map(h=>h[0]),glitch:helps.map(h=>h[0]),paper:['abs','traction','stability','drift'],desert:['abs','traction','stability','drift','steering'],wilds:['abs','traction','stability','drift']}
// Names that the worlds with a menu of their own give to the same eight rows.
const known={resume:'resume',continue:'resume',garage:'car',switch:'car',route:'map',photo:'photo',settings:'settings',help:'controls',controls:'controls',restart:'restart'}

let open
// Every world shows this one menu. The world keeps its own pause, resume and
// race rules: rows press its hidden buttons, or call what it passes in `own`.
export function tourPanel(panel,stage,enabled,swap,own){
  if(open?.panel===panel)open.close()
  panel.classList.toggle('sp-paused',enabled)
  if(!enabled)return
  pauseNitro()
  const native={},extra=[]
  for(const b of panel.querySelectorAll('button')){
    const id=b.dataset.action||b.id
    if(known[id]&&!native[known[id]])native[known[id]]=()=>b.click()
    // Races, skips and other things only this world offers.
    else if(!own&&!known[id]&&(b.classList.contains('row')||b.closest('.hints'))&&!['select','back','choose'].includes(id)){
      const [name,note]=[...b.querySelectorAll('span')].map(e=>e.textContent.trim())
      extra.push([name||b.textContent.trim().replace(/^[A-Z]\s*(?=[A-Z][a-z])/,''),()=>b.click(),note])
    }
  }
  const world=worlds[stage-1],home=garage()
  const current=document.body.dataset.vehicle||new URLSearchParams(location.search).get('vehicle')
  const name=Object.hasOwn(fleet,current)?fleet[current]:'Choose a touring car'
  const sheet=document.createElement('div')
  sheet.className='sp-sheet'
  sheet.dataset.world=world.id
  sheet.innerHTML=`<div class="sp-top-bar"><span class="sp-brand">${logo()}</span><span class="sp-where"><b>0${stage} / 06</b>${world.name}</span></div>
<div class="sp-side"><h1></h1><nav></nav></div><div class="sp-main"></div>
<div class="sp-keys"><span><kbd>↑ ↓</kbd>Move</span><button type="button" data-key="Enter"><kbd>Enter</kbd>Select</button><button type="button" data-key="Escape"><kbd>Esc</kbd><span></span></button></div>`
  const $=q=>sheet.querySelector(q),nav=$('nav'),main=$('.sp-main')
  let page='menu',restore
  const list=()=>[...sheet.querySelectorAll('nav button,.sp-main button,.sp-main summary')].filter(b=>b.getClientRects().length&&!b.disabled)
  function row(id,label,run,note=''){
    const b=document.createElement('button')
    b.type='button'
    b.className='sp-row'
    b.dataset.row=id
    b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(icons[id]||icons.resume)+'"/></svg><span></span><small></small>'
    b.querySelector('span').textContent=label
    b.querySelector('small').textContent=note
    b.onclick=run
    // One highlight, whether the mouse or the keys moved last.
    b.onpointermove=e=>{if(e.pointerType==='mouse'&&document.activeElement!==b)b.focus({preventScroll:true})}
    nav.append(b)
    return b
  }
  function go(to,at='resume'){
    restore?.()
    restore=null
    page=to
    sheet.dataset.page=to
    nav.replaceChildren()
    main.replaceChildren()
    $('h1').textContent={menu:'Paused',map:'Route map',settings:'Settings',help:'Driving help',controls:'Controls',photo:'Photo mode'}[to]
    $('[data-key=Escape] span').textContent=to==='menu'?'Resume':'Back'
    pages[to]()
    if(to!=='menu')row('back','Back',()=>go(above[to]||'menu',to))
    ;(nav.querySelector('[data-row="'+at+'"]')||nav.firstElementChild).focus({preventScroll:true})
  }
  const above={help:'settings'}
  const pages={
    menu(){
      row('resume','Resume',own?.resume||native.resume)
      if(swap)row('car','Change car',()=>chooseCar(stage,current,swap),'')
      if(home)row('world','Change world',()=>leave(home,'worlds')).classList.add('sp-travel')
      if(own?.map||native.map)row('map','Route map',own?.map?()=>go('map'):native.map)
      if(own?.photo||native.photo)row('photo','Photo mode',own?.photo?()=>go('photo'):native.photo)
      if(canPhone)row('phone','Phone controller',openPhone,phoneLink().phone?'On':'')
      row('settings','Settings',()=>go('settings'))
      row('controls','Controls',own?.controls?()=>go('controls'):native.controls)
      row('restart','Restart',own?.restart||native.restart)
      if(home)row('home','Quit to home',()=>leave(home,'home'))
      const tile=document.createElement(swap?'button':'div')
      if(swap){tile.type='button';tile.onclick=()=>chooseCar(stage,current,swap)}
      tile.className='sp-feature'
      tile.innerHTML='<strong></strong><span></span>'
      tile.querySelector('strong').textContent=name
      tile.querySelector('span').textContent=swap?'Change car  ↗':'Racing'
      if(Object.hasOwn(fleet,current))tile.style.setProperty('--preview','url("'+image(current)+'")')
      main.append(tile)
      const book=journal(),score=document.createElement('p')
      score.className='sp-score'
      score.innerHTML=`<span><b>★ ${stars(world.id,book)} / ${STARS}</b> stars</span><span><b>◆ ${boardCount(world.id,book)} / ${BOARDS}</b> hidden boards</span>`
      main.append(score)
      const jumps=own?.jumps||extra
      if(jumps.length){
        const box=document.createElement('div')
        box.className='sp-jumps'
        jumps.forEach(([label,run,note],i)=>{
          const b=document.createElement('button')
          b.type='button'
          b.dataset.jump=i
          b.textContent=label
          if(note)b.title=note
          b.onclick=run
          box.append(b)
        })
        main.append(box)
      }
      const medals=document.createElement('details')
      medals.className='sp-medals'
      medals.innerHTML='<summary>Achievements</summary><ul>'+trophies()+'</ul>'
      main.append(medals)
    },
    map(){
      const {canvas,draw,places=[]}=own.map
      for(const [label,run,note] of places)row('place',label,run,note)
      if(canvas){
        const mark=document.createComment(''),was=canvas.hidden
        canvas.before(mark)
        canvas.hidden=false
        main.append(canvas)
        draw()
        restore=()=>{canvas.hidden=was;mark.replaceWith(canvas)}
      }else main.insertAdjacentHTML('beforeend','<p>Choose where to start from.</p>')
    },
    settings(){
      const flip=(label,name)=>[label,pref(name)?'On':'Off',()=>setPref(name,!pref(name))]
      row('help','Driving help',()=>go('help'),'›')
      const rows=[...own?.settings?.()||[],flip('Cinematic views','cinema'),...canFill()?[['Full screen',pref('full')?'On':'Off',toggleFull]]:[],flip('Smooth frame rate','smooth')]
      rows.forEach(([label,value,run],i)=>{
        const b=row('settings',label,()=>{run();go('settings');nav.children[i+1].focus({preventScroll:true})},value)
        b.dataset.row='set'+i
      })
      if(!own?.settings&&native.settings)row('settings','Sound, units and more',native.settings,'›')
      main.innerHTML='<p>Cinematic views pull the camera back at the big moments. Smooth frame rate softens the picture a little when your computer is busy.</p>'
    },
    help(){
      const rows=helps.filter(h=>offered[world.id]?.includes(h[0]))
      rows.forEach(([name,label],i)=>{row('help',label,()=>{setPref(name,!pref(name));go('help');nav.children[i].focus({preventScroll:true})},pref(name)?'On':'Off').dataset.row='set'+i})
      main.innerHTML='<dl class="sp-notes">'+rows.map(([,label,text])=>`<dt>${label}</dt><dd>${text}</dd>`).join('')+'</dl>'
    },
    controls(){
      const box=document.createElement('dl')
      for(const [what,keys] of own.controls){
        const a=document.createElement('dt'),b=document.createElement('dd')
        a.textContent=what
        for(const k of keys.split(' ')){
          const e=document.createElement(k==='/'?'i':'kbd')
          e.textContent=k
          b.append(e)
        }
        box.append(a,b)
      }
      main.append(box)
      if(own.credits){
        const a=document.createElement('a')
        a.href=own.credits;a.target='_blank';a.rel='noopener';a.textContent='Vehicle and asset credits ↗'
        main.append(a)
      }
    },
    photo(){
      const {frame,view}=own.photo
      row('photo','View',()=>{view();frame()},'Next')
      row('save','Save picture',()=>{
        // The drawing buffer only lives until the end of this task.
        frame()
        const canvas=document.querySelector('canvas')
        canvas.toBlob(blob=>{
          const a=document.createElement('a')
          a.href=URL.createObjectURL(blob)
          a.download='Drift Delirium '+world.name+'.png'
          a.click()
          setTimeout(()=>URL.revokeObjectURL(a.href),4000)
        })
      },'PNG')
      document.body.classList.add('sp-shot')
      frame()
      restore=()=>document.body.classList.remove('sp-shot')
    }
  }
  function press(code){
    if(document.getElementById('sp-picker')||document.getElementById('sp-phone'))return false
    if(code==='Escape'){
      if(page==='menu')return false
      go(above[page]||'menu',page)
      return true
    }
    const items=list(),now=document.activeElement,index=items.indexOf(now)
    if(code==='Enter'||code==='Space'){(index<0?items[0]:now).click();return true}
    if(['ArrowDown','ArrowUp','Tab'].includes(code)){
      const by=code==='ArrowUp'?-1:1
      items[(index+by+items.length)%items.length]?.focus()
      items[(index+by+items.length)%items.length]?.scrollIntoView({block:'nearest'})
      return true
    }
    if(code==='ArrowRight'||code==='ArrowLeft'){
      const side=code==='ArrowRight'?main:nav
      if(!side.contains(now))side.querySelector('button')?.focus()
      return true
    }
    return false
  }
  function keys(e){
    if(!sheet.getClientRects().length)return close()
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const code=e.code==='Tab'&&e.shiftKey?'ArrowUp':e.code
    if(e.repeat&&['Enter','Space'].includes(code)||press(code)){e.preventDefault();e.stopImmediatePropagation()}
  }
  function close(){
    restore?.()
    restore=null
    removeEventListener('keydown',keys,true)
    panel.removeEventListener('close',close)
    sheet.remove()
    if(open?.sheet===sheet)open=null
  }
  $('[data-key=Enter]').onclick=()=>press('Enter')
  $('[data-key=Escape]').onclick=()=>press('Escape')||(own?.resume||native.resume)()
  open={panel,sheet,close,press}
  panel.append(sheet)
  addEventListener('keydown',keys,true)
  panel.addEventListener('close',close,{once:true})
  go('menu')
  // A dialog moves the focus to its first control as it opens.
  queueMicrotask(()=>{if(sheet.isConnected&&!sheet.contains(document.activeElement))nav.firstElementChild?.focus({preventScroll:true})})
  return sheet
}
// For worlds that read a gamepad and send its buttons as key codes.
export const menuKey=code=>!!open?.sheet.getClientRects().length&&open.press(code)

function chooseCar(stage,current,swap){
  if(document.getElementById('sp-picker'))return
  const modal=document.createElement('dialog')
  modal.id='sp-picker'
  modal.setAttribute('aria-label','Select vehicle')
  modal.dataset.world=worlds[stage-1].id
  modal.innerHTML='<div class="sp-top"><b>SELECT CAR</b><span></span><button type="button">Back &nbsp; ×</button></div><section></section><div class="sp-note" role="status"></div>'
  modal.querySelector('.sp-top span').textContent=stages[stage-1]
  const back=modal.querySelector('.sp-top button'),note=modal.querySelector('.sp-note')
  const grid=modal.querySelector('section')
  note.textContent='Your current position will be kept.'
  const buttons=[]
  for(const [id,name] of Object.entries(fleet)){
    const button=document.createElement('button')
    button.type='button'
    button.dataset.car=id
    button.innerHTML='<img alt=""><span></span>'
    button.querySelector('img').src=image(id)
    button.querySelector('span').textContent=name
    if(id===current)button.setAttribute('aria-current','true')
    button.onclick=async()=>{
      if(current===id)return modal.close()
      back.disabled=grid.inert=true
      note.textContent='Preparing '+name+'…'
      try{
        if(await swap(id)===false)throw Error('Unavailable')
        selected(id)
        modal.close()
      }catch{
        back.disabled=grid.inert=false
        note.textContent='Vehicle unavailable. Choose another car.'
      }
    }
    grid.append(button)
    buttons.push(button)
  }
  back.onclick=()=>modal.close()
  function keys(event){
    event.stopImmediatePropagation()
    if(event.key==='Escape'){event.preventDefault();if(!grid.inert)modal.close();return}
    const index=buttons.indexOf(document.activeElement)
    const delta={ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1}[event.key]
    if(delta&&index>=0){
      event.preventDefault()
      buttons[(index+delta+buttons.length)%buttons.length].focus()
    }
  }
  modal.oncancel=e=>{if(grid.inert)e.preventDefault()}
  modal.onclose=()=>{window.removeEventListener('keydown',keys,true);modal.remove()}
  window.addEventListener('keydown',keys,true)
  document.body.append(modal)
  modal.showModal()
  ;(grid.querySelector('[aria-current]')||buttons[0]).focus()
}
