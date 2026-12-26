import {labels,model,menuVisible,requestMenu,restart} from './link'
import './pause.css'

const worlds:Record<string,[string,string,string]>={
 valdora:['01','Valdora','M2 44 32 14 43 25 62 5 99 44H2 M18 29l14-3 3 5 8-6 9 2 5-8 17 1 M43 44l12-10 6 1-5 9'],
 celestial:['02','Celestial Divide','M50 1 54 20 72 25 54 29 50 49 46 29 28 25 46 20Z M50 6a19 19 0 1 0 .1 0M35 18C-15 49 49 42 78 24S86 5 64 13'],
 glitched:['03','Glitched Reality','M1 32h22L45 6h38L66 22H35m58-4H78L56 44H17l17-17h26M3 39h16M81 12h19M7 27h13M73 33h18M42 13h23'],
 paper:['04','Unfinished World','M3 8 39 22 54 6 52 20 96 3 67 32 49 34 33 47 37 30Z M3 8l34 22 15-10 15 12 29-29-47 31-10-12 13-2-19 27'],
 ages:['05','Lost Ages','M3 44 29 15 37 24M22 44 51 7 81 44ZM51 7 62 44M68 28 76 17 97 44H3M60 15a12 12 0 0 1 19-4M12 48H90'],
 wilds:['06','Living Wilds','M50 49Q27 21 50 2Q72 22 50 49ZM50 46Q20 47 11 12Q42 16 50 46ZM50 46Q80 47 89 12Q58 16 50 46ZM50 45V16M25 25 50 46 75 25']
}
type Options={world:string,done:boolean,muted:boolean,metric:boolean,assist:boolean,
 swap?:(index:number)=>Promise<void>,resume:()=>void,change:(key:'sound'|'units'|'assist')=>void}
