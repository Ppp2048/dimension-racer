import init from 'jolt-physics';
import { Quaternion } from 'three';
import { fixtures, chassis, dt, gravity, mass, reach, v, type Box, type World } from './model.ts';

export async function create(): Promise<World> {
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
  const vec = new J.Vec3(0,-gravity,0), pos = new J.RVec3(0,0,0);
  sys.SetGravity(vec);
  function box(b:Box,dynamic=false) {
    vec.Set(b.hx,b.hy,b.hz);
    pos.Set(b.x,b.y,b.z);
    const shape = new J.BoxShape(vec,0);
    if (dynamic) shape.SetDensity(mass/(8*b.hx*b.hy*b.hz));
    const rotation = new J.Quat(Math.sin(b.angle/2),0,0,Math.cos(b.angle/2));
    const spec = new J.BodyCreationSettings(shape,pos,rotation,
      dynamic ? J.EMotionType_Dynamic : J.EMotionType_Static, dynamic ? 1 : 0);
    spec.mFriction = spec.mRestitution = spec.mLinearDamping = spec.mAngularDamping = 0;
    spec.mAllowSleeping = false;
    const body = bodies.CreateBody(spec);
    bodies.AddBody(body.GetID(),dynamic ? J.EActivation_Activate : J.EActivation_DontActivate);
    J.destroy(spec);
    J.destroy(rotation);
    return body;
  }
  fixtures.forEach(b=>box(b));
  const car = box(chassis,true), id = car.GetID();
  const identity = new J.Quat(0,0,0,1), zero = new J.Vec3(0,0,0);
  const query = sys.GetNarrowPhaseQuery();
  const broadFilter = new J.BroadPhaseLayerFilter(), objectFilter = new J.ObjectLayerFilter();
  const ignore = new J.IgnoreSingleBodyFilter(id), shapeFilter = new J.ShapeFilter();
  const config = new J.RayCastSettings(), closest = new J.CastRayClosestHitCollisionCollector();
  vec.Set(0,-reach,0);
  const ray = new J.RRayCast(pos,vec);
  const xyz = (a:init.Vec3 | init.RVec3)=>v(a.GetX(),a.GetY(),a.GetZ());
  world.Step(dt,1);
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
      return closest.HadHit() ? closest.mHit.mFraction*reach : reach;
    },
    push(impulse,point) {
      vec.Set(impulse.x,impulse.y,impulse.z);
      pos.Set(point.x,point.y,point.z);
      car.AddImpulse(vec,pos);
    },
    step: ()=>world.Step(dt,1),
    reset(z,speed) {
      pos.Set(0,chassis.y,z);
      vec.Set(0,0,speed);
      bodies.SetPositionAndRotation(id,pos,identity,J.EActivation_Activate);
      bodies.SetLinearAndAngularVelocity(id,vec,zero);
    },
    dispose() {
      for (const obj of [ray,closest,config,ignore,objectFilter,broadFilter,shapeFilter,identity,zero,vec,pos,world])
        J.destroy(obj);
    },
  };
}
