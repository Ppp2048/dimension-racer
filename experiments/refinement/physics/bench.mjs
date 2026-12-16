// One WASM world per page. All controller math and track dimensions are shared.
const dt=1/120,gravity=9.81,mass=1200
const vector=(x,y,z)=>({x,y,z})
const floors=[[0,-.5,110,9,.5,135],[-9.2,1,110,.2,1,135],[9.2,1,110,.2,1,135]]
const chassis=[0,.31,0,.9,.25,2]
async function rapier(){
 const R=(await import('./rapier.mjs')).default
 await R.init()
 const w=new R.World(vector(0,-gravity,0))
 w.timestep=dt
 function body([x,y,z,a,b,c],car){
  const d=(car?R.RigidBodyDesc.dynamic():R.RigidBodyDesc.fixed()).setTranslation(x,y,z)
  const body=w.createRigidBody(d.setCanSleep(false))
  const shape=R.ColliderDesc.cuboid(a,b,c).setFriction(0).setRestitution(0)
  if(car)shape.setMass(mass)
  w.createCollider(shape,body)
  return body
 }
 floors.forEach(f=>body(f,false))
 const o=body(chassis,true)
 return {step:()=>w.step(),read:()=>[o.translation(),o.linvel(),o.rotation(),o.angvel().y],
  push:(i,p)=>o.applyImpulseAtPoint(i,p,true),reset:()=>{
   o.setTranslation(vector(0,.31,0),true);o.setRotation({x:0,y:0,z:0,w:1},true)
   o.setLinvel(vector(0,0,0),true);o.setAngvel(vector(0,0,0),true)
  }}
}
async function jolt(){
 const J=await (await import('./jolt.js')).default()
 const s=new J.JoltSettings(),pairs=new J.ObjectLayerPairFilterTable(2)
 pairs.EnableCollision(0,1);pairs.EnableCollision(1,1)
 const broad=new J.BroadPhaseLayerInterfaceTable(2,2)
 for(const i of [0,1]){const layer=new J.BroadPhaseLayer(i);broad.MapObjectToBroadPhaseLayer(i,layer);J.destroy(layer)}
 s.mMaxWorkerThreads=0
 s.mObjectLayerPairFilter=pairs;s.mBroadPhaseLayerInterface=broad
 s.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(broad,2,pairs,2)
 const w=new J.JoltInterface(s);J.destroy(s)
 const sys=w.GetPhysicsSystem(),bi=sys.GetBodyInterface()
 const q=J.Quat.prototype.sIdentity(),v=new J.Vec3(0,0,0),p=new J.RVec3(0,0,0)
 function body([x,y,z,a,b,c],car){
  v.Set(a,b,c);p.Set(x,y,z)
  const shape=new J.BoxShape(v,0)
  if(car)shape.SetDensity(mass/(8*a*b*c))
  const spec=new J.BodyCreationSettings(shape,p,q,car?J.EMotionType_Dynamic:J.EMotionType_Static,car?1:0)
  spec.mFriction=spec.mRestitution=spec.mLinearDamping=spec.mAngularDamping=0
  spec.mAllowSleeping=false
  const o=bi.CreateBody(spec)
  bi.AddBody(o.GetID(),car?J.EActivation_Activate:J.EActivation_DontActivate)
  J.destroy(spec);return o
 }
 floors.forEach(f=>body(f,false))
 const o=body(chassis,true),id=o.GetID()
 const get=a=>vector(a.GetX(),a.GetY(),a.GetZ())
 return {step:()=>w.Step(dt,1),read:()=>{
  const rot=o.GetRotation()
  return [get(o.GetPosition()),get(o.GetLinearVelocity()),{...get(rot),w:rot.GetW()},o.GetAngularVelocity().GetY()]
 },push:(i,c)=>{v.Set(i.x,i.y,i.z);p.Set(c.x,c.y,c.z);o.AddImpulse(v,p)},reset:()=>{
  p.Set(0,.31,0);v.Set(0,0,0)
  bi.SetPositionAndRotation(id,p,q,J.EActivation_Activate);bi.SetLinearAndAngularVelocity(id,v,v)
 }}
}
function trial(engine){
 engine.reset()
 let peak=0,low=1,high=0,speed=0,brakeAt=0,brakeEnd=0,crossings=0,range=0,peakYaw=0
 for(let i=0;i<1440;i++){
  const [pos,v,q,omega]=engine.read()
  const yaw=Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.x*q.x)),c=Math.cos(yaw),s=Math.sin(yaw)
  const time=i*dt,steer=time>=3&&time<7?.054*Math.cos(Math.PI*(time-3)):0
  const forward=v.z*c+v.x*s
  if(i===960)brakeAt=pos.z
  if(i>960&&!brakeEnd&&Math.abs(forward)<.1)brakeEnd=pos.z
  speed=Math.max(speed,forward)
  if(time>1){low=Math.min(low,pos.y);high=Math.max(high,pos.y)}
  peak=Math.max(peak,Math.abs(pos.x))
  peakYaw=Math.max(peakYaw,Math.abs(omega))
  if(Math.abs(pos.x)>7.7)crossings++
  if(pos.y<.33)for(const z of [-1.33,1.33])for(const x of [-.78,.78]){
    const dx=x*c+z*s,dz=z*c-x*s
    const a=yaw+(z>0?steer:0),u=Math.cos(a),w=Math.sin(a)
    const side=(v.x+omega*dz)*u-(v.z-omega*dx)*w
    const lat=Math.max(-8,Math.min(8,-side*11))
    const drive=time<5?4:time<8?0:-Math.min(8,Math.max(-8,forward*8))
    const f=dt*mass/4
    engine.push(vector((lat*u+drive*w)*f,0,(drive*u-lat*w)*f),vector(pos.x+dx,pos.y,pos.z+dz))
  }
  engine.step()
  range=pos.z
 }
 if(!Number.isFinite(range)||!brakeEnd)throw Error('Unstable or did not stop')
 return {peak,low,high,speed,braking:brakeEnd-brakeAt,crossings,range,peakYaw}
}
let engine
window.init=async name=>{
 const start=performance.now()
 engine=await ({jolt,rapier})[name]()
 const startup=performance.now()-start
 trial(engine)
 return startup
}
window.run=()=>{
 const t=performance.now(),runs=[]
 for(let j=0;j<10;j++)runs.push(trial(engine))
 return {ms:performance.now()-t,runs}
}