export function pauseMenu(opts:Options){
 if(document.getElementById('tourMenu'))return
 menuVisible(true)
 const [index,name,icon]=worlds[opts.world]
 const dialog=document.createElement('dialog')
 dialog.id='tourMenu';dialog.dataset.world=opts.world
 dialog.setAttribute('aria-label',name+' menu')
 dialog.innerHTML=`<div class="panel">
   <div class="motif"><svg viewBox="0 0 100 50" aria-hidden="true"><path d="${icon}"/></svg>
   <span>${index} / 06 &nbsp; · &nbsp; ${opts.done?'DRIVE ENDED':'PAUSED'}</span></div>
   <h2>${name}</h2><p>${labels[model]}</p><nav></nav></div>`
 document.body.append(dialog)
 const nav=dialog.querySelector('nav')!
 function action(label:string,run:()=>void,value='›'){
   const b=document.createElement('button')
   b.type='button'
   b.innerHTML=label+'<span>'+value+'</span>'
   b.onclick=run
   nav.append(b)
 }
 let atRoot=false,busy=false
 const caption=dialog.querySelector('p')!
 function fleet(){
   atRoot=false
   dialog.classList.add('choosing')
   nav.replaceChildren()
   caption.textContent='Change car · Keep your position'
   caption.setAttribute('role','status')
   labels.forEach((label:string,index:number)=>{
     action(label,async()=>{
       if(busy||model===index||!opts.swap)return
       busy=true
       nav.inert=true
       caption.textContent='Preparing '+label+'…'
       try{
         await opts.swap(index)
         dialog.close()
       }catch(error){
         console.warn('Could not load the selected car',error)
         caption.textContent='Car unavailable. Try again or resume.'
         nav.inert=false
         button.focus()
       }finally{busy=false}
     },model===index?'✓':String(index+1).padStart(2,'0'))
     const button=nav.lastElementChild as HTMLButtonElement
     button.dataset.car=String(index)
     if(model===index){
       button.setAttribute('aria-current','true')
       button.disabled=true
     }
   })
   action('Back',main,'Esc')
   nav.querySelector<HTMLButtonElement>('button:enabled')?.focus()
 }

 function settings(){
   atRoot=false
   nav.replaceChildren()
   function toggle(key:'sound'|'units'|'assist',label:string,value:()=>string){
     action(label,()=>{
       opts.change(key)
       if(key==='sound')opts.muted=!opts.muted
       if(key==='units')opts.metric=!opts.metric
       if(key==='assist')opts.assist=!opts.assist
       button.querySelector('span')!.textContent=value()
     },value())
     const button=nav.lastElementChild!
   }
   toggle('sound','Sound',()=>opts.muted?'Off':'On')
   toggle('units','Speed',()=>opts.metric?'km/h':'mph')
   toggle('assist','Steering assist',()=>opts.assist?'On':'Off')
   action('Back',main,'Esc')
 }
 function controls(){
   atRoot=false
   nav.innerHTML=`<dl><dt>W / S</dt><dd>Gas / brake & reverse</dd><dt>A / D</dt><dd>Steer</dd>
   <dt>Space</dt><dd>Handbrake</dd><dt>C</dt><dd>Camera</dd><dt>Q / E / B</dt><dd>Look left / right / back</dd>
   <dt>F / R</dt><dd>Assist / recover${opts.world==='glitched'||opts.world==='ages'?'':' &amp; repair'}</dd><dt>L / V</dt><dd>Lights / sound</dd><dt>M</dt><dd>Route</dd></dl>`
   action('Back',main,'Esc')
 }
 function confirm(label:string,go:()=>void){
   atRoot=false
   nav.replaceChildren()
   const prompt=document.createElement('p')
   prompt.textContent='Leave this drive? Current progress will be lost.'
   nav.append(prompt);action('Cancel',main,'Esc');action(label,go)
 }
 function main(){
   atRoot=true
   dialog.classList.remove('choosing')
   caption.textContent=labels[model]
   nav.replaceChildren()
   if(!opts.done)action('Resume',()=>dialog.close(),'Esc')
   if(!opts.done&&opts.swap)action('Change car',fleet)
   action('Restart chapter',()=>confirm('Restart chapter',()=>restart(opts)))
   action('Settings',settings)
   action('Controls',controls)
   action('Main menu',()=>confirm('Main menu',requestMenu))
 }
 dialog.oncancel=e=>{
   if(busy){e.preventDefault();return}
   if(!atRoot||opts.done){
     e.preventDefault();main()
   }
 }
 dialog.onclose=()=>{dialog.remove();menuVisible(false,opts);opts.resume()}
 // Maintain keyboard focus when changing panels or using arrow navigation.
 dialog.onkeydown=e=>{
   if(busy)return
   const grid=dialog.classList.contains('choosing')
   if(!['ArrowDown','ArrowUp'].includes(e.key)&&!(grid&&['ArrowLeft','ArrowRight'].includes(e.key)))return
   e.preventDefault()
   const buttons=[...nav.querySelectorAll('button')]
   const i=buttons.indexOf(document.activeElement as HTMLButtonElement)
   const step=(e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1)*(grid&&nav.clientWidth>410&&['ArrowDown','ArrowUp'].includes(e.key)?2:1)
   let next=(i+buttons.length+step)%buttons.length
   if(buttons[next].disabled)next=(next+buttons.length+step)%buttons.length
   buttons[next].focus()
 }
 nav.addEventListener('click',()=>{if(!busy&&dialog.open&&!nav.contains(document.activeElement))nav.querySelector<HTMLButtonElement>('button:enabled')?.focus()})
 main();dialog.showModal()
}

// The outgoing renderer may have stopped simulating before the next is
// ready. Keep Escape and the HUD button live until its frame is retired.
export function crossingMenu(world:string,muted:boolean,metric:boolean,assist:boolean){
 const options:Options={world,muted,metric,assist,done:false,resume(){},change(){}}
 const open=()=>pauseMenu(options)
 window.onkeydown=e=>{if(e.code==='Escape'&&!e.repeat&&!document.getElementById('tourMenu')){
   e.preventDefault();open()
 }}
 document.getElementById('pause')!.onclick=open
}
