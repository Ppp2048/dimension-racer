import {film} from '../series/loading.js'
import {canPhone,openPhone,phoneLink} from '../series/phone.js'

// The first thing a player sees: what to do, and what to drive with. The garage loads behind it.
const $=q=>document.querySelector(q),box=$('#title')
export const titleOpen=()=>!box.hidden
export function closeTitle(){
  if(box.hidden)return
  box.hidden=true
  const v=box.querySelector('video')
  if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}
}
export function openTitle({tour,world,car}){
  box.hidden=false
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData){
    const v=document.createElement('video')
    Object.assign(v,{muted:true,loop:true,playsInline:true,disableRemotePlayback:true,tabIndex:-1,src:film()})
    v.setAttribute('aria-hidden','true')
    v.addEventListener('playing',()=>v.classList.add('on'),{once:true})
    v.addEventListener('error',()=>v.remove(),{once:true})
    box.querySelector('img').after(v)
    v.play().catch(()=>{})
  }
  $('#titleCar').textContent=car
  const menu=[...box.querySelectorAll('nav button')],pick=[...box.querySelectorAll('[role=radio]')]
  $('#goTour').onclick=tour
  $('#goWorld').onclick=world
  $('#goGarage').onclick=()=>{closeTitle();$('#solo').focus({preventScroll:true})}
  const use=phone=>{
    pick.forEach(b=>{const on=(b.dataset.with==='phone')===phone;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1})
    $('#keysHelp').hidden=phone;$('#phoneHelp').hidden=!phone
  }
  const paint=()=>{
    const on=phoneLink().phone
    if(on)use(true)
    $('#phoneSays').textContent=on?'Connected. Tilt to steer.':'Tilt your phone to steer.'
    $('#showCode').textContent=on?'Phone settings':'Show the code'
  }
  pick.forEach(b=>b.onclick=()=>{const phone=b.dataset.with==='phone';use(phone);if(phone&&!phoneLink().phone)openPhone()})
  $('#showCode').onclick=openPhone
  box.querySelector('[data-with=phone]').hidden=!canPhone
  addEventListener('sp-phone',paint)
  use(phoneLink().phone);paint()
  box.onkeydown=e=>{
    const list=menu.includes(document.activeElement)?menu:pick.includes(document.activeElement)?pick.filter(b=>!b.hidden):null
    const by={ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1}[e.key]
    if(!by)return
    e.preventDefault()
    if(!list)return menu[0].focus()
    const next=list[(list.indexOf(document.activeElement)+by+list.length)%list.length]
    next.focus()
  }
  // One item is always lit: the one under the pointer or the keyboard.
  const light=b=>menu.forEach(x=>x.classList.toggle('lit',x===b))
  for(const b of menu){b.onfocus=()=>light(b);b.onpointerenter=()=>b.focus({preventScroll:true})}
  menu[0].focus({preventScroll:true});light(menu[0])
}
