// Self-reported summaries for the Tour host. Never block input or rendering.
import {chapters,validCar} from '../../chapters.mjs'

export function visit(browser,id,submit){
  const cars=new Set(),worlds=new Set(),stretches=new Map()
  let revision=0,laps=0,steps=0,last=-1,tests=0,pauses=0,swaps=0,dirty=true
  function flush(){
    if(!dirty)return
    dirty=false
    submit({browser,id,revision:++revision,cars:[...cars],worlds:[...worlds],
      laps,tests,pauses,swaps,sections:[...stretches.values()]})
  }
  function section(index,bucket,frames,slow,worst){
    const key=index*201+bucket
    const row=stretches.get(key)??[index,bucket,0,0,0]
    row[2]+=frames
    row[3]+=slow
    row[4]=Math.max(row[4],worst)
    stretches.set(key,row)
    dirty=true
  }
  return {
    flush,
    action(name){
      if(name==='test')tests++
      if(name==='pause')pauses++
      if(name==='swap')swaps++
      dirty=true
    },
    drive(index,{car,section:bucket,frames,slow,worst}){
      if(!validCar(car)||!chapters[index]||![bucket,frames,slow,worst].every(Number.isInteger)
        ||bucket<0||bucket>199||frames<=0||slow<0||slow>frames||worst<0||worst>30000)return
      const first=!cars.size
      if(last<0)last=index
      worlds.add(index)
      cars.add(car)
      section(index,bucket,frames,slow,worst)
      if(first)flush()
    },
    arrive(index,ms){
      if(last<0||index===last)return
      const ordered=index===(last+1)%chapters.length&&worlds.has(last)
      if(ordered&&ms!=null)section(last,-1,1,Number(ms>=80),Math.min(30000,Math.floor(ms)))
      steps=ordered?steps+1:0
      last=index
      if(steps===chapters.length){laps++;steps=0}
      dirty=true
      flush()
    },
    restart(){steps=0;last=-1}
  }
}
