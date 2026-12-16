import {Run} from '../../presentation-prototype/session'
import {Drive} from '../../jolt-vehicle-integration/drive'
import {create} from '../../jolt-vehicle-integration/jolt'
import {dt,reach, type Input} from '../../jolt-vehicle-integration/vehicle'
import {nearest,short,v} from '../../jolt-vehicle-integration/track'
import {fixture,request} from '../physics/fixtures'
import {Candidate} from '../physics/tuned'

export const sections={
  loop:'Living Wilds circuit',fork:'Junction shortcut',flat:'Acceleration & braking',
  pulse:'Steering pulse',dry:'Sweeping bend',wet:'Wet corner',bank:'Banked turn',
  esses:'S-bends',hairpin:'Tight hairpin',up:'Uphill · 6%',down:'Downhill · 6%',wall:'Barrier recovery'
}
export type Section=keyof typeof sections
export type Mode='A'|'B'
export type Sample=Input & {boost:boolean,assist:boolean,recover:boolean,choice:number}
export type Clip={section:Section,inputs:Sample[]}
export const maxTicks=120*120
export function validate(data:Clip){
  if(!data||!Object.hasOwn(sections,data.section)||!Array.isArray(data.inputs)||
    !data.inputs.length||data.inputs.length>maxTicks||!data.inputs.every(a=>a&&
      [a.gas,a.turn].every(x=>Number.isFinite(x)&&Math.abs(x)<=1)&&Number.isInteger(a.choice)&&
      a.choice>=-1&&a.choice<4&&[a.boost,a.assist,a.slide,a.recover].every(x=>typeof x==='boolean')))
    throw Error('Invalid or empty trace')
  return {section:data.section,inputs:data.inputs}
}
export const columns=['speedMS','steerRad','yawRadS','offsetM','slipDeg','lateralMS2','brakeM',
  'contacts','RRcompressionM','RLcompressionM','FRcompressionM','FLcompressionM','recoveries','impact',
  's','junctions','x','y','z','rpm','gear','tickUs']

export class Session{
  run=new Run()
  mode:Mode
  section:Section
  f:ReturnType<typeof fixture>
  inputs:Sample[]=[]
  rows:number[][]=[]
  edges:string[]=[]
  peakYaw=0
  peakSlip=0
  peakSpeed=0
  peakImpact=0
  squares=0
  brakeM=0
  braking=false
  constructor(mode:Mode,section:Section){
    this.mode=mode;this.section=section
    this.f=fixture(section)
  }
  get d(){return this.run.d}
  async init(){
    const road=this.f.road
    const engine=await create(road)
    const d=this.run.d=new Drive(road,engine)
    d.assist=this.f.assist
    if(this.mode==='B'){
      const b=new Candidate(engine)
      b.yaw=d.car.yaw;b.wheels=d.car.wheels.slice();d.car=b
    }
    // Supply the existing scene with visual rails from the fixture wall triangles.
    if(!this.f.graph){
      road.hubs.push({p:road.start.at(110),id:'centre'})
      for(let i=0;i<road.walls.length;i+=18){
        road.boundary.push([v().fromArray(road.walls,i+3),v().fromArray(road.walls,i)])
      }
    }
  }
  preset():Sample{
    const {d,f}=this
    const target=!d.junctions&&this.section==='fork'?'JX':d.lane.road.to.endsWith('/X')?'J7':null
    const choice=f.graph?d.options.findIndex(o=>target?short(o.lane.road.to)===target:!o.lane.road.to.endsWith('/X')):-1
    return {...request(this.section,d.tick),boost:false,assist:f.assist,recover:this.section==='wall'&&d.tick===480,choice}
  }
  tick(input:Sample){
    const d=this.d,a=d.car,prev=a.pose.velocity
    if(input.recover)d.recover()
    d.choose(input.choice)
    d.assist=input.assist
    if(a instanceof Candidate){a.guided=input.assist;a.wet=this.f.wet(d.s)}
    const start=performance.now()
    this.run.step(input,input.boost)
    const cost=(performance.now()-start)*1000
    const {velocity,p,spin}=a.pose
    const lateral=input.recover?0:((velocity.x-prev.x)*Math.cos(a.yaw)-(velocity.z-prev.z)*Math.sin(a.yaw))/dt
    const slip=Math.atan2(a.slip,Math.abs(a.speed))*180/Math.PI
    const offset=nearest(d.lane,p).d
    const braking=a.braking&&a.speed>0&&!input.slide
    if(braking)this.brakeM=(this.braking?this.brakeM:0)+velocity.length()*dt
    this.braking=braking
    this.peakYaw=Math.max(this.peakYaw,Math.abs(spin.y))
    this.peakSpeed=Math.max(this.peakSpeed,Math.abs(a.speed))
    this.peakImpact=Math.max(this.peakImpact,a.impact)
    if(Math.abs(a.speed)>=2)this.peakSlip=Math.max(this.peakSlip,slip)
    this.squares+=offset*offset
    this.inputs.push({...input})
    this.edges.push(d.lane.road.id)
    this.rows.push([a.speed,a.steer,spin.y,offset,slip,lateral,this.brakeM,a.contact,
      ...a.wheels.map(h=>reach-h),d.recoveries,a.impact,d.s,d.junctions,p.x,p.y,p.z,this.run.rpm,this.run.motor.gear,cost])
  }
  summary(){
    return {ticks:this.d.tick,peakKmh:this.peakSpeed*3.6,rms:Math.sqrt(this.squares/this.d.tick),
      peakYaw:this.peakYaw,peakSlip:this.peakSlip,brakeM:this.brakeM,impact:this.peakImpact,recoveries:this.d.recoveries,
      tickUs:this.rows.reduce((n,r)=>n+r.at(-1)!,0)/this.d.tick}
  }
  save(audio:string){
    return {version:1,mode:this.mode,section:this.section,seed:this.f.road.seed,dt,audio,inputs:this.inputs,
      columns,rows:this.rows,edges:this.edges,summary:this.summary()}
  }
}
export type RecordRun=ReturnType<Session['save']>
