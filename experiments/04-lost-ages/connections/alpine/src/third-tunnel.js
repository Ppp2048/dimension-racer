// Dimension SP link. The route survey stays authoritative, including for
// bookmarks, practice starts and jumps between sectors.
import {tunnels,clamp} from './route.js'
import {departure,forwardMount,vehiclePacket} from './crossing-car.js'
import {bridge} from './crossing.js'
import {crossingFrame} from './crossing-frame.js'
import {open} from '../series/gate.js'

const [mouth,exit]=tunnels[2]
export function tunnelStep(s,before){
  const solo=s.mode==='drive'&&!s.pair&&!s.wrecked
  return {
    prepare:solo&&s.d>=mouth-1200&&s.d<exit,
    illuminate:solo&&s.d>=mouth&&s.d<exit,
    enter:solo&&before>=mouth&&before<exit&&s.d>=exit&&s.vel>0
  }
}

export function thirdTunnel(app,destination){
  const link=crossingFrame(destination,()=>vehiclePacket(app.game.car))
  let render,burst,attempted=false
  app.game.portalCamera=s=>{
    if(attempted||app.game.camIndex<2||app.reducedMotion.matches||!app.prefs.motion||
        s.mode!=='drive'||s.pair||s.wrecked||s.d<exit-65||s.d>exit)return
    const t=clamp((s.d-exit+65)/59,0,1)
    forwardMount(app.game,t*t*(3-2*t))
  }
  async function transfer(){
    app.ready=false
    app.audio.sleep(true)
    app.input.feedback.stop()
    const s=app.state,p=app.prefs
    const entered=await link.enter({
      speed:clamp(s.vel,0,83),gear:clamp(s.gear,1,6),
      ...departure(app),model:0,view:p.camera===4?3:Math.min(2,p.camera),metric:!p.imperial,muted:p.muted,
      limited:app.reducedMotion.matches||!p.motion
    },app.input,app.game.car).catch(()=>{link.cancel();return false})
    if(!entered){
      if(await open('celestial',import.meta.env))return
      app.ready=true
      app.last=app.step=0
      app.audio.sleep(document.hidden)
      app.hud.toast('Celestial Divide unavailable  /  Continuing on Passo Sera',4)
      app.invalidate()
      app.framePaused=false
      requestAnimationFrame(app.frame)
      return
    }
    // Keep the originating touch target mounted until pointer-up. The new
    // frame is a sibling of body, so the old renderer can be released.
    app.clearInput()
    app.audio.ac?.close().catch(()=>{})
    app.game.r.dispose()
    app.game.r.forceContextLoss()
  }
  return {
    restart(){
      burst?.stop()
      burst=null
      attempted=false
      render?.(0,0,false)
      link.cancel()
    },
    update(before){
      const s=app.state
      const {prepare,illuminate,enter}=tunnelStep(s,before)
      if(prepare&&!attempted){
        link.prepare(app.game.car)
        render??=bridge(app.game.scene)
      }
      render?.(s.d,s.time,!attempted&&(illuminate||enter),app.reducedMotion.matches||!app.prefs.motion)
      if(illuminate&&!burst&&!attempted&&before<exit-102&&s.d>=exit-102){
        burst=thunder(app.audio)
      }
      if(!enter||attempted)return
      attempted=true
      app.framePaused=true
      transfer()
      return true
    }
  }
}

// Feed the original low roll and double crack into Strada's effects bus,
// so volume, mute and pause apply to it along with the engine.
function thunder({ac,fx}){
  if(!ac||!fx)return
  const rate=16000,audio=ac.createBuffer(1,rate*3,rate)
  const samples=audio.getChannelData(0)
  let low=0,mid=0
  for(let i=0;i<samples.length;i++){
    const t=i/rate,white=Math.random()*2-1
    low+=.043*(white-low)
    mid+=.31*(white-mid)
    const crack=Math.exp(-22*t)+.61*Math.exp(-17*Math.abs(t-.31))
    const rumble=Math.sin(2*Math.PI*(42*t+12*(1-Math.exp(-5*t))))
    samples[i]=.43*Math.tanh((3*low+.38*rumble)*Math.exp(-1.3*t)+crack*(mid+.25*white))
  }
  const burst=ac.createBufferSource()
  burst.buffer=audio
  burst.connect(fx)
  burst.onended=()=>burst.disconnect()
  burst.start()
  return burst
}
