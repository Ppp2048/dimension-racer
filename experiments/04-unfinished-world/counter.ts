import * as T from 'three'
import init from '../jolt-vehicle-integration/node_modules/jolt-physics/dist/jolt-physics.wasm-compat.js'
import {dt} from '../jolt-vehicle-integration/vehicle'

// Separate two-layer exhibit. The Porsche's static mesh and wheel queries cannot hit these bodies.
export async function counter(parent:T.Group,paper:T.Material){
 const J=await init()
 const settings=new J.JoltSettings(),pairs=new J.ObjectLayerPairFilterTable(2)
 const broad=new J.BroadPhaseLayerInterfaceTable(2,2)
 pairs.EnableCollision(0,1)
 for(let i=0;i<2;i++){
   const layer=new J.BroadPhaseLayer(i)
   broad.MapObjectToBroadPhaseLayer(i,layer);J.destroy(layer)
 }
 settings.mMaxWorkerThreads=0
 settings.mObjectLayerPairFilter=pairs
 settings.mBroadPhaseLayerInterface=broad
 settings.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(broad,2,pairs,2)
 const world=new J.JoltInterface(settings)
 J.destroy(settings)
 const bodies=world.GetPhysicsSystem().GetBodyInterface()
 const ids:init.BodyID[]=[]
 function place(shape:init.Shape,x:number,y:number,angle:number,active=false){
   const p=new J.RVec3(x,y,0),q=new J.Quat(0,0,Math.sin(angle/2),Math.cos(angle/2))
   const spec=new J.BodyCreationSettings(shape,p,q,active?J.EMotionType_Dynamic:J.EMotionType_Static,active?1:0)
   spec.mFriction=.82;spec.mRestitution=.38
   const body=bodies.CreateBody(spec),id=body.GetID()
   bodies.AddBody(id,active?J.EActivation_Activate:J.EActivation_DontActivate)
   ids.push(id)
   J.destroy(p);J.destroy(q);J.destroy(spec)
   return body
 }
 function board(x:number,y:number,w:number,h:number,angle:number){
   const size=new J.Vec3(w/2,h/2,1.1)
   place(new J.BoxShape(size,.02),x,y,angle)
   J.destroy(size)
   const g=new T.BoxGeometry(w,h,2.2)
   g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(72).fill(.46),3))
   const mesh=new T.Mesh(g,paper)
   mesh.rotation.z=angle;mesh.position.set(x,y,0);mesh.receiveShadow=mesh.castShadow=true;parent.add(mesh)
 }
 for(const x of [-4.3,-1.3,2.1,4.1]){
   const h=1.89-x*Math.tan(.31)
   board(x,h*.5,.22,h,0)
 }
 board(0,2.05,12,.32,-.31)
 board(5.85,1.06,.26,2.13,0)
 const sphere=new J.SphereShape(.82)
 sphere.SetDensity(.41) // ~0.95 kg of folded paper in a 1.64 m hollow shell
 const actor=place(sphere,-4.51,6.2,0,true)
 const g=new T.IcosahedronGeometry(.82,1),color=[]
 for(let i=0;i<g.attributes.position.count;i++){
   const v=.58+.41*Math.abs(Math.sin(Math.floor(i/3)*17))
   color.push(v,v*.89,v*.72)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 const ball=new T.Mesh(g,paper)
 ball.castShadow=ball.receiveShadow=true;parent.add(ball)
 function pose(){
   const p=actor.GetPosition(),q=actor.GetRotation()
   ball.position.set(p.GetX(),p.GetY(),p.GetZ())
   ball.quaternion.set(q.GetX(),q.GetY(),q.GetZ(),q.GetW())
 }
 pose()
 let ticks=0
 return {ball,step(s:number){
    if(s<1550||ticks>=840)return
    world.Step(dt,1);ticks++;pose()
 },dispose(){
    for(const id of ids){bodies.RemoveBody(id);bodies.DestroyBody(id)}
    J.destroy(world)
 }}
}
