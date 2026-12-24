// Effective gameplay parameters in kg, kW, dimensionless tyre coefficient,
// rpm, steering gain, brake limit (m/s²), CdA (m²), CG height, wheelbase,
// track (m), front static load fraction, ride frequency (Hz), driven front share.
const setup={
  nocturne:[1510,341,1.14,7100,1.05,12,.71,.49,2.56,1.665,.51,1.85,0],
  fastback:[1630,254,.97,6000,.92,9,.91,.59,2.744,1.5,.56,1.38,0],
  carbon:[1480,955,1.34,8500,1.08,15,.81,.42,2.70,1.684,.44,2.45,0],
  zonda:[1190,552,1.32,8000,1.04,14.2,.72,.45,2.785,1.63,.43,2.12,0],
  aventador:[1700,515,1.22,8500,.97,13,.73,.44,2.7,1.71,.43,2.08,.31],
  amg:[1330,404,1.49,7600,1.12,15,.93,.38,2.63,1.69,.49,2.84,0],
  hybrid:[2080,395,1.02,6100,.88,10,1.16,.76,2.95,1.84,.50,1.44,.49],
  daytona:[1580,618,1.32,9500,1.06,14,.71,.41,2.65,1.69,.44,2.32,0],
}
export const ids=Object.keys(setup)
export function profile(id){
  const [mass,power,grip,redline,steer,brake,drag,height,wheelbase,track,front,hz,awd]=Object.hasOwn(setup,id)?setup[id]:setup.nocturne
  return {mass,power,grip,redline,steer,brake,drag,height,wheelbase,track,front,hz,awd}
}
export const surfaces={alpine:[1,.014],celestial:[.94,.012],glitch:[.89,.017],paper:[.86,.019],sand:[.59,.077],wilds:[.74,.041]}
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const approach=(x,to,k,t)=>x+(to-x)*-Math.expm1(-k*t)
const g=9.81
export function tune(id,surface){
  const p=profile(id)
  const [mu,resistance]=Object.hasOwn(surfaces,surface)?surfaces[surface]:surfaces.alpine
  const loose=surface==='sand'||surface==='wilds'
  // Loose ground penalizes the smooth racing belt, with a smaller
  // penalty for shallow track grooves. Values are handling estimates.
  const tyre=!loose?1:id==='hybrid'?1.34:id==='amg'?(surface==='sand'?.63:.72):
    ['zonda','carbon','daytona'].includes(id)?.84:1
  return {thrust:clamp((p.power/p.mass/.275)**.42,.76,1.4),
    brake:p.brake/12,grip:p.grip*mu*tyre/1.16,steer:p.steer,
    drag:p.drag/.76*1520/p.mass,rolling:resistance/tyre}
}
export function dynamics(id,surface='alpine'){
  const p=profile(id),coeff=tune(id,surface)
  const state={x:0,z:0,yaw:0,rate:0,speed:0,lateral:0,steer:0,gear:1,rpm:900,
    slip:0,roll:0,pitch:0,damage:0,travel:0,ax:0,ay:0,loads:[0,0,0,0],compression:[0,0,0,0]}
  const s=state
  let rollRate=0,pitchRate=0,shift=0
  const radius=p.wheelbase,lf=radius*(1-p.front),lr=radius*p.front
  const gears=[0,21,34,48,63,78,96]
  const mu=coeff.grip*1.16
  const spring=(2*Math.PI*p.hz)**2
  function advance(dt,input){
    const gas=clamp(input.throttle||0,0,1),brake=clamp(input.brake||0,0,1),slide=!!input.handbrake
    const u=s.speed
    s.steer=approach(s.steer,clamp(input.steer||0,-1,1),9*p.steer,dt)
    const delta=s.steer*.57*p.steer/(1+u*.094)
    shift=Math.max(0,shift-dt)
    if(!shift){
      if(s.gear<6&&u>gears[s.gear]*.977){s.gear++;shift=.115}
      else if(s.gear>1&&u<gears[s.gear-1]*.76){s.gear--;shift=.088}
    }
    const throttle=(shift||brake||slide)?0:gas
    const drive=throttle*Math.min(16,p.power*865/p.mass/Math.max(1,u))*(1-.55*s.damage)
    const staticF=p.front*g,staticR=g-staticF
    const front=clamp(staticF-s.ax*p.height/radius,.09*g,.91*g)
    const rear=g-front
    const roll=clamp(s.ay*p.height/(g*p.track),-.46,.46)
    for(let i=0;i<4;i++){
      const load=(i<2?front:rear)*(.5+(i%2?-roll:roll))
      s.loads[i]=load*p.mass
      s.compression[i]=clamp((load-(i<2?staticF:staticR)*.5)*4/spring,-.12,.12)
    }
    // Axle forces per kg. A load-sensitive friction circle leaves less
    // cornering authority under heavy braking or power oversteer.
    const grip=mu*(1-.26*roll*roll)
    const frontMax=front*grip,rearMax=rear*grip
    const fx=clamp(drive*p.awd-brake*p.brake*.63,-frontMax,frontMax)
    const rx=clamp(drive*(1-p.awd)-brake*p.brake*.37-(slide?6:0),-rearMax,rearMax)
    const frontSlip=delta-Math.atan2(s.lateral+lf*s.rate,Math.max(u,4))
    const rearSlip=-Math.atan2(s.lateral-lr*s.rate,Math.max(u,4))
    const fy=Math.tanh(frontSlip*11)*Math.sqrt(Math.max(0,frontMax**2-fx**2))*Math.min(1,u/2)
    const ry=Math.tanh(rearSlip*13)*Math.sqrt(Math.max(0,rearMax**2-rx**2))*(slide?.29:1)
    const resistance=.605*p.drag*u*u/p.mass+g*coeff.rolling
    const ax=fx+rx-resistance-fy*Math.sin(delta)
    const ay=fy*Math.cos(delta)+ry
    s.ax=approach(s.ax,Math.max(-u/dt,ax),13,dt)
    s.ay=approach(s.ay,ay,13,dt)
    // Progressive yaw assist lets the rear recover after a slide.
    const desired=u*Math.tan(delta)/radius
    const stabilizer=slide?.45:2.1+Math.min(6,Math.abs(rearSlip)*18)
    const torque=(lf*fy*Math.cos(delta)-lr*ry)/(.24*radius*radius)
    s.rate+=dt*(torque+stabilizer*(clamp(desired,-.86,.86)-s.rate))
    s.rate=clamp(s.rate,-1.25,1.25)*Math.min(1,u/1.1)
    s.speed=clamp(u+dt*(ax+s.rate*s.lateral),0,96)
    s.lateral=(s.lateral+dt*(ay-s.rate*u))*Math.exp(-dt*(u<2?12:slide?.65:2.8))
    s.slip=approach(s.slip,Math.min(1,Math.abs(rearSlip)*3+Math.max(0,drive-fx-rx)*.028,Math.hypot(u,s.lateral)/3),10,dt)
    s.yaw+=dt*s.rate
    const c=Math.cos(s.yaw),b=Math.sin(s.yaw)
    s.x+=dt*(b*s.speed+c*s.lateral)
    s.z+=dt*(c*s.speed-b*s.lateral)
    s.travel+=dt*s.speed
    const damping=1.48*Math.sqrt(spring)
    rollRate+=dt*(spring*(-s.ay*p.height/(p.track**2*spring*.25)-s.roll)-damping*rollRate)
    pitchRate+=dt*(spring*(s.ax*p.height/(radius**2*spring*.25)-s.pitch)-damping*pitchRate)
    s.pitch=clamp(s.pitch+dt*pitchRate,-.14,.14)
    s.roll=clamp(s.roll+dt*rollRate,-.25,.25)
    s.rpm=approach(s.rpm,Math.min(p.redline,Math.max(900+throttle*1450,p.redline*u/gears[s.gear])),16,dt)
  }
  function impact(nx,nz){
    const n=Math.hypot(nx,nz)
    if(!n)return 0
    const c=Math.cos(s.yaw),b=Math.sin(s.yaw)
    const lat=(nx*c-nz*b)/n,fwd=(nx*b+nz*c)/n
    const normal=lat*s.lateral+fwd*s.speed
    if(normal>=0)return 0
    const impulse=-1.13*normal
    s.lateral+=lat*impulse
    // Dissipate backwards rebound on forward-only route segments.
    s.speed=Math.max(0,s.speed+fwd*impulse)
    s.damage=clamp(s.damage+Math.max(0,normal*normal-16)/950,0,1)
    return p.mass*impulse
  }
  return {state,impact,step(dt,input={}){
    const count=Math.ceil(Math.min(dt,.25)*120)
    for(let i=0;i<count;i++)advance(Math.min(dt,.25)/count,input)
    return state
  }}
}
