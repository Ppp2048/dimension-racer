import {logo} from './brand.js'
import './loading.css'
import {address,art,chapters,worlds} from './worlds.js'
import {fleet} from './roster.js'
import {specs} from './specs.js'
import {keepBeat} from './rhythm.js'
if(typeof document!=='undefined')keepBeat()

// One loading screen for the whole tour. It only watches the world's own
// loader, so a slow asset or an error still reads exactly as that world means.
const tips=[
 'Drive over a glowing strip for a burst of speed.',
 'Drifting, boosting and top speed build one skill chain. Stay clean to bank it.',
 'A heavy hit loses your skill chain. Bank it before a tricky section.',
 'Every world hides two speed traps. Three stars need a full boost.',
 'Press C to change camera. The driver view shows working dials.',
 'Tap Space to swing the car round a tight bend.',
 'Pause at any time to swap cars or travel to another world.',
 'Heavy cars take longer to stop. Brake before the bend, not in it.',
 'Your stars and driver level follow you through every world.'
]
// The loading film: six worlds in tour order, 2.4 seconds each, cut on the beat.
export const film=()=>new URL('./loading/film.mp4',import.meta.url).href
const scene=2.4
function play(root,index){
 // The still stays for players who asked for less motion or less data.
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData)return
 const v=document.createElement('video')
 v.muted=v.loop=v.playsInline=true
 v.preload='auto';v.disableRemotePlayback=true
 v.tabIndex=-1;v.setAttribute('aria-hidden','true')
 // Begin in the world that is being loaded.
 v.addEventListener('loadedmetadata',()=>{v.currentTime=index*scene;v.play().catch(()=>{})},{once:true})
 v.addEventListener('playing',()=>v.classList.add('on'),{once:true})
 v.addEventListener('error',()=>v.remove(),{once:true})
 v.src=film()
 root.querySelector('.sp-l-still').after(v)
 return v
}
const $=q=>document.querySelector(q)
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
// value is 0 to 1, or null when the world gives no figure.
const probes={
 alpine(){
  const el=$('#load')
  return {done:el.hidden||el.classList.contains('done'),failed:el.classList.contains('error'),value:Number(el.style.getPropertyValue('--loaded'))||null}
 },
 stage(){
  const text=$('#loadMessage')?.textContent||''
  return {done:!['loading','standby'].includes(document.body.dataset.mode),failed:/unavailable|could not/i.test(text),value:Number($('#loading progress')?.value)/100||null}
 },
 cover(){
  const start=$('#start'),cover=$('#cover,#setup')
  return {done:cover.hidden,ready:!start.disabled,failed:/unavailable|failed|could not/i.test(start.textContent+($('#note')?.textContent||'')),value:null}
 }
}
// One look for every wait: the garage puts it up on the way out and the next world carries on from it.
export function curtain(id,car,story=0){
 const world=worlds.find(w=>w.id===id),here=worlds.indexOf(world),root=document.createElement('div')
 root.id='sp-loading'
 root.dataset.world=id
 root.setAttribute('role','status')
 root.innerHTML='<img class="sp-l-still" alt=""><div class="sp-l-shade"></div><div class="sp-l-brand">'+logo()+'</div><div class="sp-l-car"><img alt=""><div><strong></strong><span></span></div></div><div class="sp-l-title"><strong><b></b><b aria-hidden="true"></b></strong><p></p></div><div class="sp-l-foot"><p class="sp-l-tip"></p><button type="button" hidden>Press any key to drive</button><span class="sp-l-count">0%</span><ol></ol></div>'
 const q=s=>root.querySelector(s)
 q('.sp-l-still').src=art(id)
 for(const b of root.querySelectorAll('.sp-l-title b'))b.textContent=chapters[story-1]?.name??world.name
 q('.sp-l-title strong').toggleAttribute('data-long',q('.sp-l-title b').textContent.length>18)
 q('.sp-l-title p').textContent=chapters[story-1]?'Story, chapter '+chapters[story-1].number:world.line
 // The tour as one road in six parts. This world's part fills while it loads.
 worlds.forEach((w,i)=>{
  const li=document.createElement('li')
  li.innerHTML='<i></i><span></span>'
  li.querySelector('span').textContent=w.name
  li.className=i<here?'past':i===here?'here':''
  if(i===here)li.setAttribute('aria-current','step')
  q('ol').append(li)
 })
 if(Object.hasOwn(fleet,car)){
  q('.sp-l-car img').src=new URL(`./previews/${car}-hero.jpg`,import.meta.url).href
  q('.sp-l-car strong').textContent=fleet[car]
  const s=specs(car)
  if(s)q('.sp-l-car span').textContent=s.power+' hp, '+(s.awd?'all-wheel drive':'rear-wheel drive')
 }else q('.sp-l-car').hidden=true
 document.body.append(root)
 const video=play(root,here)
 let tip=Math.floor(Math.random()*tips.length)
 const turn=()=>{q('.sp-l-tip').textContent=tips[tip++%tips.length]}
 turn()
 const rotate=setInterval(turn,5200)
 return {root,q,
  fill(x){q('.here i').style.setProperty('--fill',x.toFixed(4));q('.sp-l-count').textContent=Math.round(x*100)+'%'},
  close(){
   clearInterval(rotate)
   root.classList.add('leaving')
   setTimeout(()=>{
    // Give the video decoder back to the game.
    if(video){video.pause();video.removeAttribute('src');video.load()}
    root.remove()
   },620)
  }}
}
function open(id){
 const params=new URLSearchParams(location.search)
 const probe=probes[id==='alpine'?'alpine':id==='paper'||id==='wilds'?'cover':'stage']
 const covered=probe===probes.cover,go=params.has('go')
 // Without ?go these two worlds keep their own title page.
 if(covered&&!go)return
 const screen=curtain(id,params.get('vehicle'),id==='alpine'&&params.has('story')?1:chapters[params.get('story')-1]?.world===id?+params.get('story'):0),{root,q}=screen
 document.documentElement.classList.add('sp-booting')
 const began=performance.now()
 let shown=0,asking=false,closed=false,previous=began
 function close(){
  if(closed)return
  closed=true
  document.documentElement.classList.remove('sp-booting')
  for(const type of ['keydown','pointerdown'])removeEventListener(type,press,true)
  screen.close()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   removeEventListener('keyup',lift,true)
   for(const [code,key] of held)(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{code,key,bubbles:true}))
  }))
 }
 // A driver may already hold the throttle. Hand held keys to the world.
 const held=new Map()
 const lift=e=>held.delete(e.code)
 addEventListener('keyup',lift,true)
 // The key press also gives the page permission to play sound.
 function press(e){
  if(e.type==='keydown'&&/^(Key[WASD]|Arrow)/.test(e.code))held.set(e.code,e.key)
  if(!asking||e.repeat&&!held.has(e.code)||['Tab','Shift','Control','Alt','Meta'].includes(e.key))return
  e.preventDefault();e.stopImmediatePropagation()
  asking=false
  q('button').hidden=true
  $('#start').click()
 }
 if(covered)for(const type of ['keydown','pointerdown'])addEventListener(type,press,true)
 let started=false
 function tick(now){
  if(closed)return
  const state=probe(),dt=Math.min(.1,(now-previous)/1000);previous=now
  if(state.failed||state.done)return close()
  // Worlds without a figure ease towards the end and never claim to be done.
  const guess=1-Math.exp(-(now-began)/5200)
  const goal=state.ready?1:clamp(state.value??guess*.94,0,.99)
  shown=Math.max(shown,shown+(goal-shown)*(1-Math.exp(-dt*(state.ready?14:5))))
  screen.fill(shown)
  if(state.ready&&!started){
   started=asking=true
   root.classList.add('ready')
   q('button').hidden=false
  }
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
// A world waiting inside the tour stays hidden, so it needs no screen. One that a
// gate had to open directly is on its own, even inside the tour.
const id=document.documentElement.dataset.spWorld
if(id&&(window===top||!new URLSearchParams(location.search).has('journey')))open(id)
// The last portal leads back to Alpine whichever world the drive began in.
// Alpine answers for itself, because it already holds the page.
if(id&&id!=='alpine'&&window===top)addEventListener('message',event=>{
 const {type,vehicle,metric}=event.data||{},env=import.meta.env
 if(type!=='dimension:circuit'||event.origin!==address('wilds','','',env).origin)return
 if(!Object.hasOwn(fleet,vehicle))return
 location.replace(address('alpine',vehicle,new URLSearchParams(location.search).get('room'),env,metric!==false))
})
