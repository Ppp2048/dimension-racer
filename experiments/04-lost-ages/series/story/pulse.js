// The Pulse: how alive the driver is, 0 to 100. Fast, clean driving raises it.
// Crashes, crawling and stopping let it fall. At zero the line goes flat.
export const START=58
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export class Pulse{
  constructor(value=START){this.value=value;this.total=0;this.time=0}
  /** speed and limit in m/s: limit is what the next bend allows. */
  step(dt,{speed=0,limit=40,sliding=false,boost=false}={}){
    if(!(dt>0))return this.value
    const flow=speed/Math.max(9,Math.min(limit,44))
    let rate=flow>.8?1.5:flow>.55?.3:-5*(.55-flow)/.55
    if(speed<3)rate=-8
    if(sliding&&speed>11)rate+=7
    if(boost)rate+=9
    // The higher it is, the harder it is to raise.
    if(rate>0)rate*=Math.max(.04,(104-this.value)/64)
    // Left alone, a racing heart settles.
    if(this.value>62&&!boost&&!sliding)rate-=(this.value-62)*.028
    this.value=clamp(this.value+rate*dt,0,100)
    this.total+=this.value*dt;this.time+=dt
    return this.value
  }
  /** A knock. Scrapes cost little, a real hit costs a lot. */
  hit(deltaV){
    const cost=deltaV<1?0:Math.min(32,3+deltaV*2.1)
    this.value=Math.max(0,this.value-cost)
    return cost
  }
  get flat(){return this.value<=0}
  get bpm(){return 46+this.value*1.12}
  get mean(){return this.time?this.total/this.time:this.value}
}
/** How the gap to a rival changes, in metres a second. Below zero you are gaining. Steady driving is enough to win. */
export function gain(speed,limit,boost=false){
  const flow=speed/Math.max(10,Math.min(limit,46))
  return (flow>.6?-.55-1.1*(Math.min(1.1,flow)-.6):flow>.42?-.25:.8)-(boost?2.2:0)
}
/** One heartbeat, drawn as a monitor draws it. x runs 0 to 1. */
export function trace(x){
  const bump=(c,w,h)=>h*Math.exp(-(((x-c)/w)**2))
  return bump(.16,.035,.14)+bump(.285,.011,-.16)+bump(.32,.014,1)+bump(.355,.013,-.34)+bump(.56,.06,.24)
}
