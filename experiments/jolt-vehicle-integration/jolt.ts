import init from 'jolt-physics';
import { Quaternion } from 'three';
import { v, type Course } from './track.ts';
import { dt, mass, reach, type Physics } from './vehicle.ts';

export async function create(course:Course): Promise<Physics> {
  const J = await init();
  const settings = new J.JoltSettings(), pairs = new J.ObjectLayerPairFilterTable(2);
  const broad = new J.BroadPhaseLayerInterfaceTable(2,2);
  pairs.EnableCollision(0,1);
  for (const i of [0,1]) {
    const layer = new J.BroadPhaseLayer(i);
    broad.MapObjectToBroadPhaseLayer(i,layer);
    J.destroy(layer);
  }
  settings.mMaxWorkerThreads = 0;
  settings.mObjectLayerPairFilter = pairs;
  settings.mBroadPhaseLayerInterface = broad;
  settings.mObjectVsBroadPhaseLayerFilter = new J.ObjectVsBroadPhaseLayerFilterTable(broad,2,pairs,2);
  const world = new J.JoltInterface(settings);
  J.destroy(settings);
  const sys = world.GetPhysicsSystem(), bodies = sys.GetBodyInterface();
  const vec = new J.Vec3(0,-9.81,0), pos = new J.RVec3(0,0,0);
  sys.SetGravity(vec);
  const identity = new J.Quat(0,0,0,1), zero = new J.Vec3(0,0,0);
  function body(shape:init.Shape,dynamic=false) {
    const spec=new J.BodyCreationSettings(shape,pos,identity,
      dynamic?J.EMotionType_Dynamic:J.EMotionType_Static,dynamic?1:0);
    spec.mFriction=.05;
    spec.mRestitution=0;
    spec.mLinearDamping=0;
    spec.mAngularDamping=.15;
    spec.mAllowSleeping=false;
    if(dynamic)spec.mMotionQuality=J.EMotionQuality_LinearCast;
    const b=bodies.CreateBody(spec);
    bodies.AddBody(b.GetID(),dynamic?J.EActivation_Activate:J.EActivation_DontActivate);
    J.destroy(spec);
    return b;
  }
  // A single static mesh keeps the entire course in one broad-phase body.
  const list=new J.TriangleList();
  list.reserve((course.surface.length+course.walls.length)/9);
  const a=new J.Vec3(),b=new J.Vec3(),c=new J.Vec3();
  for(const data of [course.surface,course.walls])for(let i=0;i<data.length;i+=9){
    a.Set(data[i],data[i+1],data[i+2]);
    b.Set(data[i+3],data[i+4],data[i+5]);
    c.Set(data[i+6],data[i+7],data[i+8]);
    const triangle=new J.Triangle(a,b,c);
    list.push_back(triangle);
    J.destroy(triangle);
  }
  const mesh=new J.MeshShapeSettings(list);
  mesh.Sanitize();
  const result=mesh.Create();
  if(!result.IsValid())throw Error('Invalid road collision mesh');
  const ground=body(result.Get());
  result.Clear();
  for(const obj of [list,a,b,c,mesh])J.destroy(obj);
  vec.Set(.91,.24,2);
  const hull=new J.BoxShape(vec,.04);
  hull.SetDensity(mass/(8*.91*.24*2));
  const car=body(hull,true),id=car.GetID();
  const query = sys.GetNarrowPhaseQuery();
  const broadFilter = new J.BroadPhaseLayerFilter(), objectFilter = new J.ObjectLayerFilter();
  const ignore = new J.IgnoreSingleBodyFilter(id), shapeFilter = new J.ShapeFilter();
  const config = new J.RayCastSettings(), closest = new J.CastRayClosestHitCollisionCollector();
  vec.Set(0,-reach,0);
  const ray = new J.RRayCast(pos,vec);
  const xyz = (a:init.Vec3 | init.RVec3)=>v(a.GetX(),a.GetY(),a.GetZ());

  return {
    read() {
      const q = car.GetRotation();
      return {p:xyz(car.GetPosition()),velocity:xyz(car.GetLinearVelocity()),
        spin:xyz(car.GetAngularVelocity()),q:new Quaternion(q.GetX(),q.GetY(),q.GetZ(),q.GetW())};
    },
    ray(point) {
      ray.mOrigin.Set(point.x,point.y,point.z);
      closest.Reset();
      query.CastRay(ray,config,closest,broadFilter,objectFilter,ignore,shapeFilter);
      if(!closest.HadHit())return;
      const hit=closest.mHit,length=hit.mFraction*reach;
      pos.Set(point.x,point.y-length,point.z);
      const normal=xyz(ground.GetWorldSpaceSurfaceNormal(hit.mSubShapeID2,pos));
      if(normal.y>.5)return {length,normal};
    },
    push(impulse,point) {
      vec.Set(impulse.x,impulse.y,impulse.z);
      pos.Set(point.x,point.y,point.z);
      car.AddImpulse(vec,pos);
    },
    correct({p,q,velocity,spin},transform){
      if(transform){
        pos.Set(p.x,p.y,p.z);
        const rotation=new J.Quat(q.x,q.y,q.z,q.w);
        bodies.SetPositionAndRotation(id,pos,rotation,J.EActivation_Activate);
        J.destroy(rotation);
      }
      a.Set(velocity.x,velocity.y,velocity.z);
      b.Set(spin.x,spin.y,spin.z);
      bodies.SetLinearAndAngularVelocity(id,a,b);
    },
    step: ()=>world.Step(dt,1),
    reset(p,yaw) {
      pos.Set(p.x,p.y,p.z);
      const rot=new J.Quat(0,Math.sin(yaw/2),0,Math.cos(yaw/2));
      bodies.SetPositionAndRotation(id,pos,rot,J.EActivation_Activate);
      bodies.SetLinearAndAngularVelocity(id,zero,zero);
      J.destroy(rot);
    },
    dispose() {
      for (const obj of [ray,closest,config,ignore,objectFilter,broadFilter,shapeFilter,identity,zero,vec,pos,world])
        J.destroy(obj);
    },
  };
}
