// Chapter five, "The Man Who Liked It Here". Distances are metres north through the sand, right is positive.
// A recording named after a line (voices/sit.mp3) replaces its murmur.
export const lines={
  // Not on the radio: he is parked beside you, and for once nobody is talking to you.
  sit:['kaka','Sit. Everybody runs through here. Nobody ever sits.','near'],
  place:['kaka','I had a place to be, once. Or a person. One of those.','near'],
  // On the wind, from somewhere over the dunes.
  late:['purba','…and Toofan drove and drove, and the sand was hot, and he was late for dinner…','wind'],
  hill:['purba','…so he went over the big hill. And then there was another big hill…','wind'],
  sand:['purba','…and he said, which way is home? And the sand didn’t know…','wind'],
  reading:['purba','…so he stopped, and he listened. And somebody was reading…','wind'],
  malti:['kaka','Malti. Her name was Malti. HA!'],
  go:['kaka','Go on! GO ON, YOU LUNATIC!'],
  friend:['kaka','Your dark friend isn’t chasing you, kid. He’s carrying you. Heavy, aren’t you? Tell him he can put you down.'],
  tonight:['raju','No. Not tonight.'],
  again:['purba','You’re still there. Okay. Okay. Keep going.']
}
export const names={purba:'Purba',raju:'Raju',kaka:'Rann Kaka'}
export const FROM=590,CRUISE=38
/** Where you wait for the camels, and where he is already waiting. */
export const STOP=862,PARKED={x:5.6,s:865,yaw:.22}
/** Where the last camel is when the drive begins, and where it is as you pull up: the first one is in your way by then. */
export const HERD={first:-47,last:-26.5,long:25.6}
/** Half-buried kings, all looking back the way you came. k is size, sunk is metres of one still in the sand. */
export const buried=[
  {x:-17,s:915,k:.40,sunk:12,turn:.05,lean:.05},{x:25,s:922,k:.55,sunk:15,turn:-.04,lean:-.07},
  {x:-24,s:934,k:.58,sunk:13,turn:.02,lean:.03},{x:13,s:940,k:.34,sunk:17,turn:-.03,lean:.09},
  {x:36,s:950,k:.70,sunk:14,turn:-.02,lean:.02},{x:-13,s:966,k:.60,sunk:15.5,turn:.04,lean:-.035,helmet:true},
  {x:20,s:973,k:.46,sunk:14,turn:0,lean:.06},{x:-26,s:986,k:.50,sunk:17,turn:-.03,lean:-.08},
  {x:32,s:990,k:.52,sunk:18,turn:.05,lean:.05},{x:-15,s:1004,k:.38,sunk:18,turn:.02,lean:.10},
  {x:15,s:1010,k:.44,sunk:19,turn:-.05,lean:-.05},{x:-28,s:1018,k:.60,sunk:17,turn:.01,lean:.04}
]
export const HELMET=buried.find(b=>b.helmet)
/** Deep sand. Everybody stops somewhere before REST. */
export const DEEP=1034,REST=1078
export const HUNT=1085
/** Where the voice comes from, one dune face after the other. */
export const voice=[{x:22,s:1176,say:'hill'},{x:-28,s:1290,say:'sand'},{x:29,s:1398,say:'reading'},{x:-9,s:1500}]
export const CLEARED={from:1090,to:1562,half:72}
export const RACE=1580
/** He gives way over this stretch, however fast you go. */
export const GIVE={from:1650,to:1815}
export const FRIEND=2060,PARK=2395,WALL=2486,MOUTH=2981,OVER=3034

// After a flat line the drive picks up at the last of these.
export const checkpoints=[FROM,HUNT,RACE,2400]
export const checkpoint=s=>checkpoints.filter(c=>c<=s).at(-1)??checkpoints[0]

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
/** How far to either side of the middle the sand is yours: [metres along, metres across]. */
const banks=[[0,16],[1040,13],[1100,42],[1500,38],[1600,19],[2560,17],[2660,12],[2820,9],[2930,4],[3200,4]]
export function width(s){
  const i=banks.findIndex(b=>b[0]>s);if(i<=0)return banks[i<0?banks.length-1:0][1]
  const [a,x]=banks[i-1],[b,y]=banks[i];return x+(y-x)*smooth(a,b,s)
}
/** The most speed the place allows, in m/s. waiting is true until the last camel is across, loose once the sand has let you go. */
export function limit(s,waiting,loose=false){
  if(waiting)return Math.min(40,Math.sqrt(2*6.2*Math.max(0,STOP-s)))
  if(!loose&&s<REST+2)return Math.min(s<890?16:25,Math.sqrt(2*5.5*Math.max(0,REST-s)))
  return s<RACE-60?36:s<2700?48:s<2900?40:32
}
/** How far ahead of you Rann Kaka wants to be. He never makes it hard. */
export const ahead=s=>s<FRIEND-30?25-34*smooth(GIVE.from,GIVE.to,s):s<WALL+110?1.2:-30
/** Where the foot of the storm stands: beyond the gate, until it comes for you. */
export const front=s=>4300-1160*smooth(2180,WALL-20,s)-(3140-2560)*smooth(WALL+150,2860,s)-1500*smooth(2790,2950,s)
