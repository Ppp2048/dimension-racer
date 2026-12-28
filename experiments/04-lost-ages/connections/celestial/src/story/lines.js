// Chapter two, "The Woman Who Never Lost". Distances are metres along the Divide.
// A recording named after a line (voices/dead.mp3) replaces its radio murmur.
export const lines={
  dead:['purba','Whoa. Are you dead?'],
  name:['raju','Purba.'],
  normal:['purba','It’s a normal question.'],
  scratched:['tara','You’re scratched. How embarrassing for you.'],
  never:['tara','I have never lost a race. Ask me how many I’ve driven.'],
  good:['tara','Stop that. Stop being good at it.'],
  sloppy:['tara','You keep hitting things. Fine. One race. It will be quick.'],
  holding:['purba','Um. What is holding the road up?'],
  risk:['raju','She never takes a risk. So take one.'],
  no:['tara','No. No, no. Oh.'],
  fun:['tara','I’d forgotten that. It’s fun, isn’t it?'],
  brought:['tara','The black car. It didn’t follow you here. You brought it.'],
  tonight:['raju','No. Not tonight.'],
  again:['purba','You’re still there. Okay. Okay. Keep going.']
}
export const names={purba:'Purba',raju:'Raju',tara:'Tara'}
export const FROM=40,CRUISE=45
// Where Tara waits, and the statue they wait under.
export const WAIT={at:628,side:4.1,statue:641}
export const CLEAN={from:940,to:2640,need:3}
export const RACE={from:3440,to:4640}
export const LIGHT=5330

// Each beat fires once, when the car first passes it.
export const beats=[
  {at:70,say:'dead'},
  {at:74,say:'name'},
  {at:78,say:'normal'},
  {at:104,do:'faces'},
  {at:296,do:'waiting'},
  {at:WAIT.at-96,do:'launch'},
  {at:700,say:'scratched'},
  {at:704,say:'never'},
  {at:CLEAN.from,do:'clean'},
  {at:1960,do:'beside'},
  {at:2190,do:'side'},
  {at:2420,do:'away'},
  {at:CLEAN.to,do:'judge'},
  {at:2842,do:'fracture'},
  {at:2872,say:'holding'},
  {at:RACE.from,do:'race',say:'risk'},
  {at:RACE.to,do:'yield'},
  {at:5010,do:'close',say:'brought'},
  {at:LIGHT,do:'light'}
]
// After a flat line the drive picks up at the last of these.
export const checkpoints=[FROM,900,2650,3400]
export const checkpoint=s=>checkpoints.filter(c=>c<=s).at(-1)??checkpoints[0]

/** How far a slide carries you past a driver who never slides: 0 to 1, where 1 is past. Holding one for a second and a half is enough, and once you have a nose ahead you keep it. */
export function dare(done,dt,{speed=0,sliding=false,boost=false}){
  const rate=sliding&&speed>16?.62:boost&&speed>30?.12:done>.45?.09:-.03
  return Math.max(0,Math.min(1,done+rate*dt))
}
