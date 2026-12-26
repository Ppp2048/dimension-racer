// Put each car's real figures (cars.js) under the wheels of the worlds that
// have their own solver, without changing their surveys or fixtures.
import {fileURLToPath} from 'node:url'
export function seriesTyres(world){
 const files=world==='alpine'?{
   '/src/chassis.js':[
     ['const cfg=setup[s.carId]\n  const gears=cfg.gears','const cfg=setupOf(s,setup[s.carId],lineup[s.carId])\n  const gears=cfg.gears'],
     ['const cfg=setup[s.carId],car=lineup[s.carId]','const cfg=setupOf(s,setup[s.carId],lineup[s.carId]),car=carOf(s,setup[s.carId],lineup[s.carId]),help=s.driver?everything:aids()'],
     ['const cfg=setup[s.carId]\n  const ride=s.ride','const cfg=setupOf(s,setup[s.carId],lineup[s.carId])\n  const ride=s.ride'],
     ['const u=s.vel, speed=abs(u), hand=s.hand','const u=s.vel, speed=abs(u), hand=s.hand,own=carOf(s,setup[s.carId],lineup[s.carId])'],
     ['const hp=s.car.power','const hp=own.power'],
     ['const power=hp*745.7*.893/s.car.weight','const power=hp*745.7*.893/own.weight'],
     ['smooth(s.car.speed+2,s.car.speed-5,s.kmh)','smooth(own.speed+2,own.speed-5,s.kmh)'],
     ['const drag=power/(s.car.speed/3.6)**3','const drag=power/(own.speed/3.6)**3'],
     ['const force=s.wrecked?0:demand*',"const force=s.wrecked?0:(demand+(s.driver?0:boost('alpine',s.vel,back||s.shift>0?0:throttle,max(brake,s.hand),dt,s.rpm,s.gear)))*"],
     // Without ABS a hard stop locks the wheels, and locked wheels don't steer.
     ['const modulation=1-brake*(.058+.074*wet)','const skid=help.abs?0:smooth(.72,.95,brake)*smooth(2,9,speed)\n  const modulation=1-brake*(help.abs?.058+.074*wet:.17*skid)'],
     ['capacity,cfg.corner,priority,modulation,0,','capacity,cfg.corner,priority,modulation,skid*.8,'],
     ['*smooth(3,13,speed)\n','*smooth(3,13,speed)*(help.stability?1:.42)\n'],
     ['  s.slipRatio=max(scrub','  tellAlpine(s)\n  s.slipRatio=max(scrub']],
   '/src/drive.js':[['return setup[this.carId].redline','return setupOf(this,setup[this.carId],lineupOf[this.carId]).redline']]
 }:{'/strada-adoption/playable/pass/power.ts':[
   ['const speed=kmh(u),mps=Math.abs(u)\n    this.throttle',`const own=jolt('${world}'),gears=own.top\n    const speed=kmh(u),mps=Math.abs(u)\n    this.throttle`],
   ['?.112:.126','?own.shift:own.shift*.9'],
   ['const redline=7200','const redline=own.redline'],
   ['?1/.084:20','?1/own.lag:20'],
   ['const power=478000*.893/1640','const power=own.power'],
   ['power/(330/3.6)**3','power/own.vmax**3'],
   ['const accel=this.box.advance(input.gas,speed);',
    `const own=jolt('${world}'),help=aids(),stopping=input.gas*speed<-.3;let spun=0,locked=0;
    // A slide started with the handbrake carries on while the driver holds it.
    this.drifting=input.slide||(help.drift&&this.drifting&&input.gas>.2&&input.turn&&this.slip>2.4);
    let accel=this.box.advance(input.gas,speed)*(stopping?own.brake:1)+boost('${world}',speed,input.gas,stopping||this.box.shift>0,dt,this.box.rpm,this.box.gear);
    if(help.stability&&accel>0&&!this.drifting)accel*=1-.8*clamp((this.slip-2.6)/3.2,0,1);`],
   ['const demand=rearSlide?-clamp(along*6,-6,6):accel;','const holding=!input.slide&&this.drifting&&mount.z<0;const demand=rearSlide?-clamp(along*6,-6,6):accel;'],
   ['const drive=demand*load/(mass/4*9.81);',
    'const drive=demand*load/(mass/4*9.81)*(stopping&&!rearSlide?1+Math.sign(mount.z)*own.dive:share(own,mount.z>0,input.gas,rearSlide));'],
   ['const grip=load*(rearSlide?.58:1.28)','const grip=load*own.friction*(1+Math.sign(mount.z)*-own.balance)*(rearSlide?.58:holding?.86:1.28)'],
   ['const x=clamp(drive*mass/4,-limit,limit);',`const x=clamp(drive*mass/4,-limit,limit);
      const ask=Math.abs(drive)*mass/4/Math.max(1,grip);
      if(demand>0&&!rearSlide)spun=Math.max(spun,clamp((ask-.86)*2.5,0,1));
      // ABS and traction control stop short of the limit. Without them the
      // wheel locks or spins, and most of its sideways grip goes with it.
      const managed=demand<0?help.abs:help.traction,loss=managed||ask<.92||rearSlide?1:.38;
      if(demand<0&&!rearSlide&&loss<1)locked=1;
      const push=managed&&!rearSlide?clamp(drive*mass/4,-.9*grip,.9*grip):drive*mass/4;`],
   ['side.multiplyScalar(-lateral*(rearSlide?2.1:16)).addScaledVector(forward,drive)\n          .multiplyScalar(mass/4).clampLength(0,grip)',
    'side.multiplyScalar(-lateral*(rearSlide?2.1:holding?6.5:own.bite)*loss*mass/4).addScaledVector(forward,push).clampLength(0,grip*(loss<1?.86:1))'],
   ['this.impact=Math.max(0,velocity.distanceTo(vel)-.45);',
    `tellJolt(this,input,'${world}',spun,locked);
    this.impact=Math.max(0,velocity.distanceTo(vel)-.45);
    if(this.impact>2.5){
      const impulse=velocity.clone().sub(vel).applyQuaternion(q.clone().invert())
      const side=Math.abs(impulse.x)>Math.abs(impulse.z)
      this.seriesContact={deltaV:this.impact,point:[side?-Math.sign(impulse.x):0,.5,side?0:-2*Math.sign(impulse.z)]}
    }`],
   ['super.reset(p,yaw)','this.seriesContact=null;this.drifting=false;super.reset(p,yaw)'],
   ['  box=new Gearbox()\n  override reset','  box=new Gearbox()\n  drifting=false\n  override reset']
 ]}
 return {name:'series-tyres',enforce:'pre',transform(code,id){
   const name=Object.keys(files).find(f=>id.split('?')[0].endsWith(f))
   if(!name)return
   for(const [match,replacement] of files[name]){
     if(code.split(match).length!==2)throw Error('Review upstream tyre model in '+id+' at '+match)
     code=code.replace(match,()=>replacement)
   }
   const at=file=>JSON.stringify(fileURLToPath(new URL(file,import.meta.url)))
   const names=world==='alpine'?name.endsWith('drive.js')?'setupOf':'setupOf,carOf,tellAlpine,aids':'jolt,aids,share,tellJolt'
   return `import {boost} from ${at('./tour.js')};import {${names}} from ${at('./road-cars.js')};\n`+
     (name.endsWith('/drive.js')?"import {lineup as lineupOf} from './motor.js';\n":'')+
     (world==='alpine'&&!name.endsWith('/drive.js')?'const everything={abs:1,traction:1,stability:1,drift:1,steering:1};\n':'')+code
 }}
}
