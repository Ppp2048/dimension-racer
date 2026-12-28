import {boost} from '../series/tour.js'
import {handling,vehicle} from '../series/native.js'
import {advance as move,assists,body,report,spec} from '../series/physics.js'
import {loose} from '../series/cars.js'
// Metres, north is positive s (-Z in Three). There is no centreline.
export const END=3000
// The tunnel behind the mouth, up to the point where Living Wilds takes over.
export const HANDOVER=END+165
export const CROSSING=882
// Camels stand 3.4 m tall and walk in strings. The first string crosses the
// road, and walkerX is its last animal. The others keep to the sand beside it.
export const PACE=2.2,GIRTH=1.5,TRIGGER=205
export const walkerX=d=>-13.2+PACE*d.walkTime-(d.walkLag||0)
export const caravans=[
  {s:CROSSING,x:0,along:[1,0],places:[0,4.9,9.9,31,36.2,41]},
  {s:640,x:23,along:[0,-1],places:[0,5.2,10.1,15.4,20.3],wait:300},
  {s:1462,x:-21,along:[0,1],places:[0,5,10.3,15.1],wait:320},
  {s:2076,x:24,along:[0,1],places:[0,5.1,9.9,15.2,20],wait:300},
]
// Where every animal of a string is, and how far it has walked.
export function camel(d,i,j){
  const c=caravans[i],gone=i?PACE*.8*Math.min(d.walks?.[i]||0,46):0
  const at=c.places[j]+gone,sway=i?1.3*sin(c.places[j]*1.7+i):0
  return i?{x:c.x+c.along[0]*at+c.along[1]*sway,s:c.s+c.along[1]*at,walked:gone+c.places[j]}
    :{x:walkerX(d)+c.places[j],s:CROSSING,walked:walkerX(d)+c.places[j]}
}
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function smooth(x){x=clamp(x,0,1);return x*x*(3-2*x)}
const {sin,cos,hypot}=Math
// Distance from the way in, the tunnel included.
const gateway=(x,s)=>hypot(x,s<END?END-s:s>HANDOVER+90?s-HANDOVER-90:0)
// The river is a shallow seasonal channel. Bank distance also drives the
// wet-sand shader, water geometry, date palms and rolling resistance.
export function river(s){
  const width=42*smooth((s-1650)/125)*smooth((2280-s)/120)
  return {x:-145+37*sin((s-1720)*.012)+13*cos(s*.023)+56*Math.exp(-(((s-1938)/89)**2)),width}
}
export function mouthOpen(x,s){return smooth((143-hypot(x,Math.max(0,END-s)))/91)}
export function ramp(x,s){
  return 8.5*smooth((s-(END-83))/63)*(1-smooth((Math.abs(x)-8)/30))
}
// A broad upwind slope folds into a short lee face, softened at the brink.
function ridge(phase){
  const w=phase+.69*sin(phase-.82)
  return .65*sin(w)+.35*(1.05-Math.sqrt(.06+2-2*sin(w)))
}
export function sandCrest(side,s){
  const arc=sin(s*.012+side*1.93)+.32*cos(s*.025+side)
  return 154+arc*51+side*21+7*sin(s*.043+side)+2.3*cos(s*.089)
}
export function height(x,s){
  const edge=smooth((Math.abs(x)-25)/164)
  const sea=smooth((s-460)/290)*smooth((1550-s)/285)
  const u=.032*s+.018*x+1.04*sin(.023*x-.013*s)+.41*cos(.022*s+.014*x)
  const v=.021*s-.026*x+.6*cos(.028*s+.017*x)
  const swell=(4.7+sea*2.3)*ridge(u)+3.12*ridge(v)+1.04*sin(.062*s+.037*x+.62*cos(u))
  const high=8+9.4*ridge(.021*s+.038*x+1.6*cos(.015*s))+.83*swell
  // Opposing sand seas. Each brink curls into the basin, with a long
  // windward shoulder and a much steeper avalanche face in its lee.
  const side=Math.sign(x)
  const r=Math.abs(x)
  const crest=sandCrest(side,s)
  const delta=r-crest
  const brink=Math.sqrt(delta*delta+9)
  const slip=Math.max(0,1-(brink*.83-delta*.17)/crest)
  const opening=smooth((sin(s*.016+1.7)*side+.63)*.68)
  // Sand migrates around older ridges. Leeward scallops terminate in
  // pointed horns. Keep the saddle used by the animal free of extra folds.
  const bank=(.26+.32*sea)*crest*slip*(.18+.82*opening)
  const horn=r-79-31*sin(s*.022+side*1.91)-21*cos(.014*s+side)
  const shoulder=Math.max(0,1-(Math.sqrt(horn*horn+.93)+.27*horn)/58)
  const folds=19*shoulder*(.42+.58*sea)*(.55+.45*cos(.017*s-side*2.3))
    +3.4*ridge(.063*s-.047*r+1.5*sin(.038*r+side)+side*2)
    +.67*ridge(.131*r+.067*s+cos(.056*s+.018*r))

  // Wind cuts oblique slipfaces into the longer dunes. The short lee side
  // slopes sharply into the next saddle. The wider side catches the sun.
  // Leave the centre, the camel crossing and the bridge approaches intact.
  let tongues=0
  if(r>17&&s>360&&s<1590){
    const w=s*.040+r*.035*side+.91*sin(r*.041+side*1.87)+.58*cos(s*.019+r*.024)
    const rise=.5+.5*sin(w)
    const face=1-Math.sqrt(1.005-rise)
    const dune=(face*.79+.21*rise)*(9+5*sin(r*.046-s*.022))
    // Broken barchans run across the larger folds. A kinked crest casts
    // a long tapering shadow under its forward-pointing horns.
    const arc=(r-55-26*cos(s*.018+side))*.021
    const lip=(s+.31*r*side+14*sin(r*.043)+arc*arc*7+side*24+16)%93-46
    const cap=Math.max(0,1-(Math.sqrt(lip*lip+.18)-.34*lip)/26)
    const ripple=cap*(10+3*cos(s*.038+side))*smooth((133-r)/46)
    const shelf=r-61+26*sin(s*.023+side*1.22)+7*cos(s*.065-r*.041)
    const reach=Math.max(0,1-(Math.sqrt(shelf*shelf+.84)-shelf*.36)/52)
    tongues=(dune+reach*5.2+ripple)*smooth((r-17)/32)*smooth((238-r)/105)
        *smooth((s-360)/200)*smooth((1590-s)/160)
  }
  const longWave=sin(s*.016+x*.007+1.06*sin(.018*x))
  let y=swell*.53+edge*high*.5+bank*smooth(r/48)+folds*smooth((r-20)/54)
    +tongues+sea*11.5*longWave+58*smooth((r-230)/170)
  // Flatten only where the bridge lintels need guaranteed headroom.
  for(const [at] of bridges)y*=1-.78*smooth((84-Math.abs(s-at))/71)*smooth((192-r)/48)
  if(s>1550&&s<2380){
    const r=river(s)
    const bank=Math.abs(x-r.x)-r.width
    const blend=smooth((s-1550)/100)*smooth((2380-s)/100)*(1-smooth((bank-7)/66))
    y+=(.3+Math.max(0,bank)*.033-.56*smooth((7-bank)/7)-y)*blend
  }
  return y*smooth((gateway(x,s)-83)/92)+ramp(x,s)
}
export const stages=[
  [0,'The crossing'],[310,'Valley of kings'],[690,'Sea of sand'],
  [1160,'The colossi'],[1530,'Sunken river'],[2020,'Citadel of reeds'],
  [2480,'The sentinels'],[END-165,'Mouth of the sun']
]
export const objects=[]
function place(type,x,s,scale=1,rot=0){
  const [w,d]={Pharaoh:[5.25,4.47],Sphinx:[5.1,15.5],Pyramid:[75,75],Obelisk:[2.8,2.8]}[type]
  objects.push({type,x,s,scale,rot,halfX:w*scale,halfS:d*scale})
}
// The first view looks across the plateau to a broken line of tombs.
// Individual clusters interrupt a long dune basin before the royal avenue.
for(const [x,s,k] of [
  [-160,307,1.11],[193,408,1.31],[-241,535,.77],
  [-216,1228,1.36],
  [-162,1532,.92],[184,1994,1.26],[252,2185,.74],
  [-202,2415,1.66],[131,2604,.89],[-180,2898,1.14],[167,2957,1.24]
])place('Pyramid',x,s,k)
for(const [x,s,k,angle] of [
  [-52,146,1.94,.39],[49,155,1.93,-.45],[-42,390,1.36,.79],
  [-45,1219,1.65,.7],
  [38,1239,1.65,-.7],[-62,1374,1.22,1.06],[97,1570,1.46,-1.2],
  [68,2121,1.1,-.83],[61,2188,1.1,-.83],[54,2255,1.1,-.83],
  [-49,2562,1.8,.41],[38,2712,1.37,-.7]
])place('Pharaoh',x,s,k,angle)
for(const [x,s,k,angle] of [
  [-48,217,1.56,.61],[49,224,1.53,-.57],[63,562,2.04,-.78],
  [51,1440,2.16,-1.1],[-54,1801,1.7,.73],
  [-66,2033,2.04,.7],[74,2426,1.86,-.34]
])place('Sphinx',x,s,k,angle)
for(const sign of [-1,1]){
  for(const [s,gap,k] of [[2821,32,1.24],[2896,28,1.12],[2951,21,.98]])
    place('Pharaoh',sign*gap,s,k,-sign*1.05)
  place('Sphinx',39*sign,2648,1.47,-sign*.32)
  for(const s of [480,1129,1773,2320,2770])place('Obelisk',sign*25,s,1.19)
}
// A sparse set of architectural footprints. Lintels span the gaps at
// clearance height. Both the overhead map and impacts use these dimensions.
export const temples=[]
function structure(type,x,s,halfX,halfS,top){
  const o={type,x,s,rot:0,scale:1,halfX,halfS,top}
  temples.push(o)
  objects.push(o)
}
export const bridges=[[342,21,29],[1972,25,21],[2620,18,14]]
for(const [s,gap,top] of bridges){
  for(const side of [-1,1]){
    structure('Tower',side*(gap+12),s,12,8,top+(s===342?40:14))
    for(let j=1;j<=5;j++)structure('Pier',side*(gap+12+j*22),s,3.7,4.4,top)
  }
}
for(const [x,s,w,h] of [
  [107,213,44,62],[-107,490,57,51],[-172,551,76,79],[-198,588,56,103],
  [100,1290,47,78],[194,1312,46,65],[118,1358,74,117],[-233,1887,31,29],
  [-237,1933,35,46],[105,2150,25,18],[143,2220,38,34],[201,2256,32,52],
  [-83,2738,37,22],[-120,2780,69,38],
  [-72,2999,32,63],[72,2999,32,63],[-137,3024,40,83],[137,3024,40,83]
])structure('Tower',x,s,w,12,h)
for(const [x,s,n] of [[48,253,5],
  [55,1129,5],[-33,1360,5],[36,1738,4],[41,2075,6],[-29,2387,8],[22,2752,5]]){
  for(let i=0;i<n;i++)structure('Column',x+Math.cos(i*.2)*.6,s+i*12,2,2,16)
}
export const whirlwinds=[
  [-103,218,45,1.04],[110,425,47,1.18],[0,631,75,1.65],
  [-174,755,42,1.12],[88,1052,87,1.22],[-78,1340,53,.88],
  [57,1711,89,1.67],[-151,1780,67,1.15],[-68,1937,74,1.18],
  [-81,2237,48,1.33],[94,2324,76,1.33],[100,2707,48,.95],
  [-146,3051,49,1.22],[207,3074,45,1.03]
]
export function vortex(i,time){
  const [x,s,swing,scale]=whirlwinds[i]
  return {x:x+swing*sin(.245*time+i*2.3),s:s+27*cos(.28*time+i),scale}
}
export function start(s=0){
  return {x:0,s,h:0,vx:0,vs:0,steer:0,speed:0,gear:1,rpm:900,hits:0,strikePoint:null,slip:0,time:0,storm:0,walkTime:0,walks:[0,0,0,0],finished:false}
}
// The gate tangent is the desert's forward axis. Preserve sideslip
// independently from yaw, so drifting across the threshold stays a drift.
export function enterClock(d,state){
  const finite=(v,otherwise=0)=>Number.isFinite(v)?v:otherwise
  d.x=clamp(finite(state.offset),-5.4,5.4)
  d.vx=clamp(finite(state.lateral),-90,90)
  d.vs=clamp(finite(state.along,state.speed),-90,90)
  d.speed=hypot(d.vx,d.vs)
  d.h=finite(state.heading)
  d.steer=clamp(finite(state.steer),-1,1)
  d.slip=clamp(finite(state.slip),0,1)
  d.rpm=clamp(finite(state.rpm,d.rpm),850,8500)
  d.gear=state.gear??d.gear
  d.clock={rpm:d.rpm,gear:d.gear,slip:d.slip}
}

