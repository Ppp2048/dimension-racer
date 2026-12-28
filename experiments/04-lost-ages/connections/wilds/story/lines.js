// Chapter six, "Breathe". Distances are metres along the road.
// A recording named after a line (voices/own.mp3) replaces its radio murmur.
export const lines={
  own:['raju','There. Did you see that? They did that on their own.',true],
  walk:['vijay','You know what’s out there? Six months of learning to walk.'],
  lose:['vijay','In here you’ll never lose again.'],
  mind:['tara','I’ve decided I don’t mind losing.','near'],
  newbit:['chakri','NEW BIT! NEW BIT!','near'],
  more:['purba','Toofan? I found more paper.'],
  home:['purba','…You’re LATE.',true],
  dinner:['you','…Did I miss dinner?',true],
  lap:['purba','Okay. Again.',true],
  ten:['purba','Ten minutes. I’m timing you.',true],
  tonight:['raju','No. Not tonight.'],
  again:['purba','You’re still there. Okay. Okay. Keep going.']
}
export const names={purba:'Purba',raju:'Raju',vijay:'Vijay',tara:'Tara',chakri:'Chakri',you:'You'}
export const FROM=34
/** Where the leaves close over the road and you first see them move together. */
export const BREATH=104
export const LAMPS=318
export const RACE=560
/** The terrace on the left at the lion gate, and where Tara comes off it. */
export const TEMPLE=1452
/** The waterfall beside the road at Blackwater. */
export const FALLS=2392
export const GONE=2612
/** Rann Kaka, at the side of the last straight, facing the way you came. */
export const PARKED={s:2798,x:3.25}
export const MORE=2846
export const CHOICE=2940
/** The last moment to choose, and the gate itself. */
export const LAST=3046
export const GATE=3090
/** Where the two of you roll through together. */
export const TOGETHER=3030

/** Where the forest breathes along the road: a stream of leaves in the wind. Ride it and it carries you. */
export const gusts=[[196,312],[604,900],[985,1292],[1650,1985],[2060,2318],[2636,2742]]
export const stream=s=>1.85*Math.sin(s/61+.6)
export const within=s=>gusts.some(([a,b])=>s>=a&&s<=b)
/** How well you are riding it, 0 to 1. Close is enough. */
export function riding(s,x){
  if(!within(s))return 0
  const t=Math.min(1,Math.max(0,(1.75-Math.abs(x-stream(s)))/.9));return t*t*(3-2*t)
}

// Each beat fires once, when the car first passes it.
export const beats=[
  {at:BREATH,do:'breathe'},
  {at:LAMPS,do:'lamps'},
  {at:RACE,do:'race'},
  {at:TEMPLE,do:'temple'},
  {at:PARKED.s-34,do:'letter'},
  {at:MORE,say:'more'},
  {at:CHOICE,do:'choose'}
]
// After a flat line the drive picks up at the last of these.
export const checkpoint=s=>[FROM,RACE,1600,2200,2650].filter(p=>p<=Math.max(FROM,s)).at(-1)

/** A chest, rising and falling: in a little faster than out, with a rest at the bottom. t in seconds, -1 to 1. */
export const PERIOD=4.8
export function breathing(t){
  const x=((t/PERIOD)%1+1)%1,ease=k=>k*k*(3-2*k)
  return x<.38?-1+2*ease(x/.38):x<.86?1-2*ease((x-.38)/.48):-1
}
/** The two pedals at the last gate. Each remembers how long it has been held, so tapping counts too. */
export function pedals(){
  const NEED={go:1.75,brake:.55};let go=0,brake=0
  return {
    get go(){return Math.min(1,go/NEED.go)},get brake(){return Math.min(1,brake/NEED.brake)},
    step(dt,{gas}){
      if(gas<0)brake+=dt;else brake=Math.max(0,brake-dt*.10)
      if(gas>0)go+=dt;else go=Math.max(0,go-dt*.10)
    },
    /** The brake is a choice the moment it is made. The throttle has to be held to the end. */
    choice(over){return brake>=NEED.brake?'both':over?go>=NEED.go?'home':'lap':null}
  }
}
/** Vijay's gap when the race starts, in metres ahead of you: what the earlier worlds earned, inside what you can see. */
export const start=(lead,speed)=>Math.max(-15,Math.min(12,lead*speed*.45))
/** Another lap always begins a little closer. */
export const nextLead=lead=>Math.max(-6,Math.min(lead,4)-1.5)
