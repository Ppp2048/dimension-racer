import {note,pref} from './prefs.js'
/*
  An even beat. On a 120 or 144 Hz screen a world that needs ten milliseconds
  a frame is shown after one refresh, then two, then one: many frames, and it
  still looks jerky. Keep the full rate only while nearly every frame makes
  it. Otherwise draw on every second refresh, which is a calm 60.
  Screens up to 100 Hz are left alone.
*/
const FAST=9.5
export function beat(slow=false){
  let last=0,ran=0,gaps=[],refresh=16.7,late=0,seen=0,since=0
  return {
    get slow(){return slow},
    get refresh(){return refresh},
    /** One refresh of the screen at time now, in ms. True when this one should be drawn. */
    tick(now,judge=true){
      const gap=now-last;last=now
      if(gap>0&&gap<200){
        gaps.push(gap);if(gaps.length>90)gaps.shift()
        // Late frames only ever make gaps longer, so the short ones tell the screen's own rate.
        if(gaps.length>=30&&gaps.length%15===0||gaps.length===90&&++since%30===0)refresh=[...gaps].sort((a,b)=>a-b)[Math.floor(gaps.length*.15)]
      }else late=seen=0
      if(refresh>FAST){ran=now;return true}
      if(!slow){
        if(judge&&gap<200){
          seen++;if(gap>refresh*1.5)late++
          if(seen>=240){if(late>seen*.05)slow=true;late=seen=0}
        }else late=seen=0
        ran=now;return true
      }
      if(now-ran<FAST)return false
      ran=now;return true
    }
  }
}
/** Every animation loop of this page goes through the beat. The browser's own clock keeps running underneath. */
export function keepBeat(page=globalThis,judge=()=>!document.hidden&&!document.getElementById('sp-loading')&&!/loading|standby|transfer/.test(document.body?.dataset.mode||'')){
  if(!page.requestAnimationFrame||page.__beat)return page.__beat
  const next=page.requestAnimationFrame.bind(page),b=beat(!!pref('calm'))
  let queue=new Map(),id=1,asked=false
  const ask=()=>{if(!asked){asked=true;next(turn)}}
  function turn(now){
    asked=false
    const was=b.slow
    if(!b.tick(now,judge())){if(queue.size)ask();return}
    // The next world starts on the beat this computer can hold.
    if(b.slow&&!was)note('calm',1)
    const due=queue;queue=new Map()
    for(const [,f] of due)try{f(now)}catch(e){reportError(e)}
    if(queue.size)ask()
  }
  page.requestAnimationFrame=f=>{const i=id++;queue.set(i,f);ask();return i}
  page.cancelAnimationFrame=i=>{queue.delete(i)}
  return page.__beat=b
}
