// Two cars never share the same piece of road. Each car is the real outline of
// its bodywork seen from above, so they touch where the metal is, not at a box.
// Points are [right, forward] in metres from the middle of the car.

/** Convex outline around a cloud of points, in order. */
export function hull(points){
  const p=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
  const half=list=>{const h=[];for(const q of list){while(h.length>1&&turn(h.at(-2),h.at(-1),q)<=1e-4)h.pop();h.push(q)}h.pop();return h}
  return p.length<3?p:[...half(p),...half(p.reverse())]
}
/** Where a car's outline lies on the road. Yaw turns the nose to the right. */
export const lay=(shape,{d,l,yaw=0})=>{const c=Math.cos(yaw),s=Math.sin(yaw);return shape.map(([r,f])=>[l+r*c+f*s,d+f*c-r*s])}

/** The shortest way to move b out of a, as {l,d,depth}, or null when they are clear. */
export function overlap(a,b,gap=0){
  let depth=Infinity,out=null
  for(const s of [a,b])for(let i=0;i<s.length;i++){
    const [x,y]=s[i],[u,v]=s[(i+1)%s.length],n=Math.hypot(u-x,v-y);if(n<1e-6)continue
    const nx=(v-y)/n,ny=(x-u)/n
    let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity
    for(const [p,q] of a){const k=p*nx+q*ny;a0=Math.min(a0,k);a1=Math.max(a1,k)}
    for(const [p,q] of b){const k=p*nx+q*ny;b0=Math.min(b0,k);b1=Math.max(b1,k)}
    const on=a1-b0+gap,back=b1-a0+gap
    if(on<=0||back<=0)return null
    if(on<depth){depth=on;out=[nx,ny]}
    if(back<depth){depth=back;out=[-nx,-ny]}
  }
  return out&&{l:out[0]*depth,d:out[1]*depth,depth}
}
