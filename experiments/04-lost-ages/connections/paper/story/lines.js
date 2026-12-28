// Chapter four, "Don't Run Out of Paper". Distances are metres along the road.
// A recording named after a line (voices/mittens.mp3) replaces its radio murmur.
export const lines={
  mittens:['purba','I can’t do hands. So you’ve got mittens. Don’t be weird about it.'],
  left:['purba','Left! No, MY left! I’m upside down from you!'],
  // Through the paper, from the room behind it. Never on the radio.
  sleep:['raju','You should sleep, love. You’ve been drawing for two days.',true],
  stops:['purba','If I stop, the road stops.'],
  saw:['purba','…You saw that, didn’t you.'],
  win:['purba','Okay. So now you HAVE to win.'],
  that:['purba','Not THAT one! The other one! Oh, I made its eyes too small!'],
  tired:['vijay','She’s so tired. Let her put the pencil down.'],
  fanta:['purba','I’m not even TIRED. I had a Fanta.'],
  paper:['purba','That’s all the paper. You have to do the next bit without me.'],
  tonight:['raju','No. Not tonight.'],
  again:['purba','You’re still there. Okay. Okay. Keep going.']
}
export const names={purba:'Purba',raju:'Raju',vijay:'Vijay'}
export const FROM=132
/** The road is drawn a little ahead of you. The pencil keeps this pace and likes to be this far in front. */
export const PENCIL={from:236,to:1500,pace:29,gap:46,near:9}
/** Places where only half of the road gets drawn. side is the half that stays white: 1 is right. */
export const HALVES=[{from:742,to:836,side:1},{from:934,to:1040,side:-1}]
/** x and z come from the road: metres along it, and to its right. kind: 1 coffee, 2 tears, 3 rubbed out. */
export const STAINS=[
  {s:470,x:30,r:22,kind:1},{s:612,x:-24,r:17,kind:3},{s:668,x:25,r:19,kind:3},
  {s:905,x:-31,r:25,kind:1},{s:1150,x:7,r:15,kind:2},{s:1184,x:-12,r:10,kind:2},{s:1318,x:20,r:15,kind:3},
  {s:1490,x:13,r:24,kind:1},{s:1546,x:-9,r:9,kind:2}
]
export const AWAY=1500
export const SHADOW=1668
export const WAKE=1800
/** Where it lies folded up. */
export const LAIR=WAKE+146
export const RACE={from:2130,to:3270}
/** Where the dragon goes for somebody. It cannot tell you two apart, so it takes turns. */
export const DIVES=[{at:2170,who:'you'},{at:2370,who:'him'},{at:2560,who:'you'},{at:2872,who:'him'},{at:3120,who:'you'}]
export const RUB={from:3270,pick:3400}
export const STUB=3560
export const EDGE=3722
/** The camera goes round to the side just before you run off the page. */
export const LAST=EDGE-15

// Each beat fires once, when the car first passes it.
export const beats=[
  {at:690,do:'follow'},
  {at:896,say:'left'},
  {at:1116,say:'sleep'},
  {at:1240,say:'stops'},
  {at:AWAY,do:'away'},
  {at:SHADOW,do:'shadow'},
  {at:WAKE,do:'wake'},
  {at:RACE.from,do:'race'},
  {at:3214,say:'tired'},
  {at:RUB.from,do:'choose',say:'fanta'},
  {at:RUB.pick,do:'rub'},
  {at:STUB,do:'stub'},
  {at:LAST,do:'edge'}
]
// After a flat line the drive picks up at the last of these.
export const checkpoints=[FROM,236,1096,1580,RACE.from,3180]
export const checkpoint=s=>checkpoints.filter(c=>c<=s).at(-1)??checkpoints[0]

/**
 * The pencil's place on the road. It draws at its own pace, waits when you are slow and
 * hurries on after you have run into the end of its line. Never further than you can see.
 * After a couple of times it is kind, and stays in front whatever you do.
 */
export function draw(p,dt,{s,speed}){
  const gap=p.s-s,want=p.sulk>0||p.kind&&gap<PENCIL.near+7?speed+20:gap>PENCIL.gap?Math.max(6,speed-(gap-PENCIL.gap)*1.2):Math.max(PENCIL.pace,speed-7)
  p.sulk=Math.max(0,p.sulk-dt);p.v+=(want-p.v)*(1-Math.exp(-dt*4));p.s=Math.max(p.s,p.s+p.v*dt)
  return p
}
/** Has the car run out of road? */
export const ended=(p,s)=>p.s-s<PENCIL.near-4
/** On the half nobody has drawn? half is a car's half width. */
export const undrawn=(s,offset,half=.5)=>HALVES.some(h=>s>h.from+4&&s<h.to-4&&offset*h.side>half)
