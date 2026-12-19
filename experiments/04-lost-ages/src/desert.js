// Metres, north is positive s (-Z in Three). There is no centreline.
export const END=3000
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function smooth(x){x=clamp(x,0,1);return x*x*(3-2*x)}
const {sin,cos,hypot}=Math
export function height(x,s){
  const u=.045*s+.021*x+1.36*sin(.031*x-.012*s)+.7*cos(.014*x+.026*s)
  const v=.027*s-.045*x+1.3*cos(.032*s)
  const swell=sin(u)*3.1-.77*sin(u*2)+1.92*sin(v)+1.12*cos(.031*s+.026*x)
  const erg=smooth((Math.abs(x)-23)/166)
  const dune=swell*(.61+1.22*erg)+erg*(7+6*sin(.017*x+.008*s))
  // Long crosswind crests steepen in the exposed middle basin. The car
  // samples this same field for each axle and responds to the actual grade.
  const basin=smooth((s-570)/460)*smooth((2380-s)/370)
  const drift=sin(.018*s-.021*x+sin(.033*s+.046*x)*.42)
  const crest=(.58+basin*1.7)*drift+basin*1.38*sin(u*.46+v*.68)
  const edge=45*smooth((Math.abs(x)-265)/140)
  return (dune+crest+.21*sin(u*2.7+v*.4)+edge)*smooth((hypot(x,END-s)-47)/78)
}
export const stages=[
  [0,'The crossing'],[310,'Valley of kings'],[690,'Sea of sand'],
  [1160,'The colossi'],[1530,'Red basin'],[2020,'Fields of gold'],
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
  [187,890,1.45],[239,1102,.85],[-216,1228,1.36],
  [-162,1532,.92],[184,1994,1.26],[252,2185,.74],
  [-202,2415,1.66],[131,2604,.89],[-180,2898,1.14],[167,2957,1.24]
])place('Pyramid',x,s,k)
for(const [x,s,k,angle] of [
  [-44,122,1.17,.48],[48,129,1.17,-.54],[-42,390,1.36,.79],
  [88,720,1.72,-1.21],[-84,1007,2.06,.16],[-45,1219,1.65,.7],
  [38,1239,1.65,-.7],[-62,1374,1.22,1.06],[97,1570,1.46,-1.2],
  [68,2121,1.1,-.83],[61,2188,1.1,-.83],[54,2255,1.1,-.83],
  [-49,2562,1.8,.41],[38,2712,1.37,-.7]
])place('Pharaoh',x,s,k,angle)
for(const [x,s,k,angle] of [
  [-48,217,1.56,.61],[49,224,1.53,-.57],[63,562,2.04,-.78],
  [-62,848,1.86,.92],[51,1440,2.16,-1.1],[-87,1838,1.7,.73],
  [-66,2033,2.04,.7],[74,2426,1.86,-.34]
])place('Sphinx',x,s,k,angle)
for(const sign of [-1,1]){
  for(const [s,gap,k] of [[2821,32,1.24],[2896,28,1.12],[2951,21,.98]])
    place('Pharaoh',sign*gap,s,k,-sign*1.05)
  place('Sphinx',39*sign,2648,1.47,-sign*.32)
  for(const s of [480,1129,1773,2320,2770])place('Obelisk',sign*25,s,1.19)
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
  return {x:0,s,h:0,vx:0,vs:0,steer:0,speed:0,gear:1,rpm:900,hits:0,slip:0,time:0,storm:0,finished:false}
}
function advance(d,input,dt){
  const {throttle,brake,steer=0,handbrake}=input
  const v=d.speed
  const forward=d.vs*cos(d.h)+d.vx*sin(d.h)
  d.steer+=(steer-d.steer)*(1-Math.exp(-dt*7))
  d.h+=d.steer*clamp(v/6,0,1)*(handbrake?1.27:.82)/(1+v*.016)*dt*(forward<-.2?-1:1)
  const fx=sin(d.h),fs=cos(d.h)
  let along=d.vs*fs+d.vx*fx
  let side=d.vx*fs-d.vs*fx
  const traction=handbrake?.62:3.12
  side*=Math.exp(-dt*traction)
  const slope=height(d.x+fx*.5,d.s+fs*.5)-height(d.x-fx*.5,d.s-fs*.5)
  const thrust=brake?(along>1?-19:-6):throttle?11:0
  along=clamp(along+dt*(thrust-8*slope*clamp(v,0,1)-along*(.054+.0017*v)), -9,65)
  if(handbrake)along*=Math.exp(-dt*.46)
  if(!throttle&&!brake)along=Math.sign(along)*Math.max(0,Math.abs(along)-dt*1.3)
  d.vx=along*fx+side*fs
  d.vs=along*fs-side*fx
  d.storm=0
  for(let i=0;i<whirlwinds.length;i++){
    const q=vortex(i,d.time),x=q.x-d.x,s=q.s-d.s
    const r=Math.max(1,hypot(x,s)),strength=smooth(1-r/(42*q.scale))
    d.storm=Math.max(d.storm,strength)
    d.vx+=strength*dt*(14*s+4*x)/r
    d.vs+=strength*dt*(4*s-11*x)/r
  }
  d.x=clamp(d.x+d.vx*dt,-275,275)
  d.s=clamp(d.s+d.vs*dt,-65,END+5)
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
    if(hit<-4)d.hits++
    d.vx-=1.14*hit*nx;d.vs-=1.14*hit*ns
  }
  // Keep missed approaches recoverable. The player can reverse away from
  // the cheek or steer across its face instead of sticking to the boundary.
  if(d.s>END-19){
    if(Math.abs(d.x)>5.45){
      if(d.s<END-17){
        d.s=END-19
        if(d.vs>4)d.hits++
        if(d.vs>0)d.vs*=-.24
      }else{
        d.x=Math.sign(d.x)*5.45
        if(d.vx*d.x>0)d.vx*=-.1
      }
    }
    if(d.s>=END&&Math.abs(d.x)<=5.45){
      d.s=END
      d.finished=true
    }
  }
  d.speed=hypot(d.vx,d.vs)
  d.slip=clamp(Math.abs(side)/10+(handbrake?.42:0),0,1)
  d.gear=along<-.4?'R':Math.min(6,1+Math.floor(d.speed/11))
  d.rpm=900+Math.max(throttle?1650:0,Math.min(7400,7200*d.speed/(11*(Number(d.gear)||1))))
}
export function step(d,input,delta){
  const steps=Math.ceil(delta*100)
  for(let i=0;i<steps&&!d.finished;i++){
    d.time+=delta/steps
    advance(d,input,delta/steps)
  }
}
