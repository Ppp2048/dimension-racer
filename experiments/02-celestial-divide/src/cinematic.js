import {asset} from './assets.js'
import {CRASH,CUT,PORTAL,THROW,complete,ramp} from './finale.js'

// Source cuts at 24 fps. The green islands after 37 s are the standalone
// ending. A linked Tour crosses during the gold vortex just before that cut.
export function cinematic(video,sound,linked){
  let current,epoch=0,lastTime=0,progress=0,paused=false,silent=false
  const body=document.body
  video.src=asset('last-gate.mp4')
  function reset(){
    epoch++
    current=null
    paused=silent=false
    video.pause()
    video.style.opacity='0'
    video.volume=1
    delete body.dataset.shot
    sound.mix(0)
    if(video.error)video.load()
    else if(video.currentTime)video.currentTime=0
  }
  function bridge(){
    const d=current
    if(!d||d.finale.phase!=='clip')return
    const struck=video.currentTime>=CRASH
    reset()
    Object.assign(d.finale,{phase:'fallback',exit:0,struck})
    body.dataset.shot='fallback'
  }
  function play(){
    const id=++epoch
    progress=performance.now()
    lastTime=video.currentTime
    const rejected=err=>{
      if(id!==epoch||paused||!current)return
      if(err.name==='NotAllowedError'&&!video.muted){
        silent=video.muted=true
        play()
      }else bridge()
    }
    try{video.play()?.catch(rejected)}catch(err){rejected(err)}
  }
  function mode(playing,muted){
    if(!muted&&playing&&navigator.userActivation?.isActive)silent=false
    video.muted=muted||silent
    if(!current||paused===!playing)return
    paused=!playing
    if(paused){epoch++;video.pause()}
    else play()
  }
  function tick(d,muted){
    if(!current){
      current=d
      video.muted=muted
      if(video.error){bridge();return}
      play()
    }
    const t=video.currentTime
    if(video.error){bridge();return}
    const now=performance.now()
    if(t>lastTime+.005){lastTime=t;progress=now}
    if(video.ended||(linked&&t>=CUT)){
      if(t<CRASH){bridge();return}
      epoch++
      current=null
      video.pause()
      sound.mix(1,0)
      complete(d)
      return
    }
    if(now-progress>4000){bridge();return}
    const fade=ramp(t,0,.52)
    video.style.opacity=String(fade)
    body.dataset.shot=t<10?'chase':t<THROW?'zeus':t<CRASH?'throw':t<PORTAL?'impact':'portal'
    const tail=linked ? 1-ramp(t,36.14,CUT) : 1-ramp(t,42.27,43)
    if(!sound.film)video.volume=fade*tail
    sound.mix(fade,tail)
    // Only the opening dissolve needs a live background.
    return fade>=1
  }
  return {reset,mode,tick,skip:bridge}
}
