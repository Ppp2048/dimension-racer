import {spec} from './cars.js'
import {pref} from './prefs.js'

/*
  One car body on two axles, in SI units per kg. Right is positive.
  Weight moves between the axles under braking and power and off the inside
  wheels in a corner. Each axle has one friction budget to spend on turning,
  driving and braking together. Past its slip peak a tyre gives less, which is
  what makes a slide start suddenly and a caught slide snap back.
*/
const G=9.81,{abs,atan,atan2,cos,exp,hypot,max,min,sign,sin,sqrt,tan,PI}=Math
const clamp=(x,a,b)=>x<a?a:x>b?b:x
const ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
const damp=(a,b,k,t)=>a+(b-a)*(1-exp(-k*t))
// Grip against slip, both as shares of their peak.
export function curve(x,fall){return x<1?x*(1.5-.5*x*x):fall+(1-fall)/(1+1.6*(x-1)**2)}
export const surfaces={
  // grip on this ground, share left when sliding (0 keeps the tyre's own),
  // how much further the tyre must slip to peak, rolling drag (m/s²)
  celestial:[1.22,0,1,.14],glitch:[1.22,0,1.1,.16],sand:[.80,.98,2.3,.95],tarmac:[1,0,1,.13]
}
export const assists=()=>({abs:pref('abs'),traction:pref('traction'),stability:pref('stability'),drift:pref('drift'),steering:pref('steering'),braking:pref('braking')})
export const body=()=>({u:0,v:0,r:0,ax:0,ay:0,kf:0,kr:0,gear:1,rpm:900,shift:0,pull:0,roll:0,pitch:0,rollRate:0,pitchRate:0,
  front:0,rear:0,spin:0,lock:0,beta:0,wheel:0,sliding:0,cut:0,load:.5})
