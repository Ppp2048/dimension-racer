import {buildPass,isPass,point,strip,smooth,type Pass} from '../strada-adoption/playable/pass/route.ts'
import {clamp,v} from '../jolt-vehicle-integration/track.ts'

// New azimuth stations in radians. Match the existing survey at both ends
// by solving for two smooth heading corrections, keeping every metre of arc.
export function ridgeSurvey(){
 const pass=buildPass(),rows=pass.rows
 const start=2210,end=2970
 const knots=[[start,rows[start].a],[2355,2.76],[2410,2.81],[2535,3.29],[2640,2.94],
   [2690,3.02],[2740,3.21],[2784,3.31],[2890,2.88],[end,rows[end].a]]
 const angles=rows.map(({a})=>a)
 for(let j=1;j<knots.length;j++){
   const [x,a]=knots[j-1],[y,b]=knots[j]
   const [l,p]=knots[Math.max(0,j-2)],[r,q]=knots[Math.min(knots.length-1,j+1)]
   const m=j===1?rows[x].k:(b-p)/(y-l),n=j===knots.length-1?rows[y].k:(q-a)/(r-x)
   for(let i=x;i<=y;i++){
     const t=(i-x)/(y-x)
     angles[i]=a+(b-a)*smooth(0,1,t)+(y-x)*t*(1-t)*((1-t)*m-t*n)
   }
 }
 const goal=rows[end].p.clone()
 function integrate(offset:number,spread:number){
   for(let i=start+1;i<=end;i++){
     const r=rows[i],prev=rows[i-1],a=angles[i]
     const fade=smooth(0,80,Math.min(i-start,end-i))
     r.a=a+fade*(offset+spread*(a-3))
     const h=(prev.a+r.a)*.5,len=Math.sqrt(1-(r.p.y-prev.p.y)**2)
     r.p.x=prev.p.x+Math.sin(h)*len
     r.p.z=prev.p.z-Math.cos(h)*len
   }
   return rows[end].p.clone().sub(goal)
 }
 let a=0,b=0
 for(let j=0;j<7;j++){
   const f=integrate(a,b),eps=.00001
   if(f.length()<1e-9)break
   const u=integrate(a+eps,b).sub(f),w=integrate(a,b+eps).sub(f)
   const det=u.x*w.z-u.z*w.x
   a+=eps*(f.z*w.x-f.x*w.z)/det
   b+=eps*(f.x*u.z-f.z*u.x)/det
 }
 if(!(integrate(a,b).length()<1e-7))throw Error('Ridge survey failed to close')
 rows[end].p.copy(goal)
 for(let i=start-15;i<=end+15;i++){
   rows[i].k=(rows[i+1].a-rows[i-1].a)*.5
   rows[i].b=clamp((rows[i+15].a-rows[i-15].a)*-.114,-.065,.065)
 }
 return rows.map(({p,a,g,k,b})=>[p.x,p.y,p.z,a,g,k,b])
}

// Install the same serialized samples in the game, the worker and the tests.
// Called once before splitting the mouth and before creating Jolt or Drive.
export function installRidge(pass:Pass,survey:number[][]){
 const {rows,road}=pass
 if(pass.straight||rows.length!==survey.length||road.lanes.length!==10)throw Error('Expected unsplit pass')
 for(let i=0;i<rows.length;i++){
    const [x,y,z,a,g,k,b]=survey[i]
    rows[i].p.set(x,y,z)
    Object.assign(rows[i],{a,g,k,b})
 }
 const limits=rows.map(r=>Math.sqrt(5.2/Math.max(.0001,Math.abs(r.k))))
 for(let i=limits.length-2;i>=0;i--)limits[i]=Math.min(limits[i],Math.sqrt(limits[i+1]**2+13))
 let at=0
 for(const lane of road.lanes){
    if(!isPass(lane))throw Error('Missing profile')
    lane.limit=limits.slice(at,at+lane.length+1)
    for(const line of lane.lines){
       line.dx=line.b.x-line.a.x;line.dz=line.b.z-line.a.z
       line.len=Math.hypot(line.dx,line.dz)
    }
    at+=lane.length
 }
 const ribbon=pass.ribbon=strip(rows)
 road.surface.length=road.walls.length=0
 for(const i of ribbon.indices)road.surface.push(...ribbon.positions.subarray(i*3,i*3+3))
 // Follow the original Jolt side envelope. No render meshes are attached.
 const half=road.start.road.width*.5
 for(let i=1;i<rows.length;i++)for(const side of [-1,1]){
    const p=point(rows[i-1],side*half),q=point(rows[i],side*half)
    const r=p.clone().add(v(0,1.05)),s=q.clone().add(v(0,1.05))
    for(const t of side>0?[p,r,q,r,s,q]:[p,q,r,r,q,s])road.walls.push(t.x,t.y,t.z)
 }
 return pass
}
