// Distance along each side ray to the bisector with any other survey sample.
// On a U bend the uphill bank of the returning road must not cover the outward lane.
export function banks(rows){
 return rows.map(({p,a},i)=>{
   const x=Math.cos(a),z=Math.sin(a)
   let left=600,right=600
   for(let j=0;j<rows.length;j+=3){
     if(Math.abs(i-j)<5)continue
     const q=rows[j].p,dx=q.x-p.x,dz=q.z-p.z
     const t=(dx*dx+dz*dz)/(2*(x*dx+z*dz))
     if(t<0)left=Math.min(left,-t)
     else right=Math.min(right,t)
   }
   return [left,right].map(d=>Math.max(20.1,Math.floor(d*9.5)/10))
 })
}
