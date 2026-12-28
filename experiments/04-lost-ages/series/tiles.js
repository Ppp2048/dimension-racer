import {BufferAttribute,BufferGeometry,InstancedMesh,Mesh,Sphere,Vector3} from 'three'
/*
  Fewer points for the graphics chip, same picture. A small laptop chip spends
  as long on points as on pixels, and a picture made smaller does not help it
  there. So draw only the parts of a large thing that are in view, and give
  whatever is far away no more points than it has pixels.
*/
const share=(from,index)=>{const g=new BufferGeometry();for(const [k,a] of Object.entries(from.attributes))g.setAttribute(k,a);g.setIndex(index??from.index);return g}
// Culled like any other object, except while `loose` says its shader is moving it far away.
const watch=(o,loose)=>{if(!loose)return o;let on=true;Object.defineProperty(o,'frustumCulled',{configurable:true,get:()=>on&&!loose(),set(v){on=v}});return o}

/** Cut one large mesh into square tiles that share its points. The mesh itself stays, as their parent. */
export function tile(mesh,size,{loose,margin=0}={}){
  const g=mesh.geometry,p=g.attributes.position,index=g.index.array,cells=new Map()
  for(let i=0;i<index.length;i+=3){
    const a=index[i],k=Math.floor(p.getX(a)/size)*4096+Math.floor(p.getZ(a)/size)
    let list=cells.get(k);if(!list)cells.set(k,list=[])
    list.push(a,index[i+1],index[i+2])
  }
  const v=new Vector3()
  for(const list of cells.values()){
    const part=share(g,new BufferAttribute(p.count>65535?new Uint32Array(list):new Uint16Array(list),1))
    const low=new Vector3(Infinity,Infinity,Infinity),high=low.clone().negate()
    for(const i of list){v.fromBufferAttribute(p,i);low.min(v);high.max(v)}
    part.boundingSphere=new Sphere(low.clone().add(high).multiplyScalar(.5),low.distanceTo(high)/2+margin)
    const o=new Mesh(part,mesh.material)
    o.name=mesh.name+' tile';o.castShadow=mesh.castShadow;o.receiveShadow=mesh.receiveShadow
    mesh.add(watch(o,loose))
  }
  // The parent keeps its place in the scene but draws nothing itself.
  g.setDrawRange(0,0)
  return mesh
}

/** Sort copies of one shape into neighbourhoods: returns lists of row numbers, near ones together. */
export function neighbours(rows,at,size=16){
  const key=i=>{const p=at(rows[i]);return Math.atan2(p.x,p.z)}
  const order=rows.map((_,i)=>i).sort((a,b)=>key(a)-key(b)),out=[]
  for(let i=0;i<order.length;i+=size)out.push(order.slice(i,i+size))
  return out
}
/** A culled set of copies, with its own data for each copy. `margin` is how far its shader may carry a copy. */
export function copies(geometry,material,count,{loose,margin=0}={}){
  const mesh=new InstancedMesh(share(geometry),material,count)
  mesh.enclose=()=>{mesh.computeBoundingSphere();mesh.boundingSphere.radius+=margin;return mesh}
  return watch(mesh,loose)
}

/** The same shape with every point pulled to one corner of its cell. For things so far off that a cell is a pixel or two. */
export function thin(geometry,cell){
  const p=geometry.attributes.position,first=new Map(),to=new Uint32Array(p.count),n=geometry.attributes.normal
  for(let i=0;i<p.count;i++){
    // Points facing different ways stay apart, or edges would lose their light and shade.
    const face=n?(n.getX(i)>.4?1:n.getX(i)<-.4?2:0)+(n.getY(i)>.4?3:n.getY(i)<-.4?6:0)+(n.getZ(i)>.4?9:n.getZ(i)<-.4?18:0):0
    const k=(((Math.round(p.getX(i)/cell)+4096)*8192+Math.round(p.getY(i)/cell)+4096)*8192+Math.round(p.getZ(i)/cell)+4096)*27+face
    if(!first.has(k))first.set(k,i)
    to[i]=first.get(k)
  }
  const from=geometry.index?.array,list=[],total=from?from.length:p.count,A=new Vector3(),B=new Vector3()
  const same=(i,j)=>A.fromBufferAttribute(p,i).distanceToSquared(B.fromBufferAttribute(p,j))<1e-9
  for(let i=0;i<total;i+=3){
    const a=to[from?from[i]:i],b=to[from?from[i+1]:i+1],c=to[from?from[i+2]:i+2]
    if(a===b||b===c||c===a||same(a,b)||same(b,c)||same(c,a))continue
    list.push(a,b,c)
  }
  const g=share(geometry,new BufferAttribute(new Uint32Array(list),1))
  g.boundingSphere=geometry.boundingSphere;g.boundingBox=geometry.boundingBox
  return g
}

/** Triangles for a grid of w by h squares that uses only every nth point inside, and every point along its rim, so it meets a finer neighbour without a gap. */
export function sparse(w,h,n){
  const out=[],at=(x,y)=>y*(w+1)+x
  for(let y=0;y<h;y+=n)for(let x=0;x<w;x+=n){
    const X=x+n,Y=y+n,ring=[]
    const left=x===0,right=X===w,top=y===0,bottom=Y===h
    // Once round the square, in the order PlaneGeometry winds its faces.
    for(let j=y;j<Y;j+=left?1:n)ring.push([x,j])
    for(let i=x;i<X;i+=bottom?1:n)ring.push([i,Y])
    for(let j=Y;j>y;j-=right?1:n)ring.push([X,j])
    for(let i=X;i>x;i-=top?1:n)ring.push([i,y])
    // Fan from the corner that no divided side touches.
    const corner=[right||top?right?x:x:left?X:x,bottom?y:top?Y:y]
    if(!right&&left)corner[0]=X
    const s=ring.findIndex(q=>q[0]===corner[0]&&q[1]===corner[1]),k=ring.length
    for(let i=1;i<k-1;i++){const b=ring[(s+i)%k],c=ring[(s+i+1)%k];out.push(at(...corner),at(...b),at(...c))}
  }
  return out
}
