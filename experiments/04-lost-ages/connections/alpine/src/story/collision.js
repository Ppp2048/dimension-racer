import {lay,overlap} from '../../series/story/solid.js'

// The hit, worked out instead of drawn. Two bodies with mass, four tyres each on
// a wet road, and bodywork that pushes, scrapes and gives. Timings were set
// against dashcam and training footage of the same manoeuvre: the nose stays
// pressed in for about half a second, the struck car is broadside after about
// one, and then it keeps turning because locked tyres cannot stop a spin.
//
// d runs down the road and l to its right, in metres. Yaw turns the nose right.
const G=9.81,H=.002
/** How fast Vijay comes in sideways, in metres a second. A nudge is 3; this is meant to end it. */
export const SLAM=7.5
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const wheels=[[-.8,1.32,1],[.8,1.32,1],[-.8,-1.3,0],[.8,-1.3,0]] // right, forward, steered

export class Body{
  constructor(o){Object.assign(this,{d:0,l:0,yaw:0,vd:0,vl:0,w:0,steer:0,lock:0,drive:0,grip:.62,mass:1450,
    roll:0,rollRate:0,pitch:0,pitchRate:0,lift:0,liftRate:0},o);this.turn=this.mass*1.62}
  get speed(){return Math.hypot(this.vd,this.vl)}
  /** Speed along and across the car itself. */
  get ahead(){return this.vd*Math.cos(this.yaw)+this.vl*Math.sin(this.yaw)}
  get across(){return this.vl*Math.cos(this.yaw)-this.vd*Math.sin(this.yaw)}
  /** A push at a point on the road, as momentum. */
  shove(at,l,d){
    this.vl+=l/this.mass;this.vd+=d/this.mass
    this.w+=(l*(at.d-this.d)-d*(at.l-this.l))/this.turn
  }
  step(h){
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw);let fl=0,fd=0,turn=0,sway=0,surge=0
    for(const [x,f,front] of wheels){
      const ol=x*c+f*s,od=f*c-x*s,vl=this.vl+this.w*od,vd=this.vd-this.w*ol
      const a=this.yaw+(front?this.steer:0),wc=Math.cos(a),ws=Math.sin(a)
      const u=vd*wc+vl*ws,v=vl*wc-vd*ws,size=Math.hypot(u,v)
      // Load moves to the outside wheels and to the nose as the body leans.
      const load=this.mass*G*.25*(1+clamp(-this.roll*Math.sign(x)*4,-.45,.45)+clamp(-this.pitch*Math.sign(f)*4,-.3,.3)),most=this.grip*load
      // A rolling tyre only resists sideways. A locked one only resists.
      const side=-most*Math.tanh(9*Math.atan2(v,Math.abs(u)+.4)),k=this.lock
      let along=(1-k)*(front?0:this.drive*this.mass*.5)-k*most*u/(size+.5),lateral=(1-k)*side-k*most*v/(size+.5)
      const total=Math.hypot(along,lateral);if(total>most){along*=most/total;lateral*=most/total}
      const l=lateral*wc+along*ws,d=along*wc-lateral*ws
      fl+=l;fd+=d;turn+=l*od-d*ol
    }
    turn+=this.assist||0
    this.vl+=fl/this.mass*h;this.vd+=fd/this.mass*h;this.w+=turn/this.turn*h
    this.l+=this.vl*h;this.d+=this.vd*h;this.yaw+=this.w*h
    // The body leans away from its tyres and dips on its springs.
    sway=(fl*c-fd*s)/this.mass;surge=(fd*c+fl*s)/this.mass
    this.rollRate+=((sway*.0125-this.roll)*150-this.rollRate*9)*h;this.roll+=this.rollRate*h
    this.pitchRate+=((surge*.0062-this.pitch)*190-this.pitchRate*11)*h;this.pitch+=this.pitchRate*h
    this.liftRate+=(-this.lift*230-this.liftRate*13)*h;this.lift+=this.liftRate*h
  }
}

