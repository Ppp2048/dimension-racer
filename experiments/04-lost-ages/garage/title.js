import {playFilm} from './film.js'
import {chapters} from '../series/worlds.js'
import {flipMusic,musicOn,playMusic,stopMusic,waiting} from './music.js'
import {canPhone,openPhone,phoneLink} from '../series/phone.js'

// The first thing a player sees: what to do, and what to drive with. The garage loads behind it.
// Without its graphics chip a browser draws every pixel by hand, and no setting of ours makes that playable. Say what will.
const lacking=(()=>{
  const gl=document.createElement('canvas').getContext('webgl2')
  if(!gl)return 'This browser cannot draw 3D. Update it, or turn on graphics acceleration in its settings.'
  const info=gl.getExtension('WEBGL_debug_renderer_info'),chip=String(gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(chip)?'The game will be slow: this browser is not using your graphics chip. Turn on graphics acceleration in its settings, then restart it.':''
})()
let heard=false,repaint,retune,stopFilm=()=>{}
const $=q=>document.querySelector(q),box=$('#title')
export const titleOpen=()=>!box.hidden
export function closeTitle(){
  if(box.hidden)return
  box.hidden=true
  stopMusic()
  stopFilm()
}
export function openTitle({story,next=1,tour,world,car}){
  box.hidden=false
  $('#noChip').textContent=lacking;$('#noChip').hidden=!lacking
  void playMusic()
  stopFilm();stopFilm=playFilm(box.querySelector('img'))
  $('#titleCar').textContent=car
  // Once chapter one is behind you, Story goes on from there, and the start gets a line of its own.
  if(next>1){$('#goStory small').textContent=`chapter ${chapters[next-1].number}: ${chapters[next-1].name}`;$('#goStart').hidden=false}
  const menu=[...box.querySelectorAll('nav button')].filter(b=>!b.hidden),pick=[...box.querySelectorAll('[role=radio]')]
  $('#goStory').onclick=()=>story(next)
  $('#goStart').onclick=()=>story(1)
  $('#goTour').onclick=tour
  $('#goWorld').onclick=world
  $('#goGarage').onclick=()=>{closeTitle();$('#solo').focus({preventScroll:true})}
  const use=phone=>{
    pick.forEach(b=>{const on=(b.dataset.with==='phone')===phone;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1})
    $('#keysHelp').hidden=phone;$('#phoneHelp').hidden=!phone
  }
  // Back to the menu after the code, so the phone's arrows move through it at once.
  const code=()=>{(menu.find(b=>b.classList.contains('lit'))||menu[0]).focus({preventScroll:true});openPhone()}
  const paint=()=>{
    const on=phoneLink().phone
    if(on)use(true)
    $('#phoneSays').textContent=on?'Connected. Tilt to steer.':'Tilt your phone to steer.'
    $('#showCode').textContent=on?'Phone settings':'Show the code'
  }
  pick.forEach(b=>b.onclick=()=>{const phone=b.dataset.with==='phone';use(phone);if(phone&&!phoneLink().phone)code()})
  $('#showCode').onclick=code
  box.querySelector('[data-with=phone]').hidden=!canPhone
  const tune=()=>{const b=$('#tune');b.setAttribute('aria-pressed',musicOn());b.textContent=!musicOn()?'Sound off':waiting()?'Press any key for sound':'Sound on'}
  $('#tune').onclick=flipMusic
  if(!heard){heard=true;addEventListener('sp-phone',()=>repaint());addEventListener('sp-music',()=>retune())
    // A click on the picture takes the focus away; the keys keep working.
    addEventListener('keydown',e=>{if(!box.hidden&&document.activeElement===document.body)box.onkeydown(e)})}
  repaint=paint;retune=tune;tune()
  use(phoneLink().phone);paint()
  box.onkeydown=e=>{
    if(e.code==='KeyM'&&!e.repeat)return flipMusic()
    const list=menu.includes(document.activeElement)?menu:pick.includes(document.activeElement)?pick.filter(b=>!b.hidden):null
    const by={ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1}[e.key]
    if(!by)return
    e.preventDefault()
    if(!list||list!==menu&&/Up|Down/.test(e.key))return(menu.find(b=>b.classList.contains('lit'))||menu[0]).focus()
    const next=list[(list.indexOf(document.activeElement)+by+list.length)%list.length]
    next.focus()
  }
  // One item is always lit: the one under the pointer or the keyboard.
  const light=b=>menu.forEach(x=>x.classList.toggle('lit',x===b))
  for(const b of menu){b.onfocus=()=>light(b);b.onpointerenter=()=>b.focus({preventScroll:true})}
  menu[0].focus({preventScroll:true});light(menu[0])
}
