// Somebody who drives: a car with weight, going where its wheels point. It has a lane of its
// own, moves over for you in good time, and never touches you. Metres, seconds, right is positive.
import {lay,overlap} from './solid.js'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),toward=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt))
/** Clear air kept between the two bodies, and where the current starts to push them apart. */
export const CLEAR=1.5,CUSHION=1

export function driver(){
  let across=0,side=0,push=0,pull=0,line=0
  const reset=t=>{across=push=pull=0;side=0;line=t.offset;t.pitch=0}
  return {reset,get side(){return side},get across(){return across},
    /**
     * Which lane to hold. home is where this driver likes to be, wide the two half widths, most the
     * room either side of the middle. Changes sides only with a whole car's length between you.
     */
    lane(t,d,{home,wide,most}){
      const gap=t.s-d.s,off=t.offset-d.offset,need=wide+CLEAR
      if(!side)side=off<0?-1:1
      const fits=x=>Math.abs(x)<=most
      if(Math.abs(gap)>7.5&&!fits(d.offset+side*need)&&fits(d.offset-side*need))side=-side
      const edge=d.offset+side*need,want=side<0?Math.min(-Math.abs(home),edge):Math.max(Math.abs(home),edge)
      const near=Math.abs(gap)<16
      return {lane:clamp(near?want:side*Math.abs(home),-most,most),tight:near&&!fits(edge)}
    },
    /** One step at the wheel. Weight goes to the outside, the nose dips and rises, the tail follows. */
    drive(t,dt,{speed,lane,curve=0,drift=0,grip=7,brake=9,push:thrust=8}){
      if(!(dt>0))return
      pull=toward(pull,clamp((speed-t.speed)*1.5,-brake,thrust),6,dt);t.speed=Math.max(0,t.speed+pull*dt)
      line=toward(line,lane,3,dt)
      const most=Math.min(5.5,.115*t.speed),want=clamp((line-t.offset)*1.15,-most,most)
      push=toward(push,clamp((want-across)*4,-grip,grip),11,dt);across+=push*dt
      t.s+=t.speed*dt;t.offset+=across*dt
      const heading=Math.atan2(across,Math.max(4,t.speed))
      t.yaw=toward(t.yaw,heading+drift+clamp(curve*7,-.05,.05),drift>.5?5:9,dt)
      t.steer=toward(t.steer,clamp(curve*62+push*.055-drift*1.5,-1,1),10,dt)
      t.lean=toward(t.lean,clamp(-(curve*t.speed*t.speed+push)*.0016,-.032,.032),5,dt)
      t.pitch=toward(t.pitch||0,clamp(pull*.0017,-.016,.013),6,dt)
    },
    /**
     * The current between two cars pushes back before they meet. Both give way; Chakri gives more.
     * Whatever is left after that is solid: the outlines never cross.
     */
    apart(t,d,mine,dt,most,cushion=CUSHION){
      const my=()=>lay(mine,{d:d.s,l:d.offset,yaw:d.yaw}),its=()=>lay(t.shape,{d:t.s,l:t.offset,yaw:t.yaw})
      const o=overlap(my(),its(),cushion)
      if(o&&dt>0){
        const k=Math.min(1,o.depth/cushion),n=Math.hypot(o.l,o.d)||1,f=58*k*k*dt
        const free=Math.abs(t.offset+Math.sign(o.l)*.3)<most
        across+=o.l/n*f*(free?1:.1);d.lateral-=o.l/n*f*(free?.75:1.7);t.speed+=o.d/n*f*.5
      }
      for(let i=0;i<3;i++){
        const h=overlap(my(),its(),.06);if(!h)break
        t.s+=h.d;const to=t.offset+h.l;t.offset=clamp(to,-most-.8,most+.8)
        if(t.offset!==to){d.offset-=to-t.offset;d.lateral*=.3}
        else if(across*h.l<0)across*=.3
      }
      return o?.depth??0
    }}
}
