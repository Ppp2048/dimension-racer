// Fullscreen needs a user gesture on the device that owns the screen.
export function fullscreen(button,restoreFocus){
 const root=document.documentElement
 const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
 const sync=()=>{
   const title=active()?'Exit fullscreen':'Fullscreen'
   button.title=title
   button.setAttribute('aria-label',title)
   button.setAttribute('aria-pressed',String(active()))
   button.querySelector('path').setAttribute('d',active()?
     'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')
 }
 const enter=root.requestFullscreen||root.webkitRequestFullscreen
 if(!enter){button.hidden=true;return}
 document.addEventListener('fullscreenchange',sync)
 document.addEventListener('webkitfullscreenchange',sync)
 sync()
 // Don't blur the active driver iframe and trigger its pause-on-blur.
 if(restoreFocus)button.onpointerdown=e=>e.preventDefault()
 button.onclick=async()=>{
   try{
     if(active())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
     else await enter.call(root)
   }catch{button.title='Fullscreen unavailable in this browser'}
   restoreFocus?.()
 }
}
