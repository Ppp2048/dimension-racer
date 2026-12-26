import {pref,setPref} from './prefs.js'

/*
  The game fills the screen from the first key or click in a world, and again
  after a pause. Browsers only allow it in answer to the player's own press,
  and leave it whenever the page changes. "Full screen" in the settings turns
  this off, and so does F where a world has that key.
*/
const doc=globalThis.document
const covers=()=>!!doc.fullscreenElement||innerWidth>=screen.width&&innerHeight>=screen.height-1
export const canFill=()=>!!doc?.fullscreenEnabled
let asked=0,ours=false,locked=false
export function fill(){
  if(!canFill()||covers()||performance.now()-asked<900)return
  asked=performance.now()
  doc.documentElement.requestFullscreen({navigationUI:'hide'}).then(async()=>{
    if(matchMedia('(pointer:coarse)').matches)screen.orientation?.lock?.('landscape').catch(()=>{})
    // Keep Escape for the pause menu. Holding it down still leaves full screen.
    try{await navigator.keyboard.lock(['Escape']);locked=true}catch{locked=false}
  }).catch(()=>{})
}
export function leave(){
  ours=true
  if(doc.fullscreenElement)doc.exitFullscreen().catch(()=>{})
}
export function toggleFull(){
  const on=!pref('full')
  setPref('full',on)
  if(on){asked=0;fill()}else leave()
}
// F: what the player sees decides, not the setting.
export function keyFull(){
  const on=!covers()
  setPref('full',on)
  if(on){asked=0;fill()}else leave()
}
if(doc&&canFill()&&!navigator.webdriver){
  const press=e=>{
    if(!pref('full')||!e.isTrusted||e.ctrlKey||e.metaKey||e.altKey)return
    if(e.type==='keydown'&&(e.repeat||['Escape','KeyF','F11','Tab','F5'].includes(e.code)))return
    fill()
  }
  addEventListener('keydown',press,true)
  // Some worlds keep the first key for themselves. Its release still counts.
  addEventListener('keyup',press,true)
  addEventListener('pointerup',press,true)
  doc.addEventListener('fullscreenchange',()=>{
    if(doc.fullscreenElement)return
    // Where Escape can't be kept, leaving full screen should still pause.
    if(!ours&&!locked&&!doc.hidden&&!doc.querySelector('.sp-sheet,dialog[open]'))
      dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}))
    ours=false
  })
}
