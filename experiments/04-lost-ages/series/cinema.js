import {MathUtils,Matrix4,Quaternion,Vector3} from 'three'
import {pref} from './prefs.js'

/*
  Scenic stretches. The camera cranes away from the car to show the place,
  then settles back. It never leaves the back quarter of the car, so steering
  keeps its sense, and it never takes the wheel.

  A shot runs over a stretch of road, from..to in metres:
    a, b     where the camera is at the start and end: [right, up, back] of the car
    subject  what it looks towards. A point, or a function returning one
    look     or a place to look at relative to the car: [right, up, ahead]
    focus    0 keeps the car centred, 1 centres the subject
    fov      lens at full weight
    edge     part of the stretch spent easing in and out
*/
const smooth=x=>{x=MathUtils.clamp(x,0,1);return x*x*x*(x*(x*6-15)+10)}
export function cinema(shots,{floor}={}){
  let weight=0,shot=null,bars=null,shown=0,held=0,last=0
  const eye=new Vector3(),aim=new Vector3(),toCar=new Vector3(),toSubject=new Vector3(),right=new Vector3(),ahead=new Vector3()
  const up=new Vector3(0,1,0),turn=new Quaternion(),frame=new Matrix4(),spot=new Vector3(),smoothAhead=new Vector3()
  const api={shots,get weight(){return weight},get shot(){return shot},
    // Returns true while it moves the camera.
    apply(camera,{s,car,forward,dt,ready=true}){
      if(dt===undefined){const now=performance.now()/1e3;dt=Math.min(.1,now-last);last=now}
      if(globalThis.__shots)shots=globalThis.__shots
      const next=ready&&pref('cinema')?shots.find(q=>s>q.from&&s<q.to):null
      let goal=0
      if(next){
        if(shot!==next&&weight<.02)shot=next
        if(shot===next){
          const u=(s-next.from)/(next.to-next.from),edge=next.edge??.24
          goal=smooth(u/edge)*smooth((1-u)/edge)
        }
      }
      // Changing to a driver's view ends the shot at once. All else eases.
      weight=ready===false?0:goal+(weight-goal)*Math.exp(-dt*(goal<weight?3.2:4.5))
      if(weight<.0015){weight=0;held=0;letterbox(0);return false}
      const u=MathUtils.clamp((s-shot.from)/(shot.to-shot.from),0,1),k=smooth(u)
      ahead.copy(forward).setY(0).normalize()
      // Follow the road's direction calmly instead of every twitch of the car.
      if(!held){smoothAhead.copy(ahead);held=1}
      smoothAhead.lerp(ahead,1-Math.exp(-dt*2.6)).normalize();ahead.copy(smoothAhead)
      right.crossVectors(ahead,up)
      const [x,y,z]=[0,1,2].map(i=>MathUtils.lerp(shot.a[i],(shot.b||shot.a)[i],k))
      eye.copy(car).addScaledVector(right,x).addScaledVector(up,y).addScaledVector(ahead,-z)
      if(floor)eye.y=Math.max(eye.y,floor(eye.x,eye.z)+(shot.clear??1.3))
      toCar.copy(car).addScaledVector(ahead,shot.lead??4).setY(car.y+.9).sub(eye).normalize()
      const subject=typeof shot.subject==='function'?shot.subject(spot,s):shot.subject?spot.fromArray(shot.subject):
        shot.look&&spot.copy(car).addScaledVector(right,shot.look[0]).addScaledVector(up,shot.look[1]).addScaledVector(ahead,shot.look[2])
      if(subject&&(shot.focus??.5)>0){
        toSubject.copy(spot).sub(eye).normalize()
        // Never turn so far that the car leaves the picture.
        const lens=(shot.fov??58)*MathUtils.DEG2RAD/2,most=Math.atan(Math.tan(lens)*Math.min(camera.aspect,1.9))*.72
        // Once it has passed behind, let it go and return to the car.
        const angle=toCar.angleTo(toSubject),near=MathUtils.smoothstep(toCar.dot(toSubject),.25,.72)
        const f=near*Math.min(shot.focus??.5,angle>1e-4?most/angle:1)
        aim.copy(toCar).lerp(toSubject,f).normalize()
        // The car also stays above the bottom edge.
        const drop=Math.asin(aim.y)-Math.asin(toCar.y),limit=lens*.56
        if(drop>limit)aim.y=Math.sin(Math.asin(toCar.y)+limit)
        aim.normalize()
      }else aim.copy(toCar)
      frame.lookAt(eye,spot.copy(eye).add(aim),up);turn.setFromRotationMatrix(frame)
      const fov=(shot.fov??58)+(camera.aspect<1?13:0)
      camera.position.lerp(eye,weight)
      // On the way out the path must also clear the ground.
      if(floor)camera.position.y=Math.max(camera.position.y,floor(camera.position.x,camera.position.z)+1)
      camera.quaternion.slerp(turn,weight)
      camera.fov=MathUtils.lerp(camera.fov,fov,weight)
      letterbox(weight)
      return true
    }}
  function letterbox(w){
    if(typeof document==='undefined'||Math.abs(w-shown)<.004&&w>0||w===shown)return
    shown=w
    if(!bars){
      if(!w)return
      // Directly over the picture and under every dial.
      const view=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0]
      const layer=view&&getComputedStyle(view).zIndex
      bars=[0,1].map(i=>{
        const b=document.createElement('div')
        b.className='sp-bar';b.setAttribute('aria-hidden','true')
        b.style.cssText='position:fixed;left:0;right:0;height:7vh;background:#050505;pointer-events:none;z-index:'+(layer>0?layer:0)+';'+(i?'bottom:0;transform-origin:bottom':'top:0;transform-origin:top')
        view?view.after(b):document.body.prepend(b);return b
      })
    }
    for(const b of bars){b.style.transform='scaleY('+w.toFixed(3)+')';b.style.visibility=w?'visible':'hidden'}
  }
  return api
}
