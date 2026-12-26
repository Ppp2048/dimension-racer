import {frames} from './bridge-frames.js'
import {roadPoint,heading,bank} from './route.js'
import {Vector3} from 'three'

// Invert the survey at the nearest tangent, retaining the crossfall-relative height.
export function fitBridge(geo,center){
  const pos=geo.attributes.position,n=geo.attributes.packedNormal
  const p=new Vector3(),base=roadPoint(640)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)+center.x,z=pos.getZ(i)+center.z,y=pos.getY(i)+center.y
    let k=0,j=frames.length-1
    while(j-k>1){
      const m=(k+j)>>1,[a,,b,r]=frames[m]
      if((x-a)*Math.sin(r)-(z-b)*Math.cos(r)>0)k=m
      else j=m
    }
    const [a,h,b,r,c]=frames[k],next=frames[j]
    const t=(x-a)*Math.sin(r)-(z-b)*Math.cos(r)
    const side=(x-a)*Math.cos(r)+(z-b)*Math.sin(r)
    const s=520+(k-96+t)*240/232
    roadPoint(s,side,y-h-t*(next[1]-h)-side*c,p).sub(base)
    pos.setXYZ(i,p.x,p.y,p.z)
    const angle=heading(s)-r,dx=n.getX(i),dz=n.getZ(i)
    n.setX(i,Math.round(dx*Math.cos(angle)-dz*Math.sin(angle)))
    n.setZ(i,Math.round(dx*Math.sin(angle)+dz*Math.cos(angle)))
  }
  center.copy(base)
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
}
