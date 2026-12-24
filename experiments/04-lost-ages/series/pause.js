import {fleet} from './roster.js'
import './pause.css'

const image=id=>new URL(`./previews/${id}-hero.jpg`,import.meta.url).href
const stages=['Alpine Pass','Celestial Divide','Glitched Reality','Unfinished World','Lost Ages','Living Wilds']

// Keep the game's own pause, input release, resume and race restrictions.
export function tourPanel(panel,stage,enabled,swap){
  panel.querySelector('.sp-feature')?.remove()
  panel.classList.toggle('sp-paused',enabled)
  if(!enabled)return
  const current=document.body.dataset.vehicle||new URLSearchParams(location.search).get('vehicle')
  const tile=document.createElement('button')
  tile.type='button'
  tile.className='sp-feature'
  tile.innerHTML='<small></small><strong></strong><span>Change car &nbsp; ↗</span>'
  tile.querySelector('small').textContent='0'+stage+' / 06   •   '+stages[stage-1]
  tile.querySelector('strong').textContent=Object.hasOwn(fleet,current)?fleet[current]:'Choose a touring car'
  if(Object.hasOwn(fleet,current))tile.style.setProperty('--preview','url("'+image(current)+'")')
  panel.append(tile)
  tile.onclick=()=>chooseCar(stage,current,swap)
  return tile
}

function chooseCar(stage,current,swap){
  if(document.getElementById('sp-picker'))return
  const modal=document.createElement('dialog')
  modal.id='sp-picker'
  modal.setAttribute('aria-label','Select vehicle')
  modal.innerHTML='<div class="sp-top"><b>SELECT CAR</b><span></span><button type="button">Back &nbsp; ×</button></div><section></section><div class="sp-note" role="status"></div>'
  modal.querySelector('.sp-top span').textContent=stages[stage-1]
  const back=modal.querySelector('.sp-top button'),note=modal.querySelector('.sp-note')
  const grid=modal.querySelector('section')
  note.textContent=swap?'Your current position will be kept.':'Changing cars restarts this stage.'
  const buttons=[]
  for(const [id,name] of Object.entries(fleet)){
    if(stage===1&&id==='porsche')continue // No Alpine rig for the legacy Porsche.
    const button=document.createElement('button')
    button.type='button'
    button.dataset.car=id
    button.innerHTML='<img alt=""><span></span>'
    button.querySelector('img').src=image(id)
    button.querySelector('span').textContent=name
    if(id===current)button.setAttribute('aria-current','true')
    button.onclick=async()=>{
      if(current===id)return modal.close()
      if(!swap){
        const url=new URL(location.href)
        url.searchParams.delete('arrival')
        url.searchParams.delete('car')
        url.searchParams.set('vehicle',id)
        location.assign(url.href)
        return
      }
      grid.inert=true
      note.textContent='Preparing '+name+'…'
      try{
        if(await swap(id)===false)throw Error('Unavailable')
        modal.close()
      }catch{
        grid.inert=false
        note.textContent='Vehicle unavailable. Choose another car.'
      }
    }
    grid.append(button)
    buttons.push(button)
  }
  back.onclick=()=>modal.close()
  function keys(event){
    event.stopImmediatePropagation()
    if(event.key==='Escape'){event.preventDefault();modal.close();return}
    const index=buttons.indexOf(document.activeElement)
    const delta={ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1}[event.key]
    if(delta&&index>=0){
      event.preventDefault()
      buttons[(index+delta+buttons.length)%buttons.length].focus()
    }
  }
  modal.onclose=()=>{window.removeEventListener('keydown',keys,true);modal.remove()}
  window.addEventListener('keydown',keys,true)
  document.body.append(modal)
  modal.showModal()
  ;(grid.querySelector('[aria-current]')||buttons[0]).focus()
}
