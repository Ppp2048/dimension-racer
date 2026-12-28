import {pref,setPref} from '../series/prefs.js'
// The home screen's song. Our own: see music/song.py. It repeats inside the file, so no gap is ever heard.
const FROM=.5,LONG=32*4*60/132,LOUD=.5
const url=new URL('./music/home.m4a',import.meta.url).href
let ctx,out,loop,wanted=false,asked
const on=()=>pref('music')!==0
// A browser stays silent until the page has been touched once.
export const waiting=()=>wanted&&on()&&ctx?.state!=='running'
const tell=()=>dispatchEvent(new CustomEvent('sp-music'))
const wake=()=>{if(wanted&&on()&&!document.hidden)void ctx?.resume().then(tell).catch(()=>{})}
function ease(to,s){
  const t=ctx.currentTime
  out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(to,t+s)
}
async function load(){
  const file=await fetch(url)
  if(!file.ok)throw Error('No song')
  return ctx.decodeAudioData(await file.arrayBuffer())
}
export async function playMusic(){
  wanted=true
  if(!on())return tell()
  try{
    if(!ctx){
      ctx=new AudioContext({latencyHint:'playback'})
      out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination)
      ctx.onstatechange=tell
    }
    tell()
    const song=await (asked??=load())
    if(!wanted||!on())return
    if(!loop){
      loop=ctx.createBufferSource()
      Object.assign(loop,{buffer:song,loop:true,loopStart:FROM,loopEnd:FROM+LONG})
      loop.connect(out);loop.start(0,FROM)
    }
    ease(LOUD,.12)
    wake()
  }catch{asked=null}
}
export function stopMusic(s=.35){
  wanted=false
  if(!loop)return tell()
  const old=loop
  loop=null
  ease(0,s)
  old.stop(ctx.currentTime+s+.02)
  tell()
}
export function flipMusic(){
  const next=!on()
  setPref('music',next)
  if(next)void playMusic()
  else{stopMusic(.15);wanted=true}
  tell()
}
export const musicOn=on
for(const e of ['pointerdown','keydown'])addEventListener(e,wake,true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)void ctx?.suspend();else wake()})
