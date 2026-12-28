// Choices that hold in every world. The worlds are separate sites on the same
// host, and a cookie is the one store they all share.
const defaults={cinema:1,abs:1,traction:1,stability:1,drift:1,steering:1,braking:1,full:1,smooth:1,music:1}
const read=()=>Object.fromEntries((globalThis.document?.cookie||'').split('; ').filter(c=>c.startsWith('sp-')).map(c=>{const [k,v]=c.slice(3).split('=');return [k,+v]}))
let seen={},when=-1e9
export function pref(name){
  const now=globalThis.performance?.now?.()??0
  // A world waiting behind another one picks up changes within a second.
  if(now-when>800){seen={...seen,...read()};when=now}
  return seen[name]??defaults[name]
}
/** Something learned about this computer. Forgotten after a few hours, because it may only have been busy. */
export function note(name,value){
  seen[name]=+value
  if(globalThis.document)document.cookie='sp-'+name+'='+ +value+'; path=/; max-age=14400; samesite=lax'
}
export function setPref(name,value){
  seen[name]=+value
  if(globalThis.document)document.cookie='sp-'+name+'='+ +value+'; path=/; max-age=31536000; samesite=lax'
}
