// Title screen only. The Tour host retains the chapter order and owns loading.
import {labels as cars} from './chapters.mjs'
export function grid(chapters,index,settings,query,launch){
 const $=id=>document.getElementById(id)
 const root=$('grid'),dialog=$('options')

 const show=()=>{
   $('location').textContent=chapters[index][2]
   $('number').textContent=String(index+1).padStart(2,'0')+' / '+String(chapters.length).padStart(2,'0')
   $('model').textContent=cars[settings.model]
   $('sound').setAttribute('aria-pressed',String(!settings.muted))
   $('sound').title=settings.muted?'Turn sound on':'Mute sound'
 }
 for(const button of root.querySelectorAll('[data-move],[data-car]')){
   button.onclick=()=>{
     if(button.dataset.car)settings.model=(settings.model+Number(button.dataset.car)+cars.length)%cars.length
     else index=(index+Number(button.dataset.move)+chapters.length)%chapters.length
     show()
   }
 }
 $('sound').onclick=()=>{settings.muted=!settings.muted;show()}
 $('resolution').value=query.has('native')?'native':'auto'
 $('assist').checked=settings.assist
 $('flight').checked=query.get('flight')!=='0'
 $('motion').checked=settings.limited
 const syncMotion=()=>{$('flight').disabled=$('motion').checked}
 $('motion').onchange=syncMotion
 syncMotion()
 for(const id of ['controls','settings'])$(id).onclick=()=>{
   $('option-title').textContent=$(id).title
   $('keys').hidden=id!=='controls'
   $('preferences').hidden=id!=='settings'
   dialog.showModal()
 }
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return
   const box=dialog.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
 })
 const start=()=>{
   if(dialog.open||$('pair').open||root.classList.contains('busy'))return
   root.classList.add('busy')
   root.classList.toggle('garage-load',index===0)
   $('preparing').textContent=index===0?'Opening garage':'Preparing '+chapters[index][2]+'…'
   $('preparing').hidden=false
   settings.metric=$('units').selectedIndex===0
   settings.assist=$('assist').checked
   query.set('flight',$('flight').checked&&!$('flight').disabled?'1':'0')
   settings.limited=$('motion').checked
   if($('resolution').value==='native')query.set('native','1')
   else query.delete('native')
   window.removeEventListener('keydown',keyboard)
   launch(index)
 }
 const keyboard=e=>{
   if(dialog.open||$('pair').open||e.repeat||e.target.closest('button,select,input'))return
   if(e.code==='Enter'){e.preventDefault();start()}
   if(['ArrowLeft','ArrowRight'].includes(e.code))root.querySelector('[data-move="'+(e.code==='ArrowLeft'?-1:1)+'"]').click()
 }
 window.addEventListener('keydown',keyboard)
 $('start').onclick=start
 show()
 root.hidden=false
}
