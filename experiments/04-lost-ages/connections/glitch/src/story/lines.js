// Chapter three, "Nine Seconds". Distances are metres along the stream.
// A recording named after a line (voices/race.mp3) replaces its radio murmur.
export const lines={
  race:['chakri','Hey, new driver! Race you to the—'],
  // The same take, cut off sooner: by now you know it.
  hey:['chakri','Hey, new driver! Race—'],
  broken:['purba','He’s broken. Can we keep him?'],
  nothing:['raju','…Sorry. That was nothing. Eyes on the road.'],
  hint:['raju','He always goes left. So go right.'],
  seen:['chakri','Wait. I haven’t seen this bit. I HAVEN’T SEEN THIS BIT!'],
  sun:['purba','Um. Toofan? The sun’s going out!'],
  eleven:['chakri','Eleven years. You know what I was doing? Driving to say sorry to somebody.'],
  hold:['chakri','I’ve got the road! Go! Go say yours.'],
  // The one line without a radio around it.
  drawing:['purba','It’s okay. I’m drawing you a road.',true],
  tonight:['raju','No. Not tonight.'],
  again:['purba','You’re still there. Okay. Okay. Keep going.']
}
export const names={purba:'Purba',raju:'Raju',chakri:'Chakri'}
export const FROM=40,CRUISE=44
/** The nine seconds. They start at a place and end at a time, or a little before the hard corner. */
export const LOOP={from:130,to:556,time:9,cap:46}
/** Where time goes on from, once it does. */
export const ON=704
/** Where the pieces of other worlds cross. */
export const BELL=300,HAND=940,PENCILS=1150
export const STAR=1330
/** Nine more seconds: get this far before the star falls in. */
export const RUN={from:2020,to:2372,time:9}
export const HOLD=2520
export const FALL=2724

// Each beat fires once, when the car first passes it.
export const beats=[
  {at:STAR,do:'star',say:'sun'},
  {at:1640,say:'eleven'},
  {at:RUN.from,do:'run'},
  {at:RUN.to,do:'collapse'},
  {at:HOLD,do:'hold',say:'hold'},
  {at:FALL,do:'fall'}
]
// After a flat line the drive picks up at the last of these.
export const checkpoints=[FROM,ON,1290,1960]
export const checkpoint=s=>checkpoints.filter(c=>c<=s).at(-1)??checkpoints[0]

/**
 * Chakri's nine seconds, always the same: past you, away, left, and out.
 * u is seconds since the loop began. gone runs 0 to 1 once the car comes apart into light.
 */
export function chakri(u){
  const s=LOOP.from-15+57.5*u,k=Math.min(1,Math.max(0,(s-296)/76)),e=k*k*(3-2*k)
  return {s,speed:57.5,offset:-4.3-13.2*e,yaw:-.34*Math.sin(Math.PI*Math.min(1,k*.82)),steer:-.5*Math.sin(Math.PI*k),gone:Math.min(1,Math.max(0,(s-366)/16))}
}
/** How far a slide to the right has carried time forward, 0 to 1. A slide to the left takes it back. Half a second or so is enough. */
export function turn(done,dt,{yaw=0,speed=0}){
  const right=yaw>.13&&speed>14,left=yaw<-.13
  return Math.max(0,Math.min(1,done+(right?1.75:left?-1:-.12)*dt))
}
/**
 * Where a piece of another world is while you pass it. Everything hangs on your own place
 * on the road, so a piece is always clear of the car by the time you reach it.
 * q is 0 when it comes into sight and 1 as you pass under or beside it.
 */
export const pass=(s,at,run=150)=>(s-at+run)/run
