import * as T from 'three'
import {hull} from './solid.js'

/** A car's own outline seen from above, in metres: to its right, and forwards. */
export function outline(root){
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert(),m=new T.Matrix4(),v=new T.Vector3(),cloud=[]
  root.traverse(o=>{
    if(!o.isMesh||/^Cockpit/.test(o.name)||!o.geometry.attributes.position||[].concat(o.material).some(x=>x.depthWrite===false||x.isShaderMaterial))return
    const P=o.geometry.attributes.position,step=Math.max(1,P.count/400|0);m.multiplyMatrices(inv,o.matrixWorld)
    for(let i=0;i<P.count;i+=step){v.fromBufferAttribute(P,i).applyMatrix4(m);if(v.y<1.1&&v.y>.05&&Math.abs(v.x)<1.3&&Math.abs(v.z)<3)cloud.push([v.x,-v.z])}
  })
  const wide=Math.max(...cloud.map(p=>Math.abs(p[0])).sort((a,b)=>a-b).slice(0,Math.ceil(cloud.length*.995)))
  return {wide,shape:hull(cloud.filter(p=>Math.abs(p[0])<=wide))}
}
/** Somebody else at the wheel. place(root,s,offset,yaw,lean) puts the car on this world's road. */
export function rival(car,place){
  const {root}=car,{shape,wide}=outline(root)
  const t={root,shape,wide,s:0,offset:0,speed:0,yaw:0,steer:0,lean:0,drift:0,here:false,
    show(s,offset,speed){Object.assign(t,{s,offset,speed,yaw:0,steer:0,lean:0,drift:0,here:true});root.visible=true},
    hide(){t.here=false;root.visible=false},
    /** Along the road at a speed, across it towards a lane, never in a hurry. */
    move(dt,speed,lane,quick=1){
      if(!(dt>0))return
      t.speed+=Math.max(-22*dt,Math.min(14*dt,speed-t.speed));t.s+=t.speed*dt
      const was=t.offset,step=(lane-t.offset)*(1-Math.exp(-dt*1.7*quick)),most=Math.max(.4,t.speed*.11)*dt*quick
      t.offset+=Math.max(-most,Math.min(most,step))
      const aim=Math.atan2(t.offset-was,Math.max(.05,t.speed*dt))*.8
      t.yaw+=(aim+t.drift-t.yaw)*(1-Math.exp(-dt*7));t.steer+=(Math.max(-1,Math.min(1,aim*4-t.drift*1.6))-t.steer)*(1-Math.exp(-dt*9))
      t.lean+=(-t.steer*.02-t.lean)*(1-Math.exp(-dt*6))
    },
    pose(dt,brake=false){place(root,t.s,t.offset,t.yaw,t.lean);car.update(t.speed,t.steer,brake,dt)}}
  return t
}
