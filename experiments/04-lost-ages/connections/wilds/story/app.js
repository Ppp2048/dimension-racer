import * as T from 'three'
import {launchVelocity} from '../arrival.ts'
import {loadCar} from '../desert-car.js'
import {model} from '../fleet.ts'
import {mass} from '../../jolt-vehicle-integration/vehicle.ts'

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
// The story shares this world's own car, road and light.
export function telling(ctx){
  const bus={},me={s:0,offset:0,yaw:0,speed:0,lateral:0,upright:1}
  /** The push is felt at once, but the car is still shown where this picture has it. */
  const felt=a=>{const {p,q}=a.pose;a.pose=Object.assign(a.engine.read(),{p,q})}
  const rows=()=>ctx.session.alpine.rows,right=new T.Vector3(),up=new T.Vector3()
  /** Row s of the road, between the metres as well as on them, so nothing beside you trembles in a bend. */
  function at(s){
    const R=rows(),x=Math.max(0,Math.min(R.length-1.001,s)),i=Math.floor(x),t=x-i,a=R[i],b=R[i+1]
    return {a:a.a+wrap(b.a-a.a)*t,g:a.g+(b.g-a.g)*t,k:a.k+(b.k-a.k)*t,b:a.b+(b.b-a.b)*t}
  }
  function road(s,x){
    const R=rows(),c=Math.max(0,Math.min(R.length-1.001,s)),i=Math.floor(c),t=c-i,a=R[i],b=R[i+1],q=at(c)
    return {x:a.p.x+(b.p.x-a.p.x)*t+Math.cos(q.a)*x,y:a.p.y+(b.p.y-a.p.y)*t+x*q.b,z:a.p.z+(b.p.z-a.p.z)*t+Math.sin(q.a)*x}
  }
  function lane(s){
    let from=0
    for(const l of ctx.session.d.course.lanes){if(s<from+l.length)return [l,from];from+=l.length}
  }
  const station=()=>{const d=ctx.session.d;let from=0;for(const l of d.course.lanes){if(l===d.lane)return from+d.s;from+=l.length}return me.s}
  return {bus,me,at,road,loadCar,
    get model(){return model},get world(){return ctx.scene.world},get scene(){return ctx.scene.world.g.scene},get renderer(){return ctx.scene.renderer},get camera(){return ctx.scene.camera},
    get drive(){return ctx.session.d},get car(){return ctx.scene.rider.root},get body(){return ctx.scene.rider.root.children[0]},get muted(){return ctx.muted},get view(){return ctx.cams.index},
    look(){
      const c=ctx.session.d.car,{velocity:v}=c.pose;let s=station(),r=at(s),p=road(s,0)
      // The parts of the road do not add up to the last metre, so the place is read off the road itself.
      for(let i=0;i<3;i++){s=Math.max(0,s+(c.pose.p.x-p.x)*Math.sin(r.a)-(c.pose.p.z-p.z)*Math.cos(r.a));r=at(s);p=road(s,0)}
      Object.assign(me,{s,offset:(c.pose.p.x-p.x)*Math.cos(r.a)+(c.pose.p.z-p.z)*Math.sin(r.a),yaw:wrap(Math.PI-r.a-c.yaw),speed:c.speed,lateral:v.x*Math.cos(r.a)+v.z*Math.sin(r.a),upright:up.set(0,1,0).applyQuaternion(c.pose.q).y})
      return me
    },
    /** Put your car on the road, already moving. */
    launch(s,offset,speed){
      const d=ctx.session.d,[l,from]=lane(s),p=road(s,offset)
      d.enter(l);d.place(s-from);d.car.reset(new T.Vector3(p.x,p.y,p.z),Math.PI-at(s).a);launchVelocity(d.car,speed);ctx.recut();this.look()
    },
    /** A push, in metres a second along and across the road. */
    kick(along,across,lift=0){
      const r=at(me.s),a=ctx.session.d.car
      a.engine.push(right.set(Math.sin(r.a)*along+Math.cos(r.a)*across,lift,-Math.cos(r.a)*along+Math.sin(r.a)*across).multiplyScalar(mass).clone(),a.engine.read().p);felt(a)
    },
    /** Hands on the wheel: turns the car towards a rate of turn, to the right, in radians a second. */
    steady(rate,k){
      const a=ctx.session.d.car,{p,q,spin}=a.engine.read(),need=(rate+spin.y)*k*mass*.8
      const nose=new T.Vector3(0,0,1).applyQuaternion(q),side=new T.Vector3(-1,0,0).applyQuaternion(q).multiplyScalar(need)
      a.engine.push(side,p.clone().add(nose));a.engine.push(side.clone().negate(),p.clone().sub(nose));felt(a)
    },
    recut:()=>ctx.recut(),
    /** The car goes through a gain of its own, so that voices can be heard over it. */
    listen(){
      const ac=ctx.sound.context,out=ctx.sound.output
      if(!ac||!out||bus.ctx===ac&&bus.out===out)return
      Object.assign(bus,{ctx:ac,out,world:ac.createGain(),fx:ac.createGain()})
      const top=ac.createDynamicsCompressor(),even=ac.createGain();top.threshold.value=-3;top.knee.value=0;top.ratio.value=20;top.attack.value=.002;top.release.value=.12;even.gain.value=.82
      top.connect(even).connect(ac.destination);out.disconnect();out.connect(bus.world).connect(top);bus.fx.connect(top)
    }}
}