/** Bodywork against bodywork. Returns the push in this step, or null when they are clear. */
export function touch(a,b){
  const A=lay(a.shape,a),B=lay(b.shape,b),over=overlap(A,B)
  if(!over)return null
  const n=Math.hypot(over.l,over.d)||1,nl=over.l/n,nd=over.d/n
  // The middle of the overlap: corners of each inside the other.
  const inside=(p,poly)=>{let s=0;for(let i=0;i<poly.length;i++){const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],k=(u-x)*(p[1]-y)-(v-y)*(p[0]-x);if(Math.abs(k)<1e-9)continue;if(!s)s=Math.sign(k);else if(Math.sign(k)!==s)return false}return true}
  const pts=[...A.filter(p=>inside(p,B)),...B.filter(p=>inside(p,A))]
  if(!pts.length)pts.push([(a.l+b.l)/2,(a.d+b.d)/2])
  const at={l:pts.reduce((q,p)=>q+p[0],0)/pts.length,d:pts.reduce((q,p)=>q+p[1],0)/pts.length}
  const vel=o=>[o.vl+o.w*(at.d-o.d),o.vd-o.w*(at.l-o.l)],[al,ad]=vel(a),[bl,bd]=vel(b)
  const rl=bl-al,rd=bd-ad,close=rl*nl+rd*nd
  const arm=(o,l,d)=>l*(at.d-o.d)-d*(at.l-o.l),give=(l,d)=>1/a.mass+1/b.mass+arm(a,l,d)**2/a.turn+arm(b,l,d)**2/b.turn
  let push=0
  if(close<0){
    push=-close*1.06/give(nl,nd)
    const tl=-nd,td=nl,slip=rl*tl+rd*td,rub=clamp(-slip/give(tl,td),-push*.34,push*.34)
    const jl=nl*push+tl*rub,jd=nd*push+td*rub
    b.shove(at,jl,jd);a.shove(at,-jl,-jd)
  }
  // Panels give a couple of centimetres; past that the cars move.
  const part=Math.max(0,over.depth-.02),share=a.mass/(a.mass+b.mass)
  b.l+=nl*part*share;b.d+=nd*part*share;a.l-=nl*part*(1-share);a.d-=nd*part*(1-share)
  return {push,at,l:nl,d:nd,depth:over.depth}
}

/** A simpler outline that still touches in the same places. */
export const plain=(shape,n=18)=>[...new Set(Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI,x=Math.cos(a),y=Math.sin(a);return shape.reduce((m,p)=>p[0]*x+p[1]*y>m[0]*x+m[1]*y?p:m)}))]

/** The whole hit: `you` struck by `them`, coming from `side` (+1 is your right). */
export class Hit{
  constructor(you,them,side,assist=0){Object.assign(this,{you,them,side,assist,t:0,lag:0,first:null,force:0,pressed:0,total:0})}
  step(dt,onTouch){
    this.lag+=dt
    while(this.lag>=H){this.lag-=H;this.one(onTouch)}
  }
  one(onTouch){
    const {you,them,side}=this,since=this.first==null?-1:this.t-this.first
    // Them: turn in and lean on it, then straighten up and back out of it.
    const aim=since<.5?-side*.2:0
    them.steer=clamp((aim-them.yaw)*1.7-them.w*.25,-.35,.35)
    them.lock=since>.5?1:0;them.drive=since<.5?clamp((you.ahead+1.5-them.vd)*2,0,4):0
    // Job done: hard on the brakes and back to their own side, clear of the tail that is coming round.
    if(since>.36){them.vd-=8*H*clamp((since-.36)/.12,0,1);them.vl+=(side*1.9-them.vl)*(1-Math.exp(-H*5))*(them.l*side<2.1?1:0)}
    if(since<0)them.vl+=(-side*SLAM-them.vl)*(1-Math.exp(-H*9))
    // You: a jab of opposite lock, a beat too late, then both feet on the brake.
    you.steer=since<.16?0:since<.5?-side*.22*Math.min(1,(since-.16)/.12):you.steer*(1-H*2)
    you.lock=clamp((since-.5)/.12,0,1)
    you.assist=since>.05&&since<1.3?this.assist*side*you.mass:0
    // The road falls to its middle; a spinning car wanders there.
    if(since>.5)you.vl+=(-you.l*1.6-you.vl*1.1)*H
    you.step(H);them.step(H);this.t+=H
    const c=Math.hypot(you.d-them.d,you.l-them.l)<5.6?touch(you,them):null
    this.force*=1-H*14
    if(c?.push){
      if(this.first==null){
        this.first=this.t
        // Struck low and from the side: the tail hops and the body rolls over the blow.
        you.rollRate-=side*1.15;you.pitchRate-=.5;you.liftRate+=.7;them.pitchRate-=.75;them.rollRate+=side*.7;them.liftRate+=.3
      }
      this.pressed+=H;this.total+=c.push;this.force+=c.push/you.mass
      onTouch?.(c)
    }
  }
  clone(){
    const copy=b=>Object.assign(new Body({mass:b.mass}),b)
    return Object.assign(new Hit(copy(this.you),copy(this.them),this.side,this.assist),{t:this.t,lag:0,first:this.first,force:this.force,pressed:this.pressed,total:this.total})
  }
}

/** Where a spin that starts now brings the nose round to `turn` (radians), and the small help it needs to do it in `reach` metres. */
export function plan(hit,turn,reach){
  const from=hit.you.d,run=assist=>{
    const h=hit.clone();h.assist=assist
    while(h.t-hit.t<4.5&&h.you.d-from<reach&&h.you.speed>4)h.one()
    return h
  }
  let low=-4,high=9,best
  for(let i=0;i<11;i++){const mid=(low+high)/2;best=run(mid);if(best.you.yaw*hit.side<turn)low=mid;else high=mid}
  return {assist:(low+high)/2,d:best.you.d,l:best.you.l,yaw:best.you.yaw,speed:best.you.speed,time:best.t-hit.t}
}