const inTheWay=d=>caravans[0].places.some(p=>Math.abs(d.x-walkerX(d)-p-.35)<4.1)
function advance(d,input,dt,car){
  const {throttle,steer=0,handbrake}=input,reverse=!!input.reverse&&!throttle
  let {brake}=input
  const v=d.speed
  const forward=d.vs*cos(d.h)+d.vx*sin(d.h)
  d.stick=(d.stick||0)+(steer-(d.stick||0))*(1-Math.exp(-dt*(steer?7.5:11)*car.steer))
  // Backing out of trouble is a simple crawl. Everything else is the shared car.
  const crawl=forward<-.05||reverse&&forward<.7
  if(reverse&&!crawl)brake=1
  if(crawl){
    d.steer=d.stick
    d.h-=d.steer*clamp(-forward/6,0,1)*.82*dt
  }
  const fx=sin(d.h),fs=cos(d.h)
  let along=d.vs*fs+d.vx*fx
  let side=d.vx*fs-d.vs*fx
  // A gust breaks rear grip before turning the whole car. Grip returns
  // gradually as the plume thins, so countersteering remains useful.
  const traction=3.12*(1-.72*d.storm)*car.grip
  const channel=river(d.s)
  const wet=channel.width>0&&Math.abs(d.x-channel.x)<channel.width
  if(wet)along*=Math.exp(-dt*.51)
  if(crawl)side*=Math.exp(-dt*traction)
  const slope=height(d.x+fx*.5,d.s+fs*.5)-height(d.x-fx*.5,d.s-fs*.5)
  // Deep loose sand above the last saddle slows the approach. The walker
  // keeps walking while a driver waits, drifts behind it or takes a flank.
  if(d.s>CROSSING-TRIGGER||d.walkTime>0)d.walkTime+=dt
  for(let i=1;i<caravans.length;i++)if(d.walks&&(d.walks[i]>0||Math.abs(d.s-caravans[i].s)<caravans[i].wait))d.walks[i]+=dt
  const climb=smooth((d.s-726)/76)*smooth((903-d.s)/27)
  along*=Math.exp(-dt*climb*.49)
  // Yield progressively inside the animal's personal space. Either
  // flank stays clear and steering out of the envelope releases the brake.
  if(d.s<CROSSING&&d.s>CROSSING-43&&inTheWay(d)&&along>0){
    const approach=Math.sqrt(23*Math.max(0,CROSSING-9-d.s))
    along-=Math.min(Math.max(0,along-approach),dt*22)
  }
  const extra=boost('desert',along,throttle,brake,dt,d.rpm,d.gear)*.72*car.grip-8*slope*clamp(v,0,1)
  if(crawl){
    along=clamp(along+dt*((reverse?-6:throttle?9:0)+extra-along*.054),-9,65)
    if(brake&&!reverse)along=Math.sign(along)*Math.max(0,Math.abs(along)-dt*11)
    else if(!throttle&&!reverse)along=Math.sign(along)*Math.max(0,Math.abs(along)-dt*1.3)
    if(d.body)d.body.r=0
    d.gear=along<-.4?'R':1
    d.rpm=900+Math.min(5200,Math.abs(along)*420)
    d.slip=clamp(Math.abs(side)/8,0,1)
  }else{
    // Water and airborne sand take grip away from all four tyres.
    // The climb and the tunnel are paved.
    const id=vehicle(),b=d.body??=body(),paved=d.s>END-83
    b.u=along;b.v=side
    // With steering help on, the car keeps the course it was last pointed at.
    if(steer||Math.abs(d.stick)>.06||handbrake||d.aim===undefined)d.aim=d.h+b.beta
    // Near the end it points at the mouth, and then straight down the tunnel.
    else if(d.s>END-460&&d.s<END+400&&Math.abs(d.x)<45&&Math.abs(d.h)<.7){
      const goal=clamp(Math.atan2(-d.x,Math.max(45,END-30-d.s)),-.3,.3)
      d.aim+=(goal-d.aim)*(1-Math.exp(-dt*1.6))
    }
    move(b,{throttle:throttle?1:0,brake:brake?1:0,steer:d.stick,hand:handbrake?1:0},dt,{car:spec(id),surface:paved?'tarmac':'sand',
      grip:(paved?1:loose[id]??1)*(wet?.78:1)*(1-.42*d.storm),push:extra,help:assists(),road:{bend:0,yaw:d.h-d.aim}})
    // Ease excess clock-exit velocity into the desert speed range.
    along=b.u>64.2?64.2+(b.u-64.2)*Math.exp(-dt*1.3):b.u
    side=b.v
    d.h+=b.r*dt
    d.steer=clamp(b.wheel/.42+.35*d.stick,-1,1)
    d.gear=b.gear;d.rpm=b.rpm;d.roll=b.roll;d.pitch=b.pitch
    d.slip=clamp(Math.max(b.sliding,.8*b.spin,.8*b.lock,Math.abs(side)/14)+d.storm*clamp(v/52,0,.52),0,1)
    report(b,throttle?1:0,paved?'tarmac':'sand')
  }
  const gx=sin(d.h),gs=cos(d.h)
  d.vx=along*gx+side*gs
  d.vs=along*gs-side*gx
  let exposure=0
  for(let i=0;i<whirlwinds.length;i++){
    const q=vortex(i,d.time),x=q.x-d.x,s=q.s-d.s
    const r=Math.max(1,hypot(x,s)),strength=smooth(1-r/(42*q.scale))
    exposure=Math.max(exposure,strength)
    const gust=1.24+.35*sin(d.time*3.65+i)
    d.vx+=strength*dt*gust*(14*s+4*x)/r
    d.vs+=strength*dt*(4*s-11*x)/r
  }
  d.storm=exposure>d.storm?exposure:exposure+(d.storm-exposure)*Math.exp(-dt*2.35)
  d.x=clamp(d.x+d.vx*dt,-275,275)
  d.s=Math.max(-65,d.s+d.vs*dt)
  // A camel is a post about as long as the car. Stop against it, never through it.
  for(let i=0;i<caravans.length;i++){
    if(Math.abs(d.s-caravans[i].s)>130)continue
    for(let j=0;j<caravans[i].places.length;j++){
      const c=camel(d,i,j),[ax,as]=caravans[i].along
      const rx=d.x-c.x,rs=d.s-c.s,forward=rx*ax+rs*as-.35,aside=rx*as-rs*ax
      const long=1.75+1.1*Math.abs(ax)+2.2*Math.abs(as),wide=.75+2.2*Math.abs(ax)+1.1*Math.abs(as)
      const p=long-Math.abs(forward),q=wide-Math.abs(aside)
      if(p<=0||q<=0)continue
      const end=p<q,sign=Math.sign(end?forward:aside)||1
      const nx=(end?ax:as)*sign,ns=(end?as:-ax)*sign
      d.x+=(end?p:q)*nx;d.s+=(end?p:q)*ns
      const push=Math.min(0,d.vx*nx+d.vs*ns)
      d.vx-=push*nx;d.vs-=push*ns
    }
  }
  for(const o of objects){
    const dx=d.x-o.x,ds=d.s-o.s
    if(Math.abs(ds)>o.halfX+o.halfS+3)continue
    // Orient each footprint with the actual statue. Resolve only the
    // inward velocity so glancing blows can slide along a pyramid.
    const a=cos(o.rot),b=sin(o.rot)
    const x=dx*a+ds*b,y=ds*a-dx*b
    const c=Math.abs(cos(d.h+o.rot)),t=Math.abs(sin(d.h+o.rot))
    const px=o.halfX+1.1*c+2.31*t-Math.abs(x)
    const py=o.halfS+2.31*c+1.1*t-Math.abs(y)
    if(px<=0||py<=0)continue
    // Do not resolve a side strike outside the playable basin.
    const lateral=px<py&&Math.abs(o.x+(x<0?-1:1)*(o.halfX+3))<=275
    const nx=lateral?(x<0?-a:a):(y<0?b:-b)
    const ns=lateral?(x<0?-b:b):(y<0?-a:a)
    const depth=(lateral?px:py)+.01
    d.x+=depth*nx;d.s+=depth*ns
    const hit=Math.min(0,d.vx*nx+d.vs*ns)
    if(hit<-4){
      d.hits++
      const right=-nx*cos(d.h)+ns*sin(d.h),forward=-nx*sin(d.h)-ns*cos(d.h)
      d.strikePoint={deltaV:-hit*1.14,point:[right,.5,-2.16*forward]}
    }
    d.vx-=1.14*hit*nx;d.vs-=1.14*hit*ns
  }
  // Keep missed approaches recoverable. The player can reverse away from
  // the cheek or steer across its face instead of sticking to the boundary.
  if(d.s>END-19){
    if(Math.abs(d.x)>5.45){
      if(d.s<END-17){
        d.s=END-19
        if(d.vs>4){d.hits++;d.strikePoint={deltaV:d.vs*1.24,point:[0,.5,-2]}}
        if(d.vs>0)d.vs*=-.24
      }else{
        d.x=Math.sign(d.x)*5.45
        if(d.vx*d.x>0)d.vx*=-.1
        // The wall turns the car along itself.
        if(d.h*d.x>0){d.h*=Math.exp(-7*dt);if(d.body)d.body.r*=Math.exp(-7*dt)}
      }
    }
    // hold is set while the next world is still loading: drive on.
    if(d.s>=HANDOVER&&!d.hold)d.finished=true
  }
  d.speed=hypot(d.vx,d.vs)
  if(d.clock){
    const weight=1-smooth(d.time/.85)
    d.rpm+=weight*(d.clock.rpm-d.rpm)
    d.slip+=weight*(d.clock.slip-d.slip)
    if(d.time<.36)d.gear=d.clock.gear
    if(!weight)delete d.clock
  }
}
export function step(d,input,delta){
  const car=handling('sand')
  const steps=Math.ceil(delta*100)
  for(let i=0;i<steps&&!d.finished;i++){
    d.time+=delta/steps
    advance(d,input,delta/steps,car)
  }
}
