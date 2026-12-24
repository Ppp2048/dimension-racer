// Apply the same tyre and brake tables to the optional Alpine build and
// the two Sport/Jolt routes without changing the upstream survey or fixtures.
import {ids,profile,tune} from './dynamics.js'
export function coefficients(id,world){
  if(!ids.includes(id))return {friction:1,brake:1,bias:0}
  const p=profile(id),t=tune(id,world)
  return {
    friction:Math.min(1.18,Math.max(.55,t.grip)),
    brake:p.brake/(world==='alpine'?16.42:12),
    bias:Math.min(.12,Math.max(-.08,p.front+p.height/p.wheelbase*.66-.5))
  }
}
export function seriesTyres(world){
 const alpine=world==='alpine'
 const table=Object.fromEntries(ids.map(id=>[id,coefficients(id,world)]))
 const module=alpine?'/src/chassis.js':'/strada-adoption/playable/pass/power.ts'
 const replacements=alpine?[
   ['const coefficient=car.grip*','const coefficient=car.grip*seriesRubber.friction*'],
   ['brake*16.42*rolling','brake*16.42*seriesRubber.brake*rolling']
 ]:[
   ['const accel=this.box.advance(input.gas,speed);',
    'const stopping=input.gas*speed<-.3;const accel=this.box.advance(input.gas,speed)*(stopping?seriesRubber.brake:1);'],
   ['const drive=demand*load/(mass/4*9.81);',
    'const drive=demand*load/(mass/4*9.81)*(stopping&&!rearSlide?1+Math.sign(mount.z)*seriesRubber.bias:1);'],
   ['const grip=load*(rearSlide?', 'const grip=load*seriesRubber.friction*(rearSlide?'],
   ['this.impact=Math.max(0,velocity.distanceTo(vel)-.45);',
    `this.impact=Math.max(0,velocity.distanceTo(vel)-.45);
    if(this.impact>2.5){
      const impulse=velocity.clone().sub(vel).applyQuaternion(q.clone().invert())
      const side=Math.abs(impulse.x)>Math.abs(impulse.z)
      this.seriesContact={deltaV:this.impact,point:[side?-Math.sign(impulse.x):0,.5,side?0:-2*Math.sign(impulse.z)]}
    }`],
   ['super.reset(p,yaw)','this.seriesContact=null;super.reset(p,yaw)']
 ]
 return {name:'series-tyres',enforce:'pre',transform(code,id){
   if(!id.endsWith(module))return
   for(const [match,replacement] of replacements){
     if(code.split(match).length!==2)throw Error('Review upstream tyre model in '+id+' at '+match)
     code=code.replace(match,replacement.replaceAll('seriesRubber.', 'rubber().'))
   }
   return 'const seriesTable='+JSON.stringify(table)+';const stockRubber={friction:1,brake:1,bias:0};const initialKey=new URLSearchParams(globalThis.location?.search).get("vehicle");function rubber(){return seriesTable[globalThis.document?.body?.dataset.vehicle??initialKey]??stockRubber}\n'+code
 }}
}
