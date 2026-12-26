import { createHash } from 'node:crypto'
import { FramePacer } from '../pacing.ts'
import { dt } from '../../jolt-vehicle-integration/vehicle.ts'
import { request } from './fixtures.ts'
import { jolt } from './jolt.ts'
import { reference } from './reference.mjs'

export function variants(f){
  if(f.graph||f.name==='wall')return ['A','B']
  return f.radii?['A','B','C','C-limit']:['A','B','C']
}

export async function trial(f,id,paced=false){
  if(dt!==1/120)throw Error('Recheck trace timing')
  const strada=id.startsWith('C')
  const car=strada?await reference(f,id==='C-limit'):await jolt(f,id,paced)
  const hash=createHash('sha256'),inputs=createHash('sha256'),us=[]
  const m={id,fixture:f.name,ticks:0,end:'duration',splits:[],peakYaw:0,peakSlipDeg:0,
    peakOffset:0,peakTurnG:0,wetTicks:0,peakLock:0}
  const braking=['flat','up','down'].includes(f.name)
  if(braking)Object.assign(m,{brakeM:0,brakeYaw:0,brakeOffset:0})
  if(!strada)Object.assign(m,{minContact:4,minRay:Infinity,maxRay:0,minUp:1,impact:0})
  let squared=0,count=0,lastS=13
  function step(){
    const t=m.ticks++,input=request(f.name,t)
    inputs.update(JSON.stringify(input))
    m.wetTicks+=f.wet(lastS)
    const start=performance.now()
    car.step(input)
    us.push((performance.now()-start)*1000)
    const a=car.read()
    if(!a.state.every(Number.isFinite)||!Number.isFinite(a.d))throw Error(f.name+' '+id+' tick '+t)
    hash.update(a.edge??f.name).update(new Float64Array(a.state))
    lastS=a.s
    m.finalSpeed=a.u
    if(m.ticks%120===0&&m.ticks<=480)m.splits.push(a.u)
    m.peakYaw=Math.max(m.peakYaw,Math.abs(a.r))
    m.peakLock=Math.max(m.peakLock,Math.abs(a.lock))
    m.peakOffset=Math.max(m.peakOffset,a.d)
    m.peakTurnG=Math.max(m.peakTurnG,Math.abs(a.u*a.r)/9.81)
    if(Math.abs(a.u)>=2)m.peakSlipDeg=Math.max(m.peakSlipDeg,Math.atan2(Math.abs(a.v),Math.abs(a.u))*180/Math.PI)
    if(strada)m.peakUse=Math.max(m.peakUse??0,a.grip)
    else {
      m.minContact=Math.min(m.minContact,a.contact)
      m.minRay=Math.min(m.minRay,...a.wheels)
      m.maxRay=Math.max(m.maxRay,...a.wheels)
      m.minUp=Math.min(m.minUp,a.up)
      m.impact=Math.max(m.impact,a.impact)
      m.resets=a.resets
      if(f.graph){m.path=a.path;m.crossings=a.crossings}
      if(f.name==='wall'){
        m.overlap=Math.max(m.overlap??0,a.overlap)
        if(a.impact>1&&m.hitTick===undefined)m.hitTick=t
        if(t>=480)m.recoveryYaw=Math.max(m.recoveryYaw??0,Math.abs(a.r))
        if(t===479)m.beforeReset=[a.u,a.r,a.d]
      }
    }
    if(!f.radii||a.s>=f.start){
      squared+=a.d*a.d
      count++
      if(f.radii){
        m.entry??=a.u
        m.minCorner=Math.min(m.minCorner??Infinity,a.u)
        if(a.s>=f.end){m.exit=a.u;m.retention=a.u/m.entry;m.end='exit'}
      }
    }
    if(braking&&t>=480){
      m.brakeM+=a.speed*dt
      m.brakeYaw=Math.max(m.brakeYaw,Math.abs(a.r))
      m.brakeOffset=Math.max(m.brakeOffset,a.d)
      if(a.u<=.3)m.end='stopped'
    }
    if(strada&&a.d>=4.5)m.end='departed'
  }
  try{
    const running=()=>m.ticks<f.ticks&&m.end==='duration'
    let skips=0
    if(paced){
      const pacer=new FramePacer()
      let acc=0,last=0
      for(let frame=1;running();frame++){
        const now=frame*1000/90+Math.sin(frame*1.168)*.543
        acc+=(now-last)/1000;last=now
        while(acc>=dt&&running()){step();acc-=dt}
        if(!pacer.present(now,30))skips++
      }
    }else while(running())step()
    m.rms=Math.sqrt(squared/count)
    m.stateHash=hash.digest('hex')
    m.inputHash=inputs.digest('hex')
    return {metrics:m,us,skips,grip:car.grip?.()}
  }finally{car.dispose()}
}
