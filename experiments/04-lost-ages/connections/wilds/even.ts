import {Quaternion,Vector3} from 'three'
// The road is worked out 120 times a second; a screen asks for a picture whenever it likes. Shown as it falls,
// one picture gets one step and the next gets three, and the car trembles on a perfectly smooth road. This puts
// the car, for the picture only, at the exact moment between two steps that the picture is for.
export function between(){
  const p=new Vector3(),q=new Quaternion(),turn=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
  let from:any=null,real:any=null
  return {
    before(d:any){from={car:d.car,lane:d.lane,s:d.s,yaw:d.car.yaw,pose:d.car.pose}},
    forget(){from=real=null},
    show(d:any,k:number){
      real=null
      const a=d.car,{pose}=a
      if(!from||from.car!==a||from.pose===pose||from.pose.p.distanceToSquared(pose.p)>4)return
      real={car:a,p:pose.p,q:pose.q,yaw:a.yaw,s:d.s}
      pose.p=p.lerpVectors(from.pose.p,pose.p,k);pose.q=q.slerpQuaternions(from.pose.q,pose.q,k)
      a.yaw=real.shown=from.yaw+turn(from.yaw,a.yaw)*k
      if(from.lane===d.lane)d.s=real.at=from.s+(d.s-from.s)*k
    },
    /** Back to what the physics says, unless somebody has moved the car since. */
    done(d:any){
      if(!real)return
      const a=real.car
      if(d.car===a){
        if(a.pose.p===p){a.pose.p=real.p;a.pose.q=real.q}
        if(a.yaw===real.shown)a.yaw=real.yaw
        if(real.at!==undefined&&d.s===real.at)d.s=real.s
      }
      real=null
    }}
}
