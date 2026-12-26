import {END,objects,clamp} from './desert.js'

// Flood from the full length of the open corridor once. Obstacles are
// rasterized in their own rotated frames, including space for the car.
const pitch=4,half=68,cols=2*half+1,rows=END/pitch+17
const index=(x,s)=>(s/pitch+16)*cols+x/pitch+half
const parent=new Int32Array(rows*cols).fill(-1)
const point=i=>({x:((i%cols)-half)*pitch,s:(Math.floor(i/cols)-16)*pitch})
const queue=[]
for(const o of objects){
  const radius=Math.ceil((o.halfX+o.halfS+6)/pitch)
  const a=Math.cos(o.rot),b=Math.sin(o.rot)
  for(let r=-radius;r<=radius;r++)for(let c=-radius;c<=radius;c++){
    const x=(Math.round(o.x/pitch)+c)*pitch,s=(Math.round(o.s/pitch)+r)*pitch
    if(Math.abs(x)>half*pitch||s< -64||s>END)continue
    const dx=x-o.x,ds=s-o.s
    if(Math.abs(dx*a+ds*b)<o.halfX+4&&Math.abs(ds*a-dx*b)<o.halfS+4)parent[index(x,s)]=-2
  }
}
for(let i=0;i<parent.length;i++){
  const {x,s}=point(i)
  if(s>END-28&&Math.abs(x)>4)parent[i]=-2
  if(x===0){
    parent[i]=i
    queue.push(i)
  }
}
for(let k=0;k<queue.length;k++){
  const i=queue[k]
  for(const step of [-1,1,-cols,cols]){
    const j=i+step
    if(parent[j]!==-1||Math.abs(j%cols-i%cols)>1)continue
    parent[j]=i
    queue.push(j)
  }
}
function at(x,s){
  return index(clamp(Math.round(x/pitch),-half,half)*pitch,clamp(Math.round(s/pitch)*pitch,-64,END))
}
// Exact segment vs oriented footprint for corner cutting. The broad phase
// rejects distant objects before the local slab test.
const footprints=objects.map(o=>({...o,a:Math.cos(o.rot),b:Math.sin(o.rot)}))
function open(start,end){
  const dx=end.x-start.x,ds=end.s-start.s
  const lowX=Math.min(start.x,end.x),highX=Math.max(start.x,end.x)
  const lowS=Math.min(start.s,end.s),highS=Math.max(start.s,end.s)
  if(highS>END-21&&end.s>start.s&&Math.max(Math.abs(start.x),Math.abs(end.x))>5.45)return false
  for(const o of footprints){
    const r=o.halfX+o.halfS+5
    if(o.x+r<lowX||o.x-r>highX||o.s+r<lowS||o.s-r>highS)continue
    const u=start.x-o.x,v=start.s-o.s
    const x=u*o.a+v*o.b,s=v*o.a-u*o.b
    const vx=dx*o.a+ds*o.b,vs=ds*o.a-dx*o.b
    const w=o.halfX+1.1,l=o.halfS+2.31
    if((!vx&&Math.abs(x)>=w)||(!vs&&Math.abs(s)>=l))continue
    const nearX=vx?(-Math.sign(vx)*w-x)/vx:-Infinity
    const farX=vx?(Math.sign(vx)*w-x)/vx:Infinity
    const nearS=vs?(-Math.sign(vs)*l-s)/vs:-Infinity
    const farS=vs?(Math.sign(vs)*l-s)/vs:Infinity
    if(Math.max(0,nearX,nearS)<Math.min(1,farX,farS))return false
  }
  return true
}
export function route(d){
  const start={x:d.x,s:d.s}
  const nodes=[start]
  if(Math.abs(d.x)>4){
    let i=at(d.x,d.s)
    // When touching a wall the vehicle can occupy a padded cell. Search
    // outwards on the same face for a reachable first waypoint.
    if(parent[i]<0){
      let best=Infinity
      const root=point(i)
      for(let r=-4;r<=4;r++)for(let c=-4;c<=4;c++){
        const j=at(root.x+c*pitch,root.s+r*pitch)
        if(parent[j]<0)continue
        const p=point(j),cost=Math.hypot(d.x-p.x,d.s-p.s)
        if(cost<best&&open(start,p)){best=cost;i=j}
      }
    }
    if(parent[i]>=0){
      nodes.push(point(i))
      while(parent[i]!==i){
        i=parent[i]
        nodes.push(point(i))
      }
    }
  }
  const join=nodes.at(-1).s
  for(let s=join+12;s<Math.min(join+105,END-24);s+=12)nodes.push({x:0,s})
  nodes.push({x:0,s:END})
  // Skip intermediate cells whenever a clear diagonal reaches farther.
  const line=[start]
  let i=0
  while(i<nodes.length-1){
    let j=nodes.length-1
    if(i===0&&Math.abs(d.x)>4)j=Math.max(1,j-1)
    while(j>i+1&&!open(nodes[i],nodes[j]))j--
    line.push(nodes[j])
    i=j
  }
  return line
}
