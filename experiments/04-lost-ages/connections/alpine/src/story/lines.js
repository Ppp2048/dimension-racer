// Chapter one, "You're Late". Distances are metres along the Alpine road.
// A recording named after a line (voices/late.mp3) replaces its radio murmur.
export const lines={
  late:['purba','Toofan! You said ten minutes. It’s been eleven.'],
  pencils:['purba','Did you get my pencils? The good ones? Not the baby ones?'],
  who:['purba','Who’s that?'],
  there:['raju','There you are. Good. Can you hear me? Don’t answer, just drive.'],
  squeeze:['raju','Squeeze the wheel for me. Left hand.'],
  right:['raju','Now the right.'],
  asking:['raju','Lovely. Someone’s been asking for you all night.'],
  closing:['purba','Toofan, listen. The road’s closing. Like, from behind. Don’t look.'],
  look:['purba','I SAID DON’T LOOK.'],
  stop:['vijay','You could just stop. It doesn’t hurt. I checked.'],
  chase:['purba','Don’t listen to him. Go. Go!'],
  folding:['purba','It’s folding. The whole beach is folding.'],
  climbing:['raju','Pulse is climbing. That’s it. Whatever you’re doing, do it faster.'],
  easy:['vijay','See? Easy. Come and find me.'],
  beaten:['vijay','Well done. Now look behind you.'],
  tonight:['raju','No. Not tonight.'],
  again:['purba','You’re still there. Okay. Okay. Keep going.']
}
export const names={purba:'Purba',raju:'Raju',vijay:'Vijay'}

export const NIGHT={from:12952,mouth:13130,lorry:14566,strike:14448,skid:14500,speed:44,sight:14430}
export const DAY={from:19060,speed:19,bridge:22505,light:23015,exit:23146}

// Each beat fires once, when the car first passes it.
export const night=[
  {at:12958,do:'hold'},
  {at:12976,say:'late'},
  {at:NIGHT.mouth,do:'storm'},
  {at:13158,do:'oncoming'},
  {at:13325,do:'follow'},
  {at:13335,say:'pencils'},
  // First you see Vijay. Then you race Vijay. Only then does Vijay touch you, once.
  {at:13470,do:'reveal'},
  {at:13505,say:'who'},
  {at:13555,do:'hero'},
  {at:13690,do:'duel'},
  {at:13830,do:'pass'},
  {at:13965,do:'catch'},
  {at:14065,do:'noses'},
  {at:14235,do:'tails'},
  {at:14330,do:'climb'},
  {at:14372,do:'fall'},
  {at:NIGHT.strike,do:'strike'}
]
export const day=[
  {at:19075,say:'there'},
  {at:19235,say:'squeeze',do:'left'},
  {at:19330,say:'right',do:'right'},
  {at:19520,say:'asking'},
  {at:19850,do:'close',say:'closing'},
  {at:20240,do:'look'},
  {at:20262,say:'look'},
  {at:20980,do:'beside'},
  {at:21060,say:'stop'},
  {at:21290,do:'race',say:'chase'},
  {at:DAY.bridge,do:'fold'},
  {at:22535,say:'folding'},
  {at:22760,say:'climbing'},
  {at:DAY.light,do:'light'}
]
// After a flat line the drive picks up at the last of these.
export const checkpoints=[19060,19860,21000,22420]
export const checkpoint=d=>checkpoints.filter(c=>c<=d).at(-1)??checkpoints[0]
