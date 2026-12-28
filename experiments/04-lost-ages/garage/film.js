import {film} from '../series/loading.js'

// The film behind the menu. The light copy starts at once; on a screen with the points for it the 4K one loads
// behind it and takes over in the same picture. A computer that cannot keep up goes back to the light one.
const video=src=>{
  const v=document.createElement('video')
  Object.assign(v,{muted:true,loop:true,playsInline:true,disableRemotePlayback:true,tabIndex:-1,preload:'auto',src})
  v.setAttribute('aria-hidden','true')
  return v
}
const drop=v=>{if(!v)return;v.pause();v.removeAttribute('src');v.load();v.remove()}
/** Wide enough to show the difference, and a line that brought the light film (6 MB) in under four seconds. */
export const wantsMore=(took,wide=innerWidth*devicePixelRatio)=>wide>=2300&&took<4000
/** Plays behind everything after `still`. Returns what stops it and lets go of the files. */
export function playFilm(still){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData)return ()=>{}
  const asked=performance.now()
  let over=false,timer=0,light=video(film()),fine=null
  light.addEventListener('playing',()=>light?.classList.add('on'),{once:true})
  light.addEventListener('error',()=>light?.remove(),{once:true})
  still.after(light);light.play().catch(()=>{})
  function finer(){
    if(over)return
    fine=video(new URL('./film-4k.mp4',import.meta.url).href)
    fine.addEventListener('error',()=>{drop(fine);fine=null},{once:true})
    fine.addEventListener('canplaythrough',()=>{
      if(over||!light)return
      light.after(fine);fine.currentTime=light.currentTime+.12
      fine.addEventListener('seeked',()=>fine.play().then(()=>{
        const join=()=>{if(over||!fine)return;fine.classList.add('on');timer=setTimeout(judge,4000)}
        fine.requestVideoFrameCallback?fine.requestVideoFrameCallback(join):join()
      }).catch(()=>{drop(fine);fine=null}),{once:true})
    },{once:true})
    fine.load()
  }
  function judge(){
    if(over||!fine)return
    const q=fine.getVideoPlaybackQuality?.()
    if(!document.hidden&&q&&q.totalVideoFrames>40&&q.droppedVideoFrames/q.totalVideoFrames>.2){fine.classList.remove('on');light.play().catch(()=>{});drop(fine);fine=null}
    else light.pause()
  }
  light.addEventListener('canplaythrough',()=>{if(wantsMore(performance.now()-asked))finer()},{once:true})
  return ()=>{over=true;clearTimeout(timer);drop(light);drop(fine);light=fine=null}
}