/** Full-throttle force per kg at a wheel speed, in a gear. */
export function thrust(car,gear,wheel,open=1){
  const top=car.top[gear-1]/3.6,floor=top*.42
  const x=clamp(max(wheel,floor)/top,0,1.03),rpm=x*car.redline
  const fill=.70+.30*ease(.12,.56,x)
  const watts=min(car.power*1000,car.torque*fill*rpm*2*PI/60)*(1-ease(.985,1.03,x))
  return open*watts*.90/car.mass/max(wheel,floor)
}
function gearbox(b,car,throttle,wheel,dt){
  b.shift=max(0,b.shift-dt)
  b.gear=clamp(Number(b.gear)||1,1,car.top.length)
  const speed=max(0,wheel)*3.6
  if(!b.shift&&b.spin<.5&&b.sliding<.5){
    if(b.gear<car.top.length&&speed>car.top[b.gear-1]*(.70+.28*throttle)){b.gear++;b.shift=car.shift;b.down=0}
    else if(b.gear>1&&speed<car.top[b.gear-2]*(.50+.26*throttle)){b.gear--;b.shift=car.shift*.8;b.down=1}
  }
  const coupled=speed/car.top[b.gear-1]*car.redline
  const clutch=950+throttle*(car.redline*.42)*(1-ease(.2,.9,coupled/(car.redline*.45)))
  b.rpm=damp(b.rpm,clamp(max(coupled,clutch)+(b.down&&b.shift?500:0),850,car.redline*1.01),b.shift?22:18,dt)
}
/**
  Move the body by dt seconds.
  env: car, surface, help (assists), road: {bend, yaw} for steering help,
  ahead: [metres, bend] pairs for assisted braking,
  push: extra forward force per kg, grip: extra share of grip.
*/
export function advance(b,{throttle=0,brake=0,steer=0,hand=0},dt,env){
  const {car,help}=env,[ground,loose,stretch,roll]=surfaces[env.surface]||surfaces.tarmac
  const u=b.u,v=b.v,r=b.r,L=car.wb,lf=L*(1-car.front),lr=L*car.front,fast=abs(u)
  const fall=loose||car.fall,edge=car.edge*PI/180*stretch
  const down=car.down*G/car.mass*(u/69.44)**2,gz=G+down
  // Weight on each axle, per kg of car.
  const shiftX=b.ax*car.cg/L,Wf=clamp(car.front*gz-shiftX,.10*gz,.90*gz),Wr=gz-Wf
  b.load=Wf/gz
  // Tyres lose efficiency as load rises, so the heavier axle and the car
  // with more roll have less grip than their weight suggests.
  const lean=min(.95,abs(b.ay)*car.cg*2/(car.track*gz)),grip=car.mu*ground*(env.grip??1)
  const muF=grip*(1.03-.13*(Wf/gz-.5)*2-.075*lean),muR=grip*(1.03-.13*(Wr/gz-.5)*2-.075*lean)
  const capF=muF*Wf,capR=muR*Wr
  b.beta=fast>1.5?atan2(v,fast):0
  const heel=atan2(v-lr*r,max(3.2,fast)),toe=atan2(v+lf*r,max(3.2,fast))
  const slide=ease(1.25,2.4,abs(heel)/edge)
  // A slide the driver asked for is left alone by the electronics.
  // The handbrake starts one. Throttle and steering keep it going. With
  // steering help off, a tail pushed out with the throttle counts as well.
  const held=help.drift&&abs(b.beta)>.12&&throttle>.3&&steer*b.beta<-.02&&((b.wanted||0)>.35||!help.steering&&slide>.5)
  b.wanted=damp(b.wanted||0,hand||held?1:0,hand?30:2.6,dt)
  // Front wheels. Full lock is only useful at low speed.
  const reach=min(.60,edge*1.22+L*grip*G/max(3.5,fast)**2)
  // Steering help asks for a share of the grip that is left, not full lock.
  const asked=max(b.wanted,slide),guide=env.road&&help.steering?(1-asked)*(loose?.35:1):0
  const bendG=env.road?abs(env.road.bend)*u*u:0,left=max(.34*grip*G,.92*grip*gz-bendG)
  const gentle=min(reach,L*min(left,.62*grip*G)/max(3.5,fast)**2*(1+(u/48)**2*.35)+.10*exp(-fast/9))
  let delta=steer*(reach+(gentle-reach)*guide)
  // Caster turns the wheels towards where the car is going.
  delta+=(help.drift?.92:.55)*sign(heel)*max(0,abs(heel)-edge*1.1)
  if(env.road&&help.steering){
    const calm=1-.72*max(b.wanted,slide),course=clamp(env.road.yaw+b.beta,-.5,.5)
    delta+=calm*clamp(L*env.road.bend*1.02+(1-.45*abs(steer))*(-.85*course)+.11*clamp(env.road.bend*u-r,-.6,.6)*ease(12,40,fast),-reach,reach)
  }
  // Hold the front tyres at their peak rather than past it.
  if(guide)delta+=guide*(clamp(delta,toe-edge*.96,toe+edge*.96)-delta)
  delta=clamp(delta,-.66,.66)
  b.wheel=damp(b.wheel,delta,24,dt);delta=b.wheel
  const af=(delta-toe),ar=-heel
  // Engine and gearbox.
  gearbox(b,car,throttle,u+(car.awd?.5*(b.kf+b.kr):b.kr),dt)
  const open=b.shift?0:throttle*(1-brake)*(hand?0:1)
  b.pull=damp(b.pull,open,open>b.pull?1/max(.02,car.lag):30,dt)
  let drive=thrust(car,b.gear,max(0,u+(car.awd?.5*(b.kf+b.kr):b.kr)),b.pull)
  // Stability control also eases the power off when the front runs wide.
  b.cut=0
  if(help.stability&&b.wanted<.5&&fast>9){
    const want=abs(env.road&&help.steering?env.road.bend*u*u*.98+steer*3.2:steer*reach*u*u/L)
    const spare=(capF+capR)*(env.road&&help.steering?.84:.94)
    if(env.road&&want>spare)b.cut=clamp((want-spare)/(spare*.12),0,1)
    b.cut=max(b.cut,ease(.09,.24,abs(b.beta)-.02))
    drive*=1-.94*b.cut
  }
  // Assisted braking slows the car before a bend that is too tight for it.
  let early=0
  if(help.braking&&env.road?.ahead&&b.wanted<.5&&!hand){
    const hold=.80*(capF+capR)
    for(const [far,bend] of env.road.ahead)early=max(early,u-sqrt(hold/max(1e-5,abs(bend))+2*6.5*far))
    early=clamp(early/2.2,0,1)
    drive*=1-early
  }
  const wide=env.road?max(b.cut*3.6,early*7.5):0
  // Engine braking through the driven wheels.
  const idle=(1-throttle)*(.35+1.1*b.rpm/car.redline)*ease(1,8,u)
  const LONG=1.13 // tyres pull and brake a little harder than they corner
  const room=(cap,a)=>LONG*cap*sqrt(max(.04,1-min(.96,(a/edge)**2)))
  function axle(k,cap,a,force,stop,limitSpin,limitStop){
    let wanted=force-stop
    if(limitSpin&&wanted>0)wanted=min(wanted,room(cap,a)*.985)
    if(limitStop&&wanted<0)wanted=max(wanted,-room(cap,a*.8)*.985)
    // Wheel speed relative to the road. Implicit, so it never rings.
    const ref=max(4.5,fast)*.105*sqrt(stretch),y=tan(clamp(a,-1.2,1.2))/tan(edge)
    let x=k/ref,rho=hypot(x,y)
    const stiff=LONG*cap*(rho>1e-4?curve(rho,fall)/rho:1.5)/ref,mass=.055
    k=(k+dt*wanted/mass)/(1+dt*stiff/mass)
    k=clamp(k,-max(0,u),60)
    if(u<.4&&wanted<=0)k=0
    x=k/ref;rho=hypot(x,y)
    const f=cap*(rho>1e-4?curve(rho,fall)/rho:1.5)
    return [k,clamp(LONG*x*f,-LONG*cap,LONG*cap),clamp(y*f,-cap,cap),rho]
  }
  const pedal=brake*1.30*grip*G,bias=clamp(Wf/gz+.05,.4,.86)
  const drifting=b.wanted>.3
  let fxF,fyF,rf,fxR,fyR,rr
  ;[b.kf,fxF,fyF,rf]=axle(b.kf,capF,af,drive*car.awd-idle*car.awd,pedal*bias+wide*.6,help.traction,help.abs||wide>0)
  // The handbrake locks the rear wheels whatever the electronics want.
  ;[b.kr,fxR,fyR,rr]=axle(b.kr,capR,ar,drive*(1-car.awd)-idle*(1-car.awd),pedal*(1-bias)+wide*.4+hand*1.5*grip*G,help.traction&&!drifting,(help.abs||wide>0)&&!hand)
  const c=cos(delta),s=sin(delta)
  const air=.6125*car.cda*u*abs(u)/car.mass+roll*sign(u)*ease(0,.6,fast)*(1+.02*fast*(loose?1.6:.3))
  let fx=fxF*c-fyF*s+fxR-air+(env.push||0),fy=fyF*c+fxF*s+fyR
  const inertia=.98*lf*lr+.06
  let turn=(lf*(fyF*c+fxF*s)-lr*fyR)/inertia
  const live=ease(1,7,fast)
  // Stability control brakes single wheels to stop the tail coming round.
  if(help.stability&&b.wanted<.6){
    const limit=.97*(capF+capR)/max(6,fast),goal=clamp(u*delta/(L*(1+(u/42)**2*.5)),-limit,limit)
    const over=max(ease(.03,.12,abs(b.beta)),ease(1,1.25,abs(r)/max(.05,abs(goal))))
    turn+=live*(1-b.wanted)*clamp((goal-r)*5.5*over,-5,5)
  }
  // Drift help: hold the angle the stick asks for, and unwind it on release.
  if(help.drift&&(drifting||slide>.2)&&fast>6){
    const angle=-steer*(.20+.38*min(1,throttle+hand)),k=1.9
    const goal=clamp(fy/max(6,u)+k*(b.beta-angle),-1.7,1.7)
    turn+=live*clamp((goal-r)*(5+3*slide),-8,8)*max(b.wanted,.6*slide)
  }
  // Without help the car can turn right round. This only stops it tumbling.
  turn-=ease(1.9,3.2,abs(r))*r*6
  b.ax=damp(b.ax,fx,14,dt);b.ay=damp(b.ay,fy,14,dt)
  const spinStep=r+turn*dt,ang=.5*(r+spinStep)*dt,ca=cos(ang),sa=sin(ang)
  const ahead=u+fx*dt,across=v+fy*dt
  b.u=ahead*ca+across*sa;b.v=across*ca-ahead*sa;b.r=spinStep
  // Rolling at walking pace follows the front wheels.
  const slow=1-ease(1.5,5.5,fast)
  if(slow){const want=b.u*tan(delta)/L,k=slow*(1-exp(-dt*16));b.r+=(want-b.r)*k;b.v+=(want*lr-b.v)*k}
  if(u>=0&&b.u<0)b.u=0
  // Pads hold a car that has all but stopped.
  if((brake>.05||hand)&&open<.05&&abs(b.u)<.6){const hold=4*max(brake,hand?1:0)*dt;b.u=abs(b.u)<hold?0:b.u-hold*sign(b.u)}
  // Springs carry the weight: the nose dips, the body leans out.
  const hz=2*PI*(1.5+.7*ease(.55,.40,car.cg)),soft=1.1*hz
  const lp=clamp(b.ax*car.cg*.0062*(1.7/(hz/6.28)),-.06,.06),lr2=clamp(-b.ay*car.cg*.0105*(1.7/(hz/6.28)),-.10,.10)
  b.pitchRate+=dt*(hz*hz*(lp-b.pitch)-soft*b.pitchRate);b.pitch+=dt*b.pitchRate
  b.rollRate+=dt*(hz*hz*(lr2-b.roll)-soft*b.rollRate);b.roll+=dt*b.rollRate
  b.front=rf;b.rear=rr
  b.spin=damp(b.spin,ease(.5,6,max(b.kr,b.kf)),18,dt)
  b.lock=damp(b.lock,brake>.05||hand?ease(.25,.8,-min(b.kr,b.kf)/max(3,fast)):0,18,dt)
  b.sliding=damp(b.sliding,ease(1.05,2.6,max(rr*(fast>4),rf*.8*(fast>4))),14,dt)
  return b
}
/** Shared with the sound, which runs outside the physics. */
export const feel={sliding:0,spin:0,lock:0,speed:0,shift:0,throttle:0,loose:0,when:0}
/** How the body sits on its springs, for the rig that draws the car. */
export const stance={pitch:0,roll:0,when:-1e9}
export function report(b,throttle,surface){
  stance.pitch=b.pitch;stance.roll=b.roll;stance.when=globalThis.performance?.now?.()??0
  Object.assign(feel,{sliding:b.sliding,spin:b.spin,lock:b.lock,speed:hypot(b.u,b.v),shift:b.shift,throttle,loose:surface==='sand'?1:0,when:globalThis.performance?.now?.()??0})
}
export {spec}
