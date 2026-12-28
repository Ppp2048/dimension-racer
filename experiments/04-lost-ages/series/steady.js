import {note,pref} from './prefs.js'
/*
  Keeps the drive smooth when the graphics chip is busy, for example with a
  film render in another program. While frames arrive late the world is drawn
  smaller, and grows back once there is room again. Only a large or sharp
  screen goes below half: a small one would lose the road signs. The next
  world starts at the size that worked in this one. A step that does not help is undone: then the delay is elsewhere,
  such as a browser saving battery, and a softer picture would be for nothing.
*/
export const steps=[1,.86,.74,.63,.54,.46,.40]
const FEWEST=440000 // points in the picture
export const lowest=points=>Math.max(4,steps.findLastIndex(s=>points*s*s>=FEWEST))
export function keeper(level=0,floor=()=>4){
  let total=0,count=0,calm=0,before=0,from=0,wait=0,hold=5000,rose=-1e9,last=0
  return {
    get scale(){return steps[level]},
    get level(){return level},
    /** One frame at time now, in ms. True when the size has to change. */
    frame(now){
      const gap=now-last;last=now
      // Loading, a pause or a hidden page says nothing about drawing speed.
      if(!(gap>0&&gap<220)){total=count=0;return false}
      total+=gap;count++
      if(total<500)return false
      const mean=total/count;total=count=0
      if(now<wait)return false
      if(before){
        const helped=mean<before*.93||mean<18.6
        before=0
        if(!helped){level=from;wait=now+20000;calm=0;return true}
      }
      if(mean>20.5&&level<floor()){
        // Growing back did not last, so be slower to try it again.
        hold=now-rose<4000?Math.min(60000,hold*2):hold
        // Far too slow: do not make the driver sit through every step on the way down.
        before=mean;from=level;level=Math.min(floor(),level+(mean>44?3:mean>29?2:1));wait=now+250;calm=0
        return true
      }
      calm=mean<18.2?calm+500:0
      if(level&&calm>=hold){level--;rose=now;calm=0;wait=now+250;return true}
      if(!level&&now-rose>60000)hold=5000
      return false
    }
  }
}
export function steady(resize,playing=()=>document.body.dataset.mode==='play'){
  const full=()=>Math.min(2900000,innerWidth*innerHeight*devicePixelRatio**2)
  const k=keeper(Math.min(pref('size')||0,lowest(full())),()=>lowest(full()))
  let shown=pref('smooth')?k.scale:1,kept=k.level,when=0
  function loop(){
    requestAnimationFrame(loop)
    if(!playing()||document.hidden){k.frame(NaN);return}
    // Tests speed up the frame clock, so read the real one.
    const changed=k.frame(performance.now()),want=pref('smooth')?k.scale:1
    if(changed||want!==shown){shown=want;when=performance.now();resize()}
    // Worth remembering once it has held for a while.
    if(k.level!==kept&&performance.now()-when>4000)note('size',kept=k.level)
  }
  requestAnimationFrame(loop)
  return ()=>shown
}
