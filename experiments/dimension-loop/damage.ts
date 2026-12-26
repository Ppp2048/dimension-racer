// Adapted contact and casing response from Strada. See STRADA-MIT.txt and TOUR-REVIEW.md.
// Wheels use the order of the Jolt mounts: RR, RL, FR, FL.
export type Wear = {body:number[], casing:number[], quiet:number, corner:number}
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
export const rupture=.902
export const serviceTime=15
export class Damage {
 private readonly enabled:()=>boolean
 constructor(enabled:boolean|(()=>boolean)=true){
   this.enabled=typeof enabled==='function'?enabled:()=>enabled
 }
 readonly body=[0,0,0,0]
 readonly casing=[0,0,0,0]
 quiet=0
 corner=-1
 revision=0
 pops=0
 private side=0
 private impulse=0
 private peak=0
 private angle=0
 private locked=false
 private gap=0
 repair(){
   if(!this.enabled())return
   this.body.fill(0);this.casing.fill(0)
   this.corner=-1;this.quiet=0;this.revision++
 }
 save():Wear|undefined{
   if(this.corner<0)return
   return {body:this.body.slice(),casing:this.casing.slice(),quiet:this.quiet,corner:this.corner}
 }
 restore(data?:Wear){
   if(!this.enabled()||!data||![data.body,data.casing].every(a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite))||
      !Number.isInteger(data.corner)||data.corner<0||data.corner>3||!Number.isFinite(data.quiet))return
   for(let i=0;i<4;i++){
     this.body[i]=clamp(data.body[i]);this.casing[i]=clamp(data.casing[i])
   }
   this.quiet=Math.max(0,data.quiet);this.corner=data.corner;this.revision++
 }
 private strike(){
   // contactFrame with no separate normal impulse. Jolt's cushioned rail
   // provides the approach speed and accumulated normal velocity removed.
   const dv=Math.min(58,this.peak,this.impulse+Math.max(0,this.peak*.35))
   const t=clamp((dv-.08)/(19.5-.08)),severity=t*t*(3-2*t)
   const crush=Math.min(.558,Math.max(.002,(dv-.16)*.0212+severity*.093))*(.58+.42*Math.abs(this.angle))
   const i=(this.side<0?1:0)+(this.angle>=0?2:0)
   this.corner=i;this.quiet=0;this.revision++
   this.body[i]=clamp(this.body[i]+crush/.558)
   // A glancing blow loads the exposed rim more than a nose-first hit.
   const strain=clamp((dv-3.7)/4.6)*(1-.28*this.angle*this.angle)
   this.wear(i,strain)
 }
 private wear(i:number,delta:number){
   const prior=this.casing[i]
   this.casing[i]=clamp(prior+delta)
   if(prior<rupture&&this.casing[i]>=rupture){this.pops++;this.revision++}
 }
 tick(dt:number,sign:number,heading:number,room:number,closing:number,removed:number,speed:number,grounded:boolean){
   if(!this.enabled())return
   if(this.corner>=0){
     this.quiet+=dt
     if(this.quiet>=serviceTime)this.repair()
     else if(grounded)for(let i=0;i<4;i++){
       const c=this.casing[i]
       if(c>.43&&c<rupture){
         const strain=(c-.43)/.57
         this.wear(i,dt*Math.abs(speed)*strain*(.0028+.009*strain))
       }
     }
   }
   // Require actual side impulse. Neither braking, drifting in open road
   // nor landing vertically should cost a tyre. Latch through a long scrape.
   this.gap=removed>.025?0:this.gap+dt
   if(sign!==this.side||this.gap>.36||room>Math.max(2.8,closing*.15+1.15)){
     this.peak=this.impulse=0
     this.side=sign
     if(room>1.4||this.gap>.36)this.locked=false
   }
   if(this.locked||!sign||!grounded)return
   if(removed>.025){
     if(closing>this.peak){this.peak=closing;this.angle=-Math.sin(heading)*sign}
     this.impulse+=removed
   }
   if(room<.8&&this.peak>4.8&&this.impulse>3){
     this.strike();this.locked=true
   }
 }
}

const reports=new WeakMap<object,Damage>()
type Road={road:{id:string}}
export function condition(driver:{course:{start:Road},lane?:Road}){
 let value=reports.get(driver)
 if(!value){
   // The guard retains this object for the whole drive. The Sphinx passage
   // changes lanes into the forest without creating another driver.
   // Paper's glitched-reality/plate-0 is a drawing, not an energy road.
   const start=driver.course.start.road.id
   value=new Damage(start.startsWith('lost-ages/')
     ? ()=>!(driver.lane?.road.id??start).startsWith('lost-ages/')
     : !start.startsWith('glitched-reality/road-'))
   reports.set(driver,value)
 }
 return value
}
